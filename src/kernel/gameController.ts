import {
  DEFAULT_CAMERA,
  MAX_DIALOGUE_LOG,
  PORTRAIT_IMAGE_PATHS,
  SKILLS,
} from '../config/constants';
import { InkBridge } from '../narrative/InkBridge';
import {
  parseChoiceTags,
  type ParsedLineTags,
} from '../narrative/tagParser';
import {
  CheckpointManager,
  checkpointManager as defaultCheckpointManager,
} from '../state/checkpoints';
import {
  PersistenceManager,
  persistence as defaultPersistence,
} from '../state/persistence';
import type { GameStoreState } from '../state/storeContract';
import {
  addXp,
  applyVitalDelta,
  createRunStateFromArchetype,
  getEffectiveSkillLevel,
  getMaxVital,
  upgradeSkill as upgradeSkillEngine,
  useEmergencySupply as useEmergencySupplyEngine,
} from './characterEngine';
import {
  applyActiveCheckResult,
  buildChoiceCheckPreview,
  evalPassive,
  PASSIVE_CHECK_XP,
  rollActiveCheck,
} from './checkEngine';
import {
  getContentBundle,
  type ContentBundle,
} from './contentRegistry';
import {
  getDifficultyTierForDc,
  isOutcomePassed,
  type RngFn,
} from './dice2d6';
import { EventBus, eventBus as defaultEventBus } from './eventBus';
import {
  equipItem as equipItemEngine,
  giveAndEquipItem,
  giveItem,
  giveSupply,
  hasEquippedItem,
  unequipSlot as unequipSlotEngine,
} from './inventoryEngine';
import {
  advanceResearchStep,
  forgetThought as forgetThoughtEngine,
  startThoughtResearch as startThoughtResearchEngine,
  unlockThought,
} from './thoughtEngine';
import type {
  ActiveCheckDef,
  AttributeId,
  CheckKind,
  ChoiceOptionView,
  DialogueEntryData,
  DialogueSpeakerKind,
  DiceRollResult,
  EquipSlot,
  GameEventMap,
  GameSettings,
  MetaState,
  RunState,
  SaveSlotId,
  SaveSlotMeta,
  SkillId,
  VitalKind,
} from './types';

export const HOTSPOT_FIRST_VISIT_XP = 10;

interface SpeakerMeta {
  speakerKind: DialogueSpeakerKind;
  speakerId: string;
  speakerName: string;
  accentColor?: string;
  portrait?: string;
}

const KNOWN_NPC_META: Readonly<
  Record<string, { name: string; portrait?: string; accentColor?: string }>
> = {
  philon: {
    name: '老舵手 · 菲隆',
    portrait: PORTRAIT_IMAGE_PATHS.philon,
    accentColor: '#C59A5B',
  },
  castor: {
    name: '独臂老兵 · 卡斯托',
    portrait: PORTRAIT_IMAGE_PATHS.castor,
    accentColor: '#C84B31',
  },
  elpenor: {
    name: '年轻水手 · 埃尔佩诺尔',
    portrait: PORTRAIT_IMAGE_PATHS.elpenor,
    accentColor: '#7E9E99',
  },
  polyphemus: {
    name: '独眼巨人 · 波吕斐摩斯',
    portrait: PORTRAIT_IMAGE_PATHS.polyphemus,
    accentColor: '#A63A2B',
  },
  circe: { name: '喀耳刻', accentColor: '#D8963A' },
  achilles: { name: '阿喀琉斯', accentColor: '#C84B31' },
  anticlia: { name: '安提克勒亚', accentColor: '#7C6BA6' },
  tiresias: { name: '特瑞西阿斯', accentColor: '#D8963A' },
  penelope: { name: '佩涅罗珀', accentColor: '#7C6BA6' },
  argos: { name: '老猎犬 · 阿尔戈斯', accentColor: '#B5966B' },
};

export function resolveSpeakerMeta(
  rawSpeakerId: string | undefined,
  content: ContentBundle,
): SpeakerMeta {
  const speakerId = rawSpeakerId?.trim() || 'narrator';

  if (speakerId === 'narrator') {
    return {
      speakerKind: 'narrator',
      speakerId: 'narrator',
      speakerName: '旁白',
    };
  }

  if (speakerId === 'odysseus') {
    return {
      speakerKind: 'odysseus',
      speakerId: 'odysseus',
      speakerName: '奥德修斯',
      accentColor: '#E3A857',
      portrait: PORTRAIT_IMAGE_PATHS.odysseus,
    };
  }

  if (speakerId === 'system') {
    return {
      speakerKind: 'system',
      speakerId: 'system',
      speakerName: '命运',
      accentColor: '#C84B31',
    };
  }

  if (speakerId in SKILLS || speakerId in content.skills) {
    const skillId = speakerId as SkillId;
    const skillDef = content.skills[skillId] ?? SKILLS[skillId];
    return {
      speakerKind: 'skill',
      speakerId: skillId,
      speakerName: skillDef.name,
      accentColor: skillDef.color,
      portrait: skillDef.portrait,
    };
  }

  const npc = KNOWN_NPC_META[speakerId];
  return {
    speakerKind: 'npc',
    speakerId,
    speakerName: npc?.name ?? speakerId,
    accentColor: npc?.accentColor,
    portrait: npc?.portrait,
  };
}

