import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_THOUGHT_STEPS,
  M1_ARCHETYPE_IDS,
  M1_THOUGHT_IDS,
  M2_THOUGHT_IDS,
  M3_SCENE_IDS,
  M3_THOUGHT_IDS,
  OFFICIAL_ENDING_IDS,
} from '../src/config/constants';
import {
  buildContentBundleFromSources,
  type ContentBundle,
} from '../src/kernel/contentRegistry';
import { GameController } from '../src/kernel/gameController';
import { EventBus } from '../src/kernel/eventBus';
import type { GameEventMap, RunState } from '../src/kernel/types';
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
  checkedFourEndings: boolean;
  reachableEndings: string[];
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
      state.ephemeral.screenMode === 'm2_summary' ||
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

function serializeCompiledStory(
  compiledStory: ContentBundle['compiledStory'],
): string {
  if (!compiledStory) return '';
  return typeof compiledStory === 'string'
    ? compiledStory
    : JSON.stringify(compiledStory);
}

function collectTopLevelKnotNames(compiledStory: ContentBundle['compiledStory']): string[] {
  try {
    const parsed =
      typeof compiledStory === 'string'
        ? (JSON.parse(compiledStory) as Record<string, unknown>)
        : (compiledStory as Record<string, unknown> | null);
    const root = parsed?.root;
    if (!Array.isArray(root)) return [];
    const last = root[root.length - 1];
    if (!last || typeof last !== 'object' || Array.isArray(last)) return [];
    return Object.keys(last as Record<string, unknown>).filter(
      (k) => !k.startsWith('#') && k !== 'global decl',
    );
  } catch {
    return [];
  }
}

interface EndingExploreProfile {
  name: string;
  archetypeId: string;
  rngValue: number;
  internalizedThoughts: string[];
  flags: Record<string, boolean | number | string>;
}

const ENDING_EXPLORE_PROFILES: readonly EndingExploreProfile[] = [
  {
    name: 'homecomer_path',
    archetypeId: M1_ARCHETYPE_IDS.HOMESICK_MORTAL,
    rngValue: 0.95,
    internalizedThoughts: [
      M1_THOUGHT_IDS.OUTIS,
      M1_THOUGHT_IDS.SWALLOWED_SALT,
      M2_THOUGHT_IDS.HALF_SWEATER,
      M3_THOUGHT_IDS.MORTAL_BOUNDARY,
    ],
    flags: {
      gotSuitorsIntel: true,
      shoutedName: false,
      stayedLong: false,
      letMotherGo: true,
      pettedArgosQuietly: true,
    },
  },
  {
    name: 'iron_throne_path',
    archetypeId: M1_ARCHETYPE_IDS.CITY_BREAKER,
    rngValue: 0.05,
    internalizedThoughts: [
      M1_THOUGHT_IDS.CITY_BREAKER_CURSE,
      M1_THOUGHT_IDS.UNRULY_TONGUE,
    ],
    flags: {
      gotSuitorsIntel: true,
      shoutedName: true,
      stayedLong: false,
      suitorsAlerted: true,
    },
  },
  {
    name: 'golden_cup_path',
    archetypeId: M1_ARCHETYPE_IDS.CUNNING_CAPTAIN,
    rngValue: 0.95,
    internalizedThoughts: [M2_THOUGHT_IDS.WARM_NEST, M1_THOUGHT_IDS.OUTIS],
    flags: {
      gotSuitorsIntel: true,
      stayedLong: true,
      circe_stay_stage: 0,
      keptGoldenCup: true,
    },
  },
  {
    name: 'nameless_stranger_path',
    archetypeId: M1_ARCHETYPE_IDS.CUNNING_CAPTAIN,
    rngValue: 0.05,
    internalizedThoughts: [M1_THOUGHT_IDS.OUTIS, M3_THOUGHT_IDS.WAX_OATH],
    flags: {
      gotSuitorsIntel: false,
      outis_used: true,
      shoutedName: false,
    },
  },
];

