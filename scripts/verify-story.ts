import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { M1_ARCHETYPE_IDS } from '../src/config/constants';
import {
  buildContentBundleFromSources,
  type ContentBundle,
} from '../src/kernel/contentRegistry';
import { GameController } from '../src/kernel/gameController';
import { EventBus } from '../src/kernel/eventBus';
import type { GameEventMap } from '../src/kernel/types';
import { InkBridge } from '../src/narrative/InkBridge';
import { CheckpointManager } from '../src/state/checkpoints';
import { MemoryStorage, PersistenceManager } from '../src/state/persistence';
import {
  createInitialEphemeralState,
  createInitialMetaState,
  createInitialRunState,
} from '../src/state/store';
import type { GameStoreState } from '../src/state/storeContract';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

export const DEFAULT_COMPILED_STORY_PATH = path.join(
  ROOT_DIR,
  'src/story/compiled/odyssey.ink.json',
);

export interface VerifyStoryResult {
  skipped: boolean;
  ok: boolean;
  visitedKnots: string[];
  exploredChoices: number;
  errors: string[];
}

function loadContentBundleFromDisk(
  rootDir: string,
  compiledStoryPath: string,
): ContentBundle {
  const contentDir = path.join(rootDir, 'src/content');
  const scenesDir = path.join(contentDir, 'scenes');

  const contentModules: Record<string, unknown> = {};
  if (fs.existsSync(contentDir)) {
    for (const file of fs.readdirSync(contentDir)) {
      if (!file.endsWith('.json')) continue;
      const raw = fs
        .readFileSync(path.join(contentDir, file), 'utf8')
        .replace(/^\uFEFF/, '');
      contentModules[`/src/content/${file}`] = JSON.parse(raw);
    }
  }

  const sceneModules: Record<string, unknown> = {};
  if (fs.existsSync(scenesDir)) {
    for (const file of fs.readdirSync(scenesDir)) {
      if (!file.endsWith('.json')) continue;
      const raw = fs
        .readFileSync(path.join(scenesDir, file), 'utf8')
        .replace(/^\uFEFF/, '');
      sceneModules[`/src/content/scenes/${file}`] = JSON.parse(raw);
    }
  }

  const storyRaw = fs
    .readFileSync(compiledStoryPath, 'utf8')
    .replace(/^\uFEFF/, '');

  return buildContentBundleFromSources({
    contentModules,
    sceneModules,
    storyModules: {
      '/src/story/compiled/odyssey.ink.json': storyRaw,
    },
  });
}

function makeHeadlessController(
  content: ContentBundle,
  rngValue: number,
): GameController {
  const storage = new MemoryStorage();
  return new GameController({
    content,
    bridge: new InkBridge(content.compiledStory),
    persistence: new PersistenceManager(storage),
    checkpoints: new CheckpointManager(storage),
    eventBus: new EventBus<GameEventMap>(),
    rng: () => rngValue,
    now: () => 1_700_000_000_000,
  });
}

function makeBaseState(): GameStoreState {
  return {
    run: createInitialRunState(M1_ARCHETYPE_IDS.CUNNING_CAPTAIN),
    meta: createInitialMetaState(),
    ephemeral: createInitialEphemeralState(),
  };
}

function drainCurrentFlow(
  controller: GameController,
  initialState: GameStoreState,
  label: string,
  errors: string[],
  maxSteps = 120,
): { state: GameStoreState; choicesTaken: number } {
  let state = initialState;
  let steps = 0;
  let choicesTaken = 0;

  while (steps < maxSteps) {
    steps += 1;

    const inkErrors = controller.getBridge().getErrors();
    if (inkErrors.length > 0) {
      errors.push(`[InkRuntime] ${label}: ${inkErrors.join('; ')}`);
      break;
    }

    if (
      state.ephemeral.screenMode === 'm1_summary' ||
      state.ephemeral.screenMode === 'ending'
    ) {
      break;
    }

    if (state.ephemeral.screenMode === 'collapse_detour') {
      state = controller.rollbackFromDetour(state);
      break;
    }

    if (state.ephemeral.vitalDanger) {
      const kind = state.ephemeral.vitalDanger.kind;
      const rescued = controller.useEmergencySupply(state, kind);
      state = rescued.rescued
        ? rescued.state
        : controller.resolveVitalCollapse(state, kind);
      continue;
    }

    if (state.run.canContinue) {
      state = controller.continueStory(state);
      continue;
    }

    const availableChoice = state.run.currentChoices.find((c) => !c.disabled);
    if (availableChoice) {
      state = controller.selectChoice(state, availableChoice.index);
      choicesTaken += 1;
      continue;
    }

    // 自然结束（-> DONE / -> END 或全部选项被锁定）
    break;
  }

  if (steps >= maxSteps) {
    errors.push(
      `[Deadlock] ${label} 在 ${maxSteps} 步内未收敛，疑似存在无限循环。`,
    );
  }

  return { state, choicesTaken };
}