function formatDiceRollSummary(
  checkDef: ActiveCheckDef,
  result: DiceRollResult,
  skillName: string,
): string {
  const modSum = result.modifiers.reduce((acc, m) => acc + m.delta, 0);
  const modSign = modSum >= 0 ? `+${modSum}` : `${modSum}`;
  const kindLabel = result.kind === 'white' ? '白色检定' : '红色检定';
  const outcomeLabelMap: Record<DiceRollResult['outcome'], string> = {
    crit_success: '神佑大成功',
    success: '成功',
    fail: '失败',
    crit_fail: '厄运大失败',
    shattered: '骰子半空碎裂',
  };

  if (result.outcome === 'shattered') {
    return `【${kindLabel} · ${skillName}】${checkDef.title} — ${result.die1}+${result.die2}，此处无解。你不是神。`;
  }

  return `【${kindLabel} · ${skillName}】${checkDef.title}：${result.die1}+${result.die2} + ${skillName}(${result.skillLevel}) ${modSign} = ${result.total} / DC ${result.dc} → ${outcomeLabelMap[result.outcome]}`;
}

export interface GameControllerOptions {
  content?: ContentBundle;
  bridge?: InkBridge;
  persistence?: PersistenceManager;
  checkpoints?: CheckpointManager;
  eventBus?: EventBus<GameEventMap>;
  rng?: RngFn;
  now?: () => number;
}

/**
 * 《奥德赛：无名之舟》v4.0 统一 CRPG 调度控制器（纯 TS，零 React 依赖）。
 */
export class GameController {
  private readonly content: ContentBundle;
  private readonly bridge: InkBridge;
  private readonly persistence: PersistenceManager;
  private readonly checkpoints: CheckpointManager;
  private readonly bus: EventBus<GameEventMap>;
  private readonly rng: RngFn;
  private readonly now: () => number;
  private entryCounter = 0;
  private currentRunRef: RunState | null = null;

  constructor(options: GameControllerOptions = {}) {
    this.content = options.content ?? getContentBundle();
    this.bridge = options.bridge ?? new InkBridge(this.content.compiledStory);
    this.persistence = options.persistence ?? defaultPersistence;
    this.checkpoints = options.checkpoints ?? defaultCheckpointManager;
    this.bus = options.eventBus ?? defaultEventBus;
    this.rng = options.rng ?? Math.random;
    this.now = options.now ?? (() => Date.now());

    this.bindExternalHelpers();
  }

  getContent(): ContentBundle {
    return this.content;
  }

  getBridge(): InkBridge {
    return this.bridge;
  }

  private nextEntryId(prefix = 'dlg'): string {
    this.entryCounter += 1;
    return `${prefix}_${this.now()}_${this.entryCounter}`;
  }

  private bindExternalHelpers(): void {
    this.bridge.bindExternalFunction('has_clue', (clueId: unknown) =>
      Boolean(this.currentRunRef?.clues.includes(String(clueId))),
    );
    this.bridge.bindExternalFunction('has_item', (itemId: unknown) =>
      Boolean(this.currentRunRef?.inventory.includes(String(itemId))),
    );
    this.bridge.bindExternalFunction('has_equipped', (itemId: unknown) =>
      Boolean(
        this.currentRunRef &&
          hasEquippedItem(this.currentRunRef, String(itemId)),
      ),
    );
    this.bridge.bindExternalFunction(
      'thought_internalized',
      (thoughtId: unknown) =>
        this.currentRunRef?.thoughts[String(thoughtId)]?.status ===
        'internalized',
    );
    this.bridge.bindExternalFunction('skill_level', (skillId: unknown) => {
      const id = String(skillId) as SkillId;
      if (!this.currentRunRef || !(id in SKILLS)) return 0;
      return getEffectiveSkillLevel(this.currentRunRef, id, this.content);
    });
    this.bridge.bindExternalFunction('has_visited', (hotspotId: unknown) =>
      Boolean(this.currentRunRef?.visitedHotspots.includes(String(hotspotId))),
    );
  }

  private appendDialogueEntries(
    run: RunState,
    entries: DialogueEntryData[],
  ): RunState {
    if (entries.length === 0) return run;
    const dimmedPrevious = run.dialogueLog.map((entry) =>
      entry.isRead ? entry : { ...entry, isRead: true },
    );
    const combined = [...dimmedPrevious, ...entries];
    const trimmed =
      combined.length > MAX_DIALOGUE_LOG
        ? combined.slice(combined.length - MAX_DIALOGUE_LOG)
        : combined;

    return {
      ...run,
      dialogueLog: trimmed,
    };
  }