function applyProfileToRun(
  run: RunState,
  profile: EndingExploreProfile,
  content: ContentBundle,
  controller: GameController,
): RunState {
  const thoughts = { ...run.thoughts };
  const thoughtSlots = [...run.thoughtSlots];
  for (const tid of profile.internalizedThoughts) {
    const def = content.thoughts[tid];
    const req = def?.stepsRequired ?? DEFAULT_THOUGHT_STEPS;
    thoughts[tid] = {
      thoughtId: tid,
      status: 'internalized',
      stepsDone: req,
      stepsRequired: req,
    };
    if (!thoughtSlots.includes(tid) && thoughtSlots.length < 4) {
      thoughtSlots.push(tid);
    }
  }
  const storyFlags = {
    ...run.storyFlags,
    ...profile.flags,
  };
  for (const [k, v] of Object.entries(profile.flags)) {
    controller.getBridge().setVariableSafe(k, v);
  }
  return {
    ...run,
    thoughts,
    thoughtSlots,
    storyFlags,
  };
}

/**
 * 无头 BFS/多画像路径探索：当剧本包含第 4~5 章正式终局标签时，校验 4 大终局全部可达。
 */
export function exploreReachableEndings(
  content: ContentBundle,
  errors: string[],
  maxExpandedStates = 480,
): Set<string> {
  const reachable = new Set<string>();
  const allKnots = collectTopLevelKnotNames(content.compiledStory);
  const candidateStartKnots = Array.from(
    new Set([
      ...allKnots.filter(
        (k) =>
          k === 'ch5_gate_entry' ||
          k === 'ch5_hall_entry' ||
          k.startsWith('ch5_ending') ||
          k.startsWith('ending_') ||
          k === 'endings_hub',
      ),
      ...Object.values(content.scenes)
        .filter((s) => s.chapter >= 5)
        .flatMap((s) => [
          ...(s.entryKnot ? [s.entryKnot] : []),
          ...s.hotspots.map((h) => h.inkKnot),
        ]),
    ]),
  );

  type QueueItem = {
    state: GameStoreState;
    rngValue: number;
    depth: number;
  };

  for (const profile of ENDING_EXPLORE_PROFILES) {
    if (OFFICIAL_ENDING_IDS.every((id) => reachable.has(id))) {
      break;
    }

    const queue: QueueItem[] = [];
    const seen = new Set<string>();

    // Seed 1: 第五章直达入口
    {
      const controller = makeHeadlessController(content, profile.rngValue);
      let state = controller.startNewGame(
        makeBaseState(),
        profile.archetypeId,
        undefined,
        M3_SCENE_IDS.ITHACA_GATE,
      );
      state = {
        ...state,
        run: applyProfileToRun(state.run, profile, content, controller),
      };
      queue.push({ state, rngValue: profile.rngValue, depth: 0 });
    }

    // Seed 2: 候选第 5 章 / 终局入口 Knot
    for (const knot of candidateStartKnots) {
      const controller = makeHeadlessController(content, profile.rngValue);
      if (!controller.getBridge().hasKnot(knot)) continue;
      let state = controller.startNewGame(
        makeBaseState(),
        profile.archetypeId,
        undefined,
        M3_SCENE_IDS.ITHACA_GATE,
      );
      state = {
        ...state,
        run: applyProfileToRun(state.run, profile, content, controller),
      };
      controller.getBridge().choosePath(knot, true);
      state = controller.continueStory(state);
      queue.push({ state, rngValue: profile.rngValue, depth: 0 });
    }

    let expanded = 0;
    while (queue.length > 0 && expanded < maxExpandedStates) {
      if (OFFICIAL_ENDING_IDS.every((id) => reachable.has(id))) {
        break;
      }

      const item = queue.shift()!;
      expanded += 1;

      const controller = makeHeadlessController(content, item.rngValue);
      if (item.state.run.inkStateJson) {
        controller.getBridge().loadStateJson(item.state.run.inkStateJson);
      }

      let state = item.state;
      let guard = 0;
      while (guard < 80) {
        guard += 1;
        const inkErrors = controller.getBridge().getErrors();
        if (inkErrors.length > 0) {
          errors.push(
            `[InkRuntime][EndingExplore:${profile.name}] ${inkErrors.join('; ')}`,
          );
          break;
        }
        if (state.ephemeral.screenMode === 'ending') {
          if (state.run.presentation.activeEndingId) {
            reachable.add(state.run.presentation.activeEndingId);
          }
          break;
        }
        if (state.ephemeral.screenMode === 'collapse_detour') {
          break;
        }
        if (state.ephemeral.vitalDanger) {
          const kind = state.ephemeral.vitalDanger.kind;
          const rescued = controller.useEmergencySupply(state, kind);
          if (!rescued.rescued) break;
          state = rescued.state;
          continue;
        }
        if (state.run.canContinue) {
          state = controller.continueStory(state);
          continue;
        }
        break;
      }

      if (state.ephemeral.screenMode === 'ending') {
        if (state.run.presentation.activeEndingId) {
          reachable.add(state.run.presentation.activeEndingId);
        }
        continue;
      }

      if (item.depth >= 18) {
        continue;
      }

      const unlockedChoices = state.run.currentChoices.filter((c) => !c.disabled);
      if (unlockedChoices.length > 0) {
        for (const choice of unlockedChoices) {
          const rngCandidates = choice.check ? [0.95, 0.05] : [item.rngValue];
          for (const nextRng of rngCandidates) {
            const branchCtrl = makeHeadlessController(content, nextRng);
            if (state.run.inkStateJson) {
              branchCtrl.getBridge().loadStateJson(state.run.inkStateJson);
            }
            const nextState = branchCtrl.selectChoice(state, choice.index);
            const lastEntry = nextState.run.dialogueLog.at(-1);
            const fp = [
              nextState.run.sceneId,
              nextState.ephemeral.screenMode,
              nextState.run.presentation.activeEndingId ?? '',
              lastEntry?.lineId ?? lastEntry?.text.slice(0, 24) ?? '',
              nextState.run.currentChoices.map((c) => c.text.slice(0, 12)).join('|'),
              nextRng,
            ].join('::');

            if (!seen.has(fp)) {
              seen.add(fp);
              queue.push({
                state: nextState,
                rngValue: nextRng,
                depth: item.depth + 1,
              });
            }
          }
        }
        continue;
      }

      // 若落在第 5 章场景自由探索态，顺次尝试未访问热点
      const currentScene = content.scenes[state.run.sceneId];
      if (currentScene && currentScene.chapter >= 5) {
        for (const hs of currentScene.hotspots) {
          if (state.run.visitedHotspots.includes(hs.id)) continue;
          const hsCtrl = makeHeadlessController(content, item.rngValue);
          if (state.run.inkStateJson) {
            hsCtrl.getBridge().loadStateJson(state.run.inkStateJson);
          }
          if (!hsCtrl.getBridge().hasKnot(hs.inkKnot)) continue;
          const nextState = hsCtrl.interactHotspot(state, hs.id);
          const fp = `hs::${currentScene.id}::${hs.id}::${nextState.run.currentChoices.length}::${item.rngValue}`;
          if (!seen.has(fp)) {
            seen.add(fp);
            queue.push({
              state: nextState,
              rngValue: item.rngValue,
              depth: item.depth + 1,
            });
          }
        }
      }
    }
  }

  return reachable;
}