/**
 * 无头遍历校验已编译的 odyssey.ink.json：验证开场流与全部场景热点在成/败双分支下均无死锁与运行时异常。
 */
export function verifyCompiledStory(
  rootDir: string = ROOT_DIR,
  compiledStoryPath: string = DEFAULT_COMPILED_STORY_PATH,
): VerifyStoryResult {
  if (!fs.existsSync(compiledStoryPath)) {
    return {
      skipped: true,
      ok: true,
      visitedKnots: [],
      exploredChoices: 0,
      errors: [],
    };
  }

  const errors: string[] = [];
  const visitedKnots = new Set<string>();
  let exploredChoices = 0;

  let content: ContentBundle;
  try {
    content = loadContentBundleFromDisk(rootDir, compiledStoryPath);
  } catch (err) {
    return {
      skipped: false,
      ok: false,
      visitedKnots: [],
      exploredChoices: 0,
      errors: [
        `加载内容与编译剧本失败：${err instanceof Error ? err.message : String(err)}`,
      ],
    };
  }

  // 1. 分别以高骰（0.95 -> 双 6 大成功）与低骰（0.05 -> 双 1 大失败）跑通主开场流
  for (const [modeLabel, rngVal] of [
    ['opening:high-roll', 0.95],
    ['opening:low-roll', 0.05],
  ] as const) {
    try {
      const controller = makeHeadlessController(content, rngVal);
      const started = controller.startNewGame(
        makeBaseState(),
        M1_ARCHETYPE_IDS.CUNNING_CAPTAIN,
      );
      const res = drainCurrentFlow(controller, started, modeLabel, errors);
      exploredChoices += res.choicesTaken;
    } catch (err) {
      errors.push(
        `[Exception] ${modeLabel}: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  // 2. 遍历每个场景的每一个热点 inkKnot（覆盖高骰成功与低骰 Fail Forward 双分支）
  for (const scene of Object.values(content.scenes)) {
    for (const hotspot of scene.hotspots) {
      for (const [modeLabel, rngVal] of [
        [`${scene.id}/${hotspot.id}:pass`, 0.95],
        [`${scene.id}/${hotspot.id}:fail`, 0.05],
      ] as const) {
        try {
          const controller = makeHeadlessController(content, rngVal);
          if (!controller.getBridge().hasKnot(hotspot.inkKnot)) {
            errors.push(
              `[MissingKnot] 场景 "${scene.id}" 热点 "${hotspot.id}" 指向的 Knot "${hotspot.inkKnot}" 不存在。`,
            );
            continue;
          }

          visitedKnots.add(hotspot.inkKnot);
          let state = controller.startNewGame(
            makeBaseState(),
            M1_ARCHETYPE_IDS.CUNNING_CAPTAIN,
          );
          state = {
            ...state,
            run: {
              ...state.run,
              sceneId: scene.id,
            },
          };
          state = controller.interactHotspot(state, hotspot.id);
          const res = drainCurrentFlow(controller, state, modeLabel, errors);
          exploredChoices += res.choicesTaken;
        } catch (err) {
          errors.push(
            `[Exception] ${modeLabel}: ${err instanceof Error ? err.message : String(err)}`,
          );
        }
      }
    }
  }

  return {
    skipped: false,
    ok: errors.length === 0,
    visitedKnots: Array.from(visitedKnots),
    exploredChoices,
    errors,
  };
}

function main(): void {
  const result = verifyCompiledStory(ROOT_DIR, DEFAULT_COMPILED_STORY_PATH);

  if (result.skipped) {
    console.log(
      `[verify:story] ${path.relative(ROOT_DIR, DEFAULT_COMPILED_STORY_PATH)} 尚未生成（Track D 待合并），跳过无头遍历并返回 0。`,
    );
    process.exit(0);
  }

  if (!result.ok) {
    for (const err of result.errors) {
      console.error(`[verify:story][ERROR] ${err}`);
    }
    console.error(
      `[verify:story] 无头叙事验证失败，共 ${result.errors.length} 处错误。`,
    );
    process.exit(1);
  }

  console.log(
    `[verify:story] 无头叙事验证通过（已遍历 ${result.visitedKnots.length} 个热点 Knot，累计演练 ${result.exploredChoices} 次分支选择，0 死锁 0 异常）。`,
  );
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(__filename)
) {
  main();
}