  private resolveCheckDef(
    checkId: string,
    kind: CheckKind,
  ): ActiveCheckDef {
    const existing = this.content.checks[checkId];
    if (existing) {
      return existing;
    }
    return {
      id: checkId,
      kind,
      skill: 'logic',
      tier: getDifficultyTierForDc(10),
      dc: 10,
      title: checkId,
      modifiers: [],
    };
  }

  private buildChoicesForRun(run: RunState): ChoiceOptionView[] {
    const rawChoices = this.bridge.getRawChoices();
    return rawChoices.map((raw) => {
      const parsed = parseChoiceTags(raw.tags, raw.text);
      if (!parsed.check) {
        return {
          index: raw.index,
          text: parsed.cleanText,
        };
      }

      const checkDef = this.resolveCheckDef(
        parsed.check.checkId,
        parsed.check.kind,
      );
      const preview = buildChoiceCheckPreview(
        checkDef,
        run,
        this.content,
        parsed.check.kind,
      );

      return {
        index: raw.index,
        text: parsed.cleanText,
        check: preview,
        disabled: preview.isLocked,
        ...(preview.lockReason ? { disabledReason: preview.lockReason } : {}),
      };
    });
  }

  private syncInkSnapshot(run: RunState): RunState {
    if (!this.bridge.isLoaded()) {
      return run;
    }
    const inkGlobals = this.bridge.readAllGlobalVariables();
    const mergedFlags =
      Object.keys(inkGlobals).length > 0
        ? { ...run.storyFlags, ...inkGlobals }
        : run.storyFlags;

    const choices = this.buildChoicesForRun(run);
    const canContinue = this.bridge.canContinue();

    return {
      ...run,
      storyFlags: mergedFlags,
      currentChoices: choices,
      canContinue,
      inkStateJson: this.bridge.toJson(),
    };
  }

  private refreshChoicesOnly(run: RunState): RunState {
    if (this.bridge.isLoaded()) {
      return {
        ...run,
        currentChoices: this.buildChoicesForRun(run),
      };
    }
    if (run.currentChoices.length === 0) {
      return run;
    }
    const refreshed = run.currentChoices.map((choice) => {
      if (!choice.check) return choice;
      const checkDef = this.resolveCheckDef(
        choice.check.checkId,
        choice.check.kind,
      );
      const preview = buildChoiceCheckPreview(
        checkDef,
        run,
        this.content,
        choice.check.kind,
      );
      return {
        ...choice,
        check: preview,
        disabled: preview.isLocked,
        disabledReason: preview.lockReason,
      };
    });
    return {
      ...run,
      currentChoices: refreshed,
    };
  }

  private autosaveRun(run: RunState): void {
    const scene = this.content.scenes[run.sceneId];
    this.persistence.saveSlot('autosave', run, {
      sceneTitle: scene?.title,
      chapter: scene?.chapter,
      savedAt: this.now(),
    });
  }