/**
 * 无头遍历校验已编译的 odyssey.ink.json：验证开场流与全部场景热点在成/败双分支下均无死锁与运行时异常；
 * 当剧本包含第 4~5 章正式终局标签时，额外校验 4 大正式终局全部可达。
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
      checkedFourEndings: false,
      reachableEndings: [],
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
      checkedFourEndings: false,
      reachableEndings: [],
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

  // 3. 若编译剧本包含第 4~5 章正式终局标签，断言 4 大正式终局全部可达
  const storyText = serializeCompiledStory(content.compiledStory);
  const hasAnyOfficialEndingTag = OFFICIAL_ENDING_IDS.some((id) =>
    storyText.includes(`ending:${id}`),
  );
  let checkedFourEndings = false;
  let reachableEndings: string[] = [];

  if (hasAnyOfficialEndingTag) {
    checkedFourEndings = true;
    const found = exploreReachableEndings(content, errors);
    reachableEndings = Array.from(found);
    for (const requiredEnding of OFFICIAL_ENDING_IDS) {
      if (!found.has(requiredEnding)) {
        errors.push(
          `[UnreachableEnding] 正式终局 "${requiredEnding}" 在无头路径模拟中未能抵达。`,
        );
      }
    }
  }

  return {
    skipped: false,
    ok: errors.length === 0,
    visitedKnots: Array.from(visitedKnots),
    exploredChoices,
    checkedFourEndings,
    reachableEndings,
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

  const endingNote = result.checkedFourEndings
    ? `，4 大终局全可达（${result.reachableEndings.join(' / ')}）`
    : '';
  console.log(
    `[verify:story] 无头叙事验证通过（已遍历 ${result.visitedKnots.length} 个热点 Knot，累计演练 ${result.exploredChoices} 次分支选择${endingNote}，0 死锁 0 异常）。`,
  );
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(__filename)
) {
  main();
}