  private applyParsedLineTags(
    state: GameStoreState,
    parsed: ParsedLineTags,
  ): { state: GameStoreState; shouldAutosave: boolean; haltedFlow: boolean } {
    let { run, meta, ephemeral } = state;
    let shouldAutosave = false;
    let metaChanged = false;
    let haltedFlow = false;

    // #id:<lineId> -> 同步已读记录到 MetaState
    if (parsed.lineId && !meta.seenLineIds.includes(parsed.lineId)) {
      meta = {
        ...meta,
        seenLineIds: [...meta.seenLineIds, parsed.lineId],
      };
      metaChanged = true;
    }

    // #scene:<sceneId>
    if (parsed.sceneId) {
      const targetScene = this.content.scenes[parsed.sceneId];
      const nextCamera = targetScene
        ? { ...targetScene.defaultCamera }
        : { ...DEFAULT_CAMERA };
      const nextAmbience = targetScene?.ambience ?? run.presentation.ambienceId;
      const chapterLabel =
        targetScene?.chapterLabel ??
        (targetScene
          ? targetScene.chapter === 0
            ? '序章'
            : `第 ${targetScene.chapter} 章`
          : '');

      run = {
        ...run,
        sceneId: parsed.sceneId,
        camera: nextCamera,
        activeHotspotId: null,
        presentation: {
          ...run.presentation,
          ambienceId: nextAmbience,
          transitionBanner: targetScene
            ? {
                chapterLabel,
                sceneTitle: targetScene.title,
              }
            : null,
        },
      };

      this.bus.emit('audio:ambience', { ambienceId: nextAmbience });
      this.bus.emit('camera:focus', {
        sceneId: parsed.sceneId,
        hotspotId: null,
        camera: nextCamera,
      });
      shouldAutosave = true;
    }

    // #cam:<hotspotId|reset>
    if (parsed.cameraTarget) {
      const currentScene = this.content.scenes[run.sceneId];
      if (parsed.cameraTarget === 'reset') {
        const defaultCam = currentScene
          ? { ...currentScene.defaultCamera }
          : { ...DEFAULT_CAMERA };
        run = {
          ...run,
          activeHotspotId: null,
          camera: defaultCam,
        };
        this.bus.emit('camera:focus', {
          sceneId: run.sceneId,
          hotspotId: null,
          camera: defaultCam,
        });
      } else {
        const hotspot = currentScene?.hotspots.find(
          (h) => h.id === parsed.cameraTarget,
        );
        const targetCam = hotspot
          ? { ...hotspot.focusCamera }
          : { ...run.camera };
        run = {
          ...run,
          activeHotspotId: parsed.cameraTarget,
          camera: targetCam,
        };
        this.bus.emit('camera:focus', {
          sceneId: run.sceneId,
          hotspotId: parsed.cameraTarget,
          camera: targetCam,
        });
      }
    }

    // #objective:<text>
    if (parsed.objectiveText) {
      run = {
        ...run,
        presentation: {
          ...run.presentation,
          objectiveText: parsed.objectiveText,
        },
      };
    }

    // #clue:<clueId>（幂等加入；后续同步 choice 预览自动解锁符合条件的白骰）
    for (const clueId of parsed.clues) {
      if (!run.clues.includes(clueId)) {
        run = {
          ...run,
          clues: [...run.clues, clueId],
        };
      }
    }

    // #item:give:<itemId>
    for (const itemId of parsed.itemsGive) {
      run = giveItem(run, itemId).run;
    }

    // #item:equip:<itemId>
    for (const itemId of parsed.itemsEquip) {
      run = giveAndEquipItem(run, itemId, this.content).run;
    }

    // #supply:give:<health|morale>:<n>
    for (const supply of parsed.suppliesGive) {
      run = giveSupply(run, supply.kind, supply.amount);
    }

    // #thought:unlock:<thoughtId>
    for (const thoughtId of parsed.thoughtsUnlock) {
      const res = unlockThought(run, thoughtId, this.content);
      run = res.run;
      if (res.unlocked) {
        this.bus.emit('thought:unlocked', {
          thoughtId,
          name: res.name,
        });
      }
    }

    // #vital:<health|morale>:<delta>
    for (const v of parsed.vitalsDelta) {
      const res = applyVitalDelta(
        run,
        v.kind,
        v.delta,
        this.content,
        this.now(),
      );
      run = res.run;
      if (res.danger) {
        ephemeral = {
          ...ephemeral,
          vitalDanger: res.danger,
        };
        this.bus.emit('vital:danger', { danger: res.danger });
        haltedFlow = true;
      }
    }

    // #xp:<n>
    if (parsed.xpGain > 0) {
      run = addXp(run, parsed.xpGain).run;
    }

    // #flag:<key>:<value>
    for (const flag of parsed.flags) {
      run = {
        ...run,
        storyFlags: {
          ...run.storyFlags,
          [flag.key]: flag.value,
        },
      };
      this.bridge.setVariableSafe(flag.key, flag.value);
      if (flag.key === 'circe_stay_stage' && typeof flag.value === 'number') {
        run = {
          ...run,
          presentation: {
            ...run.presentation,
            circeStayStage: Math.max(0, Math.trunc(flag.value)),
          },
        };
      }
    }

    // #sfx:<id>
    for (const sfxId of parsed.sfxIds) {
      this.bus.emit('audio:sfx', { sfxId });
    }

    // #amb:<id>
    if (parsed.ambienceId) {
      run = {
        ...run,
        presentation: {
          ...run.presentation,
          ambienceId: parsed.ambienceId,
        },
      };
      this.bus.emit('audio:ambience', { ambienceId: parsed.ambienceId });
    }

    // #feel:shake:<light|medium|heavy>
    for (const intensity of parsed.shakes) {
      this.bus.emit('feel:shake', { intensity });
    }

    // #checkpoint:<id>
    if (parsed.checkpointId) {
      const withInk: RunState = {
        ...run,
        lastCheckpointId: parsed.checkpointId,
        inkStateJson: this.bridge.isLoaded()
          ? this.bridge.toJson()
          : run.inkStateJson,
      };
      this.checkpoints.saveCheckpoint(
        parsed.checkpointId,
        withInk,
        this.now(),
      );
      run = withInk;
    }

    // #detour:<id>
    if (parsed.detourId) {
      run = {
        ...run,
        presentation: {
          ...run.presentation,
          activeDetourId: parsed.detourId,
        },
      };
      ephemeral = {
        ...ephemeral,
        screenMode: 'collapse_detour',
      };
      haltedFlow = true;
    }

    // #m1_complete
    if (parsed.m1Complete) {
      if (!meta.completedM1) {
        meta = { ...meta, completedM1: true };
        metaChanged = true;
      }
      ephemeral = {
        ...ephemeral,
        screenMode: 'm1_summary',
      };
      shouldAutosave = true;
      haltedFlow = true;
    }

    // #ending:<id>
    if (parsed.endingId) {
      if (!meta.unlockedEndings.includes(parsed.endingId)) {
        meta = {
          ...meta,
          unlockedEndings: [...meta.unlockedEndings, parsed.endingId],
        };
        metaChanged = true;
      }
      run = {
        ...run,
        presentation: {
          ...run.presentation,
          activeEndingId: parsed.endingId,
        },
      };
      ephemeral = {
        ...ephemeral,
        screenMode: 'ending',
      };
      shouldAutosave = true;
      haltedFlow = true;
    }

    if (metaChanged) {
      this.persistence.saveMeta(meta);
    }

    return {
      state: { run, meta, ephemeral },
      shouldAutosave,
      haltedFlow,
    };
  }

  /**
   * 步进 Ink 叙事流并产出下一条可见对话条目（自动跳过未通过被动检定行与纯标签空行）。
   */
  private stepStory(state: GameStoreState): GameStoreState {
    if (!this.bridge.isLoaded()) {
      return state;
    }

    let current = state;
    let needsAutosave = false;
    const newEntries: DialogueEntryData[] = [];
    let guard = 0;

    while (this.bridge.canContinue() && guard < 50) {
      guard += 1;
      this.currentRunRef = current.run;

      const step = this.bridge.stepNextVisibleLine((passive) =>
        evalPassive(
          current.run,
          passive.skill,
          passive.dc,
          this.content,
          passive.isInverse,
        ),
      );

      if (!step) {
        break;
      }

      // 被动检定通过 -> 发放 +5 XP
      if (step.passiveMeta?.passed) {
        const xpRes = addXp(current.run, PASSIVE_CHECK_XP);
        current = { ...current, run: xpRes.run };
      }

      const applied = this.applyParsedLineTags(current, step.parsedTags);
      current = applied.state;
      if (applied.shouldAutosave) {
        needsAutosave = true;
      }

      if (step.text.length > 0) {
        const effectiveSpeakerId =
          step.parsedTags.speakerId ?? step.passiveMeta?.skill ?? 'narrator';
        const speaker = resolveSpeakerMeta(effectiveSpeakerId, this.content);

        newEntries.push({
          id: this.nextEntryId('dlg'),
          ...(step.parsedTags.lineId
            ? { lineId: step.parsedTags.lineId }
            : {}),
          speakerKind: speaker.speakerKind,
          speakerId: speaker.speakerId,
          speakerName: speaker.speakerName,
          ...(speaker.accentColor ? { accentColor: speaker.accentColor } : {}),
          ...(speaker.portrait ? { portrait: speaker.portrait } : {}),
          text: step.text,
          ...(step.passiveMeta ? { passive: step.passiveMeta } : {}),
          timestamp: this.now(),
          isRead: false,
        });
        break;
      }

      if (applied.haltedFlow) {
        break;
      }
    }

    if (newEntries.length > 0) {
      current = {
        ...current,
        run: this.appendDialogueEntries(current.run, newEntries),
      };
    }

    current = {
      ...current,
      run: this.syncInkSnapshot(current.run),
    };

    // 热点对话流自然结束（!canContinue && choices === 0，即 -> DONE）自动拉回全景镜头
    if (
      current.run.activeHotspotId !== null &&
      !current.run.canContinue &&
      current.run.currentChoices.length === 0
    ) {
      const scene = this.content.scenes[current.run.sceneId];
      const defaultCam = scene
        ? { ...scene.defaultCamera }
        : { ...DEFAULT_CAMERA };
      current = {
        ...current,
        run: {
          ...current.run,
          activeHotspotId: null,
          camera: defaultCam,
        },
      };
      this.bus.emit('camera:focus', {
        sceneId: current.run.sceneId,
        hotspotId: null,
        camera: defaultCam,
      });
    }

    if (needsAutosave) {
      this.autosaveRun(current.run);
    }

    this.currentRunRef = current.run;
    return current;
  }

  private advanceThoughts(run: RunState): RunState {
    const res = advanceResearchStep(run, this.content, 1);
    for (const item of res.newlyInternalized) {
      this.bus.emit('thought:internalized', {
        thoughtId: item.thoughtId,
        name: item.name,
      });
    }
    return res.run;
  }

  // ============================================================================
  // 公开玩家动作（严格映射 GameStoreActions）
  // ============================================================================

  startNewGame(
    state: GameStoreState,
    archetypeId: string,
    customAttributes?: Partial<Record<AttributeId, number>>,
  ): GameStoreState {
    const initialRun = createRunStateFromArchetype(
      archetypeId,
      this.content,
      customAttributes,
    );
    this.checkpoints.clear();

    if (this.bridge.isLoaded()) {
      this.bridge.reset();
    }

    let nextState: GameStoreState = {
      run: initialRun,
      meta: state.meta,
      ephemeral: {
        ...state.ephemeral,
        screenMode: 'playing',
        activeDrawer: null,
        tabHighlight: false,
        hoveredHotspotId: null,
        activeDiceRoll: null,
        isRollingDice: false,
        vitalDanger: null,
        isSceneTransitioning: false,
        systemNotice: null,
      },
    };

    this.currentRunRef = nextState.run;
    if (this.bridge.isLoaded()) {
      const entryScene = this.content.scenes[initialRun.sceneId];
      if (
        !this.bridge.canContinue() &&
        entryScene?.entryKnot &&
        this.bridge.hasKnot(entryScene.entryKnot)
      ) {
        this.bridge.choosePath(entryScene.entryKnot, true);
      }
      nextState = this.stepStory(nextState);
    }

    this.autosaveRun(nextState.run);
    return nextState;
  }

  continueStory(state: GameStoreState): GameStoreState {
    if (!this.bridge.isLoaded() || !this.bridge.canContinue()) {
      return state;
    }
    return this.stepStory(state);
  }

  selectChoice(state: GameStoreState, choiceIndex: number): GameStoreState {
    if (!this.bridge.isLoaded()) {
      return state;
    }

    const choice =
      state.run.currentChoices.find((c) => c.index === choiceIndex) ??
      state.run.currentChoices[choiceIndex];
    if (!choice) {
      return state;
    }

    let current = state;

    if (choice.check) {
      const checkDef = this.resolveCheckDef(
        choice.check.checkId,
        choice.check.kind,
      );
      const livePreview = buildChoiceCheckPreview(
        checkDef,
        current.run,
        this.content,
        choice.check.kind,
      );

      if (livePreview.isLocked) {
        return {
          ...current,
          ephemeral: {
            ...current.ephemeral,
            systemNotice:
              livePreview.lockReason ??
              '该白色检定已锁定，请提升技能或发现新线索后重新投掷。',
          },
        };
      }

      const rollResult = rollActiveCheck(
        checkDef,
        current.run,
        this.content,
        this.rng,
        choice.check.kind,
      );
      const passed = isOutcomePassed(rollResult.outcome);
      const critTag =
        rollResult.outcome === 'crit_success' ||
        rollResult.outcome === 'crit_fail' ||
        rollResult.outcome === 'shattered'
          ? rollResult.outcome
          : 'none';

      this.bridge.setVariableSafe('last_check_passed', passed);
      this.bridge.setVariableSafe('last_check_crit', critTag);

      const settled = applyActiveCheckResult(
        current.run,
        checkDef,
        rollResult,
      );
      const skillDef =
        this.content.skills[rollResult.skill] ?? SKILLS[rollResult.skill];

      const diceEntry: DialogueEntryData = {
        id: this.nextEntryId('dice'),
        speakerKind: 'system',
        speakerId: rollResult.skill,
        speakerName: skillDef.name,
        accentColor: skillDef.color,
        portrait: skillDef.portrait,
        text: formatDiceRollSummary(checkDef, rollResult, skillDef.name),
        diceResult: rollResult,
        timestamp: this.now(),
        isRead: false,
      };

      current = {
        ...current,
        run: this.appendDialogueEntries(settled.run, [diceEntry]),
        ephemeral: {
          ...current.ephemeral,
          activeDiceRoll: rollResult,
          isRollingDice: true,
          systemNotice: null,
        },
      };

      this.bus.emit('dice:rolled', {
        result: rollResult,
        checkTitle: checkDef.title,
      });
    }

    // 每轮有效对话选择推进思维阁研究步数 +1
    current = {
      ...current,
      run: this.advanceThoughts(current.run),
    };

    this.currentRunRef = current.run;
    this.bridge.chooseChoiceIndex(choice.index);

    return this.stepStory(current);
  }

  interactHotspot(state: GameStoreState, hotspotId: string): GameStoreState {
    const scene = this.content.scenes[state.run.sceneId];
    const hotspot = scene?.hotspots.find((h) => h.id === hotspotId);
    const focusCamera = hotspot
      ? { ...hotspot.focusCamera }
      : { ...state.run.camera };

    let nextRun: RunState = {
      ...state.run,
      activeHotspotId: hotspotId,
      camera: focusCamera,
    };

    const isFirstVisit = !nextRun.visitedHotspots.includes(hotspotId);
    if (isFirstVisit) {
      nextRun = {
        ...nextRun,
        visitedHotspots: [...nextRun.visitedHotspots, hotspotId],
      };
      nextRun = addXp(nextRun, HOTSPOT_FIRST_VISIT_XP).run;
      nextRun = this.advanceThoughts(nextRun);
    }

    this.bus.emit('camera:focus', {
      sceneId: nextRun.sceneId,
      hotspotId,
      camera: focusCamera,
    });

    let nextState: GameStoreState = {
      ...state,
      run: nextRun,
    };

    if (hotspot?.inkKnot && this.bridge.hasKnot(hotspot.inkKnot)) {
      this.currentRunRef = nextState.run;
      this.bridge.choosePath(hotspot.inkKnot, true);
      nextState = this.stepStory(nextState);
    } else {
      nextState = {
        ...nextState,
        run: this.refreshChoicesOnly(nextState.run),
      };
    }

    return nextState;
  }

  exitHotspotFocus(state: GameStoreState): GameStoreState {
    const scene = this.content.scenes[state.run.sceneId];
    const defaultCamera = scene
      ? { ...scene.defaultCamera }
      : { ...DEFAULT_CAMERA };

    this.bus.emit('camera:focus', {
      sceneId: state.run.sceneId,
      hotspotId: null,
      camera: defaultCamera,
    });

    return {
      ...state,
      run: {
        ...state.run,
        activeHotspotId: null,
        camera: defaultCamera,
      },
    };
  }

  upgradeSkill(
    state: GameStoreState,
    skillId: SkillId,
  ): { state: GameStoreState; upgraded: boolean } {
    const res = upgradeSkillEngine(state.run, skillId, this.content);
    if (!res.upgraded) {
      return { state, upgraded: false };
    }
    const refreshed = this.refreshChoicesOnly(res.run);
    this.currentRunRef = refreshed;
    return {
      state: { ...state, run: refreshed },
      upgraded: true,
    };
  }

  equipItem(
    state: GameStoreState,
    itemId: string,
  ): { state: GameStoreState; equipped: boolean } {
    const res = equipItemEngine(state.run, itemId, this.content);
    if (!res.equipped) {
      return { state, equipped: false };
    }
    const refreshed = this.refreshChoicesOnly(res.run);
    this.currentRunRef = refreshed;
    return {
      state: { ...state, run: refreshed },
      equipped: true,
    };
  }

  unequipSlot(
    state: GameStoreState,
    slot: EquipSlot,
  ): { state: GameStoreState; unequipped: boolean } {
    const res = unequipSlotEngine(state.run, slot, this.content);
    if (!res.unequipped) {
      return { state, unequipped: false };
    }
    const refreshed = this.refreshChoicesOnly(res.run);
    this.currentRunRef = refreshed;
    return {
      state: { ...state, run: refreshed },
      unequipped: true,
    };
  }

  startThoughtResearch(
    state: GameStoreState,
    thoughtId: string,
  ): { state: GameStoreState; started: boolean } {
    const res = startThoughtResearchEngine(state.run, thoughtId, this.content);
    if (!res.started) {
      return { state, started: false };
    }
    const refreshed = this.refreshChoicesOnly(res.run);
    this.currentRunRef = refreshed;
    return {
      state: { ...state, run: refreshed },
      started: true,
    };
  }

  forgetThought(
    state: GameStoreState,
    thoughtId: string,
  ): { state: GameStoreState; forgotten: boolean } {
    const res = forgetThoughtEngine(state.run, thoughtId, this.content);
    if (!res.forgotten) {
      return { state, forgotten: false };
    }
    const refreshed = this.refreshChoicesOnly(res.run);
    this.currentRunRef = refreshed;
    return {
      state: { ...state, run: refreshed },
      forgotten: true,
    };
  }

  useEmergencySupply(
    state: GameStoreState,
    kind: VitalKind,
  ): { state: GameStoreState; rescued: boolean } {
    const isDangerForKind = state.ephemeral.vitalDanger?.kind === kind;
    const res = useEmergencySupplyEngine(
      state.run,
      kind,
      this.content,
      isDangerForKind,
    );
    if (!res.rescued) {
      return { state, rescued: false };
    }
    return {
      state: {
        ...state,
        run: res.run,
        ephemeral: {
          ...state.ephemeral,
          vitalDanger: isDangerForKind ? null : state.ephemeral.vitalDanger,
          toastMessage:
            kind === 'health'
              ? '已使用体格应急补给，稳住了伤势。'
              : '已使用定神应急补给，勉强稳住了心神。',
        },
      },
      rescued: true,
    };
  }

  resolveVitalCollapse(
    state: GameStoreState,
    kind: VitalKind,
  ): GameStoreState {
    const detourId =
      kind === 'health' ? 'collapse_health' : 'collapse_morale';
    return {
      ...state,
      run: {
        ...state.run,
        presentation: {
          ...state.run.presentation,
          activeDetourId: detourId,
        },
      },
      ephemeral: {
        ...state.ephemeral,
        screenMode: 'collapse_detour',
        vitalDanger: null,
      },
    };
  }

  rollbackFromDetour(state: GameStoreState): GameStoreState {
    const checkpoint =
      (state.run.lastCheckpointId
        ? this.checkpoints.getCheckpoint(state.run.lastCheckpointId)
        : null) ?? this.checkpoints.getLatestCheckpoint();

    if (checkpoint) {
      let restoredRun: RunState = {
        ...checkpoint.run,
        health: Math.max(
          1,
          Math.min(
            checkpoint.run.health,
            getMaxVital(checkpoint.run, 'health', this.content),
          ),
        ),
        morale: Math.max(
          1,
          Math.min(
            checkpoint.run.morale,
            getMaxVital(checkpoint.run, 'morale', this.content),
          ),
        ),
        presentation: {
          ...checkpoint.run.presentation,
          activeDetourId: null,
        },
      };

      if (restoredRun.inkStateJson && this.bridge.isLoaded()) {
        this.bridge.loadStateJson(restoredRun.inkStateJson);
        restoredRun = this.syncInkSnapshot(restoredRun);
      }

      this.currentRunRef = restoredRun;
      this.bus.emit('camera:focus', {
        sceneId: restoredRun.sceneId,
        hotspotId: restoredRun.activeHotspotId,
        camera: restoredRun.camera,
      });

      return {
        ...state,
        run: restoredRun,
        ephemeral: {
          ...state.ephemeral,
          screenMode: 'playing',
          vitalDanger: null,
          activeDiceRoll: null,
          isRollingDice: false,
          toastMessage: '已回溯至本幕最近检查点。',
        },
      };
    }

    return {
      ...state,
      run: {
        ...state.run,
        health: Math.max(1, state.run.health),
        morale: Math.max(1, state.run.morale),
        presentation: {
          ...state.run.presentation,
          activeDetourId: null,
        },
      },
      ephemeral: {
        ...state.ephemeral,
        screenMode: 'playing',
        vitalDanger: null,
      },
    };
  }

  saveGame(
    state: GameStoreState,
    slotId: SaveSlotId,
  ): { state: GameStoreState; saved: boolean } {
    const runToSave: RunState = this.bridge.isLoaded()
      ? { ...state.run, inkStateJson: this.bridge.toJson() }
      : state.run;

    const scene = this.content.scenes[runToSave.sceneId];
    const res = this.persistence.saveSlot(slotId, runToSave, {
      sceneTitle: scene?.title,
      chapter: scene?.chapter,
      savedAt: this.now(),
    });

    if (!res.ok) {
      return {
        state: {
          ...state,
          ephemeral: {
            ...state.ephemeral,
            systemNotice: res.error ?? '保存存档失败。',
          },
        },
        saved: false,
      };
    }

    return {
      state: {
        ...state,
        run: runToSave,
        ephemeral: {
          ...state.ephemeral,
          toastMessage: '进度已保存。',
        },
      },
      saved: true,
    };
  }

  loadGame(
    state: GameStoreState,
    slotId: SaveSlotId,
  ): { state: GameStoreState; loaded: boolean } {
    const res = this.persistence.loadSlot(slotId);
    if (!res.ok) {
      return {
        state: {
          ...state,
          ephemeral: {
            ...state.ephemeral,
            systemNotice: res.message,
          },
        },
        loaded: false,
      };
    }

    let restoredRun = res.envelope.run;
    if (restoredRun.inkStateJson && this.bridge.isLoaded()) {
      this.bridge.loadStateJson(restoredRun.inkStateJson);
      restoredRun = this.syncInkSnapshot(restoredRun);
    }

    this.currentRunRef = restoredRun;
    this.bus.emit('audio:ambience', {
      ambienceId: restoredRun.presentation.ambienceId,
    });
    this.bus.emit('camera:focus', {
      sceneId: restoredRun.sceneId,
      hotspotId: restoredRun.activeHotspotId,
      camera: restoredRun.camera,
    });

    return {
      state: {
        ...state,
        run: restoredRun,
        ephemeral: {
          ...state.ephemeral,
          screenMode: 'playing',
          activeDrawer: null,
          tabHighlight: false,
          hoveredHotspotId: null,
          activeDiceRoll: null,
          isRollingDice: false,
          vitalDanger: null,
          systemNotice: res.recoveredFromBackup
            ? '主存档检测到损坏，已自动从 .bak 备份恢复进度。'
            : null,
          toastMessage: '已读取存档。',
        },
      },
      loaded: true,
    };
  }

  deleteSave(slotId: SaveSlotId): boolean {
    return this.persistence.deleteSlot(slotId);
  }

  listSaves(): SaveSlotMeta[] {
    return this.persistence.listSlots();
  }

  loadMeta(): MetaState {
    return this.persistence.loadMeta().meta;
  }

  updateSettings(
    state: GameStoreState,
    patch: Partial<GameSettings>,
  ): GameStoreState {
    const nextMeta: MetaState = {
      ...state.meta,
      settings: {
        ...state.meta.settings,
        ...patch,
      },
    };
    this.persistence.saveMeta(nextMeta);
    return {
      ...state,
      meta: nextMeta,
    };
  }
}
