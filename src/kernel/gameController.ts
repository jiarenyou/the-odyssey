import {
  DEFAULT_CAMERA,
  DEFAULT_THOUGHT_STEPS,
  ENDING_IDS,
  M1_ITEM_IDS,
  M1_SCENE_IDS,
  M1_THOUGHT_IDS,
  M2_ITEM_IDS,
  M2_SCENE_IDS,
  M2_THOUGHT_IDS,
  M3_ITEM_IDS,
  M3_SCENE_IDS,
  M3_THOUGHT_IDS,
  MAX_DIALOGUE_LOG,
  MAX_THOUGHT_SLOTS,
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
  clampVitalsToMax,
  createRunStateFromArchetype,
  getEffectiveSkillLevel,
  getMaxVital,
  restoreAllVitals,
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
  ProtagonistForm,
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
  circe: {
    name: '魔女 · 喀耳刻',
    portrait: PORTRAIT_IMAGE_PATHS.circe,
    accentColor: '#D8963A',
  },
  achilles: {
    name: '阿喀琉斯之影',
    portrait: PORTRAIT_IMAGE_PATHS.achilles,
    accentColor: '#8FA3B0',
  },
  agamemnon: {
    name: '阿伽门农之影',
    portrait: PORTRAIT_IMAGE_PATHS.agamemnon,
    accentColor: '#A65E5E',
  },
  antikleia: {
    name: '母亲 · 安提克勒亚',
    portrait: PORTRAIT_IMAGE_PATHS.antikleia,
    accentColor: '#B8B4C7',
  },
  anticlia: {
    name: '母亲 · 安提克勒亚',
    portrait: PORTRAIT_IMAGE_PATHS.antikleia,
    accentColor: '#B8B4C7',
  },
  tiresias: {
    name: '盲眼先知 · 特瑞西阿斯',
    portrait: PORTRAIT_IMAGE_PATHS.tiresias,
    accentColor: '#C9A86A',
  },
  sirens: {
    name: '塞壬之歌',
    portrait: PORTRAIT_IMAGE_PATHS.sirens,
    accentColor: '#9FB8C8',
  },
  antinous: {
    name: '首席求婚者 · 安提诺俄斯',
    portrait: PORTRAIT_IMAGE_PATHS.antinous,
    accentColor: '#C84B31',
  },
  penelope: {
    name: '王后 · 佩涅罗珀',
    portrait: PORTRAIT_IMAGE_PATHS.penelope,
    accentColor: '#D8B46A',
  },
  argos: {
    name: '老猎犬 · 阿尔戈斯',
    portrait: PORTRAIT_IMAGE_PATHS.argos,
    accentColor: '#B59268',
  },
};

export function isProtagonistBeggar(
  run: Pick<RunState, 'sceneId' | 'presentation'>,
): boolean {
  return (
    run.presentation.protagonistForm === 'beggar' ||
    run.sceneId === M3_SCENE_IDS.ITHACA_GATE ||
    run.sceneId === M3_SCENE_IDS.ITHACA_HALL
  );
}

export function resolveSpeakerMeta(
  rawSpeakerId: string | undefined,
  content: ContentBundle,
  protagonistForm: ProtagonistForm = 'war',
): SpeakerMeta {
  const speakerId = rawSpeakerId?.trim() || 'narrator';

  if (speakerId === 'narrator') {
    return {
      speakerKind: 'narrator',
      speakerId: 'narrator',
      speakerName: '旁白',
    };
  }

  if (speakerId === 'odysseus' || speakerId === 'odysseus_beggar') {
    const useBeggar =
      speakerId === 'odysseus_beggar' || protagonistForm === 'beggar';
    return {
      speakerKind: 'odysseus',
      speakerId: 'odysseus',
      speakerName: '奥德修斯',
      accentColor: useBeggar ? '#C9A86A' : '#E3A857',
      portrait: useBeggar
        ? PORTRAIT_IMAGE_PATHS.odysseus_beggar
        : PORTRAIT_IMAGE_PATHS.odysseus,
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
      const isUnderworldOrLater =
        (targetScene !== undefined && targetScene.chapter >= 3) ||
        parsed.sceneId === M2_SCENE_IDS.UNDERWORLD_PIT ||
        parsed.sceneId === M2_SCENE_IDS.MOTHER_MIST;
      const nextMotherEmbraceCount =
        parsed.sceneId === M2_SCENE_IDS.MOTHER_MIST
          ? (run.presentation.motherEmbraceCount ?? 0)
          : 0;
      const nextCorruptedObjective =
        isUnderworldOrLater && parsed.corruptObjective === undefined
          ? null
          : run.presentation.corruptedObjectiveText;

      run = {
        ...run,
        sceneId: parsed.sceneId,
        camera: nextCamera,
        activeHotspotId: null,
        presentation: {
          ...run.presentation,
          ambienceId: nextAmbience,
          motherEmbraceCount: nextMotherEmbraceCount,
          corruptedObjectiveText: nextCorruptedObjective,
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
      const currentScene = this.content.scenes[run.sceneId];
      const shouldClearStaleCorruption =
        parsed.corruptObjective === undefined &&
        ((currentScene !== undefined && currentScene.chapter >= 3) ||
          run.sceneId === M2_SCENE_IDS.UNDERWORLD_PIT ||
          run.sceneId === M2_SCENE_IDS.MOTHER_MIST);
      run = {
        ...run,
        presentation: {
          ...run.presentation,
          objectiveText: parsed.objectiveText,
          ...(shouldClearStaleCorruption
            ? { corruptedObjectiveText: null }
            : {}),
        },
      };
    }

    // #circe_stage:<0..5>
    if (parsed.circeStage !== undefined) {
      const prevStage = run.presentation.circeStayStage ?? 0;
      const prevMaxMorale = getMaxVital(run, 'morale', this.content);
      const stage = Math.max(0, Math.min(5, Math.trunc(parsed.circeStage)));
      run = {
        ...run,
        storyFlags: {
          ...run.storyFlags,
          circe_stay_stage: stage,
        },
        presentation: {
          ...run.presentation,
          circeStayStage: stage,
        },
      };
      this.bridge.setVariableSafe('circe_stay_stage', stage);
      if (prevStage > 0 && stage === 0) {
        const nextMaxMorale = getMaxVital(run, 'morale', this.content);
        const capRecovery = Math.max(0, nextMaxMorale - prevMaxMorale);
        if (capRecovery > 0 && run.morale > 0) {
          run = {
            ...run,
            morale: Math.min(nextMaxMorale, run.morale + capRecovery),
          };
        }
      }
      run = clampVitalsToMax(run, this.content);
      run = this.refreshChoicesOnly(run);
    }

    // #corrupt_objective:<text|clear>
    if (parsed.corruptObjective !== undefined) {
      run = {
        ...run,
        presentation: {
          ...run.presentation,
          corruptedObjectiveText: parsed.corruptObjective,
        },
      };
    }

    // #mother_embrace:<0..4>
    if (parsed.motherEmbrace !== undefined) {
      const count = Math.max(0, Math.min(4, Math.trunc(parsed.motherEmbrace)));
      run = {
        ...run,
        presentation: {
          ...run.presentation,
          motherEmbraceCount: count,
        },
      };
      if (count >= 1 && count <= 3) {
        this.bus.emit('audio:sfx', { sfxId: 'mist_dissipate' });
        this.bus.emit('feel:shake', {
          intensity: 'light',
          reason: 'mother_embrace',
        });
      } else if (count === 4) {
        this.bus.emit('audio:sfx', { sfxId: 'mist_shatter' });
        this.bus.emit('feel:shake', {
          intensity: 'medium',
          reason: 'mother_shatter',
        });
      }
    }

    // #seal_attr:<ares|metis|soma|nostos|clear>（第 4 章塞壬桅杆立誓封口）
    if (parsed.sealAttr !== undefined) {
      const prevSealed = run.presentation.sealedAttribute ?? null;
      const prevMaxHealth = getMaxVital(run, 'health', this.content);
      const prevMaxMorale = getMaxVital(run, 'morale', this.content);
      const nextSealed = parsed.sealAttr;
      const flagVal = nextSealed ?? '';
      run = {
        ...run,
        storyFlags: {
          ...run.storyFlags,
          sealedAttr: flagVal,
          sealed_attr: flagVal,
        },
        presentation: {
          ...run.presentation,
          sealedAttribute: nextSealed,
        },
      };
      this.bridge.setVariableSafe('sealedAttr', flagVal);
      this.bridge.setVariableSafe('sealed_attr', flagVal);
      if (prevSealed !== null && nextSealed === null) {
        const nextMaxHealth = getMaxVital(run, 'health', this.content);
        const nextMaxMorale = getMaxVital(run, 'morale', this.content);
        const healthRecovery = Math.max(0, nextMaxHealth - prevMaxHealth);
        const moraleRecovery = Math.max(0, nextMaxMorale - prevMaxMorale);
        if (
          (healthRecovery > 0 && run.health > 0) ||
          (moraleRecovery > 0 && run.morale > 0)
        ) {
          run = {
            ...run,
            health:
              healthRecovery > 0 && run.health > 0
                ? Math.min(nextMaxHealth, run.health + healthRecovery)
                : run.health,
            morale:
              moraleRecovery > 0 && run.morale > 0
                ? Math.min(nextMaxMorale, run.morale + moraleRecovery)
                : run.morale,
          };
        }
      }
      run = clampVitalsToMax(run, this.content);
      run = this.refreshChoicesOnly(run);
    }

    // #hud_shatter:<0..4>（第 4 章九日漂流 HUD 逐件剥落碎裂——严禁删除底层数据）
    if (parsed.hudShatter !== undefined) {
      const prevLevel = run.presentation.hudShatterLevel ?? 0;
      const nextLevel = Math.max(0, Math.min(4, Math.trunc(parsed.hudShatter)));
      run = {
        ...run,
        presentation: {
          ...run.presentation,
          hudShatterLevel: nextLevel,
        },
      };
      if (nextLevel > prevLevel) {
        this.bus.emit('feel:shake', {
          intensity: 'medium',
          reason: 'hud_shatter',
        });
        this.bus.emit('audio:sfx', { sfxId: 'hud_shatter' });
      }
    }

    // #protagonist:<war|beggar>（第 5 章主角乞丐变装肖像切换）
    if (parsed.protagonistForm !== undefined) {
      run = {
        ...run,
        presentation: {
          ...run.presentation,
          protagonistForm: parsed.protagonistForm,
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

    // #vital:restore:all（第 2 章「再留一天」体格与定神满格恢复并解除濒危）
    if (parsed.vitalRestoreAll) {
      run = restoreAllVitals(run, this.content);
      if (ephemeral.vitalDanger) {
        ephemeral = {
          ...ephemeral,
          vitalDanger: null,
        };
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
        const clampedStage = Math.max(0, Math.min(5, Math.trunc(flag.value)));
        run = {
          ...run,
          presentation: {
            ...run.presentation,
            circeStayStage: clampedStage,
          },
        };
        run = clampVitalsToMax(run, this.content);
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

    // #m2_complete
    if (parsed.m2Complete) {
      if (!meta.completedM2) {
        meta = { ...meta, completedM2: true };
        metaChanged = true;
      }
      ephemeral = {
        ...ephemeral,
        screenMode: 'm2_summary',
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
      const isHomecomer = parsed.endingId === ENDING_IDS.HOMECOMER;
      run = {
        ...run,
        activeHotspotId: null,
        presentation: {
          ...run.presentation,
          hudShatterLevel: 0,
          activeEndingId: parsed.endingId,
          ...(isHomecomer ? { ambienceId: 'amb_ithaca_dawn' } : {}),
        },
      };
      if (isHomecomer) {
        this.bus.emit('audio:ambience', {
          ambienceId: 'amb_ithaca_dawn',
          fadeMs: 2500,
        });
        this.bus.emit('audio:sfx', { sfxId: 'homecomer_breeze', volume: 0.9 });
      }
      ephemeral = {
        ...ephemeral,
        screenMode: 'ending',
        activeDrawer: null,
        tabHighlight: false,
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
        const speaker = resolveSpeakerMeta(
          effectiveSpeakerId,
          this.content,
          isProtagonistBeggar(current.run) ? 'beggar' : 'war',
        );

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

  private preInternalizeThoughts(
    run: RunState,
    thoughtIds: readonly string[],
  ): RunState {
    const nextThoughts = { ...run.thoughts };
    const nextSlots = [...run.thoughtSlots];

    for (const thoughtId of thoughtIds) {
      const def = this.content.thoughts[thoughtId];
      const stepsRequired = def?.stepsRequired ?? DEFAULT_THOUGHT_STEPS;
      nextThoughts[thoughtId] = {
        thoughtId,
        status: 'internalized',
        stepsDone: stepsRequired,
        stepsRequired,
      };
      if (!nextSlots.includes(thoughtId) && nextSlots.length < MAX_THOUGHT_SLOTS) {
        nextSlots.push(thoughtId);
      }
    }

    return restoreAllVitals(
      {
        ...run,
        thoughts: nextThoughts,
        thoughtSlots: nextSlots,
      },
      this.content,
    );
  }

  // ============================================================================
  // 公开玩家动作（严格映射 GameStoreActions）
  // ============================================================================

  startNewGame(
    state: GameStoreState,
    archetypeId: string,
    customAttributes?: Partial<Record<AttributeId, number>>,
    startSceneId?: string,
  ): GameStoreState {
    let initialRun = createRunStateFromArchetype(
      archetypeId,
      this.content,
      customAttributes,
    );
    this.checkpoints.clear();

    const targetSceneId =
      startSceneId && startSceneId !== M1_SCENE_IDS.TROJAN_HORSE
        ? startSceneId
        : M1_SCENE_IDS.TROJAN_HORSE;

    let preferredStartKnot: string | undefined;
    let fallbackChapterIntro: string | undefined;

    if (targetSceneId === M2_SCENE_IDS.CIRCE_COURTYARD) {
      initialRun = giveItem(initialRun, M1_ITEM_IDS.OLIVE_RING).run;
      initialRun = giveItem(initialRun, M1_ITEM_IDS.WINESKIN).run;
      const targetScene = this.content.scenes[targetSceneId];
      initialRun = {
        ...initialRun,
        sceneId: targetSceneId,
        camera: targetScene
          ? { ...targetScene.defaultCamera }
          : { ...DEFAULT_CAMERA },
        supplies: {
          health: Math.max(2, initialRun.supplies.health),
          morale: Math.max(2, initialRun.supplies.morale),
        },
        presentation: {
          ...initialRun.presentation,
          objectiveText: '踏入喀耳刻的大理石庭院，查明失踪船员的下落。',
          ambienceId: targetScene?.ambience ?? 'amb_circe_hearth',
        },
      };
      preferredStartKnot = 'ch2_courtyard_entry';
      fallbackChapterIntro =
        '海船停泊在艾艾亚岛温暖如春的浅湾。大理石回廊后传来织布机与蜜酒的香气。';
    } else if (targetSceneId === M2_SCENE_IDS.UNDERWORLD_PIT) {
      initialRun = giveItem(initialRun, M1_ITEM_IDS.OLIVE_RING).run;
      initialRun = giveItem(initialRun, M1_ITEM_IDS.WINESKIN).run;
      initialRun = giveItem(initialRun, M2_ITEM_IDS.MOLY_HERB).run;
      const targetScene = this.content.scenes[targetSceneId];
      initialRun = {
        ...initialRun,
        sceneId: targetSceneId,
        camera: targetScene
          ? { ...targetScene.defaultCamera }
          : { ...DEFAULT_CAMERA },
        supplies: {
          health: Math.max(2, initialRun.supplies.health),
          morale: Math.max(2, initialRun.supplies.morale),
        },
        presentation: {
          ...initialRun.presentation,
          objectiveText: '在冥河血坑献祭黑羊，向盲眼先知与亡魂寻回归乡航路。',
          ambienceId: targetScene?.ambience ?? 'amb_underworld_wind',
        },
      };
      preferredStartKnot = 'ch3_pit_entry';
      fallbackChapterIntro =
        '无风的铅灰海域尽头是焦黑冻土。祭血刚刚渗进浅坑，苍白冷雾里已响起无数低语。';
    } else if (targetSceneId === M3_SCENE_IDS.SIREN_MAST) {
      initialRun = giveItem(initialRun, M1_ITEM_IDS.OLIVE_RING).run;
      initialRun = giveItem(initialRun, M1_ITEM_IDS.WINESKIN).run;
      initialRun = giveItem(initialRun, M2_ITEM_IDS.MOLY_HERB).run;
      initialRun = giveItem(initialRun, M2_ITEM_IDS.GOLDEN_STAFF).run;
      initialRun = this.preInternalizeThoughts(initialRun, [
        M1_THOUGHT_IDS.OUTIS,
        M2_THOUGHT_IDS.HALF_SWEATER,
      ]);
      const targetScene = this.content.scenes[targetSceneId];
      initialRun = {
        ...initialRun,
        sceneId: targetSceneId,
        camera: targetScene
          ? { ...targetScene.defaultCamera }
          : { ...DEFAULT_CAMERA },
        supplies: {
          health: Math.max(2, initialRun.supplies.health),
          morale: Math.max(2, initialRun.supplies.morale),
        },
        storyFlags: {
          ...initialRun.storyFlags,
          shoutedName: false,
          stayedLong: false,
          letMotherGo: true,
          gotSuitorsIntel: true,
          sealedAttr: '',
          sealed_attr: '',
        },
        presentation: {
          ...initialRun.presentation,
          objectiveText: '缚身于主桅，穿过塞壬黑镜海与双海怪海峡。',
          ambienceId: targetScene?.ambience ?? 'amb_siren_sea',
        },
      };
      preferredStartKnot = 'ch4_siren_entry';
      fallbackChapterIntro =
        '海风在黑铜镜般的水面前戛然而止。船员们往耳中压紧蜂蜡，而粗麻绳正一圈圈勒紧你的双肩。';
    } else if (targetSceneId === M3_SCENE_IDS.ITHACA_GATE) {
      initialRun = giveItem(initialRun, M1_ITEM_IDS.OLIVE_RING).run;
      initialRun = giveItem(initialRun, M2_ITEM_IDS.HALF_SWEATER).run;
      initialRun = giveItem(initialRun, M3_ITEM_IDS.PHILON_CHART).run;
      initialRun = this.preInternalizeThoughts(initialRun, [
        M1_THOUGHT_IDS.OUTIS,
        M2_THOUGHT_IDS.HALF_SWEATER,
        M3_THOUGHT_IDS.MORTAL_BOUNDARY,
      ]);
      const targetScene = this.content.scenes[targetSceneId];
      initialRun = {
        ...initialRun,
        sceneId: targetSceneId,
        camera: targetScene
          ? { ...targetScene.defaultCamera }
          : { ...DEFAULT_CAMERA },
        supplies: {
          health: Math.max(2, initialRun.supplies.health),
          morale: Math.max(2, initialRun.supplies.morale),
        },
        storyFlags: {
          ...initialRun.storyFlags,
          shoutedName: false,
          stayedLong: false,
          letMotherGo: true,
          gotSuitorsIntel: true,
          toldCrewTruth: true,
          ch4_sirens_passed: true,
          ch4_strait_shattered: true,
          sealedAttr: '',
          sealed_attr: '',
        },
        presentation: {
          ...initialRun.presentation,
          protagonistForm: 'beggar',
          objectiveText: '以无名乞丐之身潜入伊塔卡宫门，在求婚者环伺下重见佩涅罗珀。',
          ambienceId: targetScene?.ambience ?? 'amb_ithaca_courtyard',
        },
      };
      preferredStartKnot = 'ch5_gate_entry';
      fallbackChapterIntro =
        '二十年后的伊塔卡石阶晒着正午暖阳。你披着发酸的旧毡站在宫门外，粪堆旁的老猎犬缓缓竖起耳尖。';
    }

    if (this.bridge.isLoaded()) {
      this.bridge.reset();
      for (const [flagKey, flagVal] of Object.entries(initialRun.storyFlags)) {
        this.bridge.setVariableSafe(flagKey, flagVal);
      }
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
      if (targetSceneId !== M1_SCENE_IDS.TROJAN_HORSE) {
        const knotToEnter =
          preferredStartKnot && this.bridge.hasKnot(preferredStartKnot)
            ? preferredStartKnot
            : entryScene?.entryKnot && this.bridge.hasKnot(entryScene.entryKnot)
              ? entryScene.entryKnot
              : undefined;

        this.bus.emit('audio:ambience', {
          ambienceId: initialRun.presentation.ambienceId,
        });
        this.bus.emit('camera:focus', {
          sceneId: initialRun.sceneId,
          hotspotId: null,
          camera: initialRun.camera,
        });

        if (knotToEnter) {
          this.bridge.choosePath(knotToEnter, true);
          nextState = this.stepStory(nextState);
        } else if (fallbackChapterIntro) {
          nextState = {
            ...nextState,
            run: this.appendDialogueEntries(nextState.run, [
              {
                id: this.nextEntryId('dlg'),
                speakerKind: 'narrator',
                speakerId: 'narrator',
                speakerName: '旁白',
                text: fallbackChapterIntro,
                timestamp: this.now(),
                isRead: false,
              },
            ]),
          };
        }
      } else {
        if (
          !this.bridge.canContinue() &&
          entryScene?.entryKnot &&
          this.bridge.hasKnot(entryScene.entryKnot)
        ) {
          this.bridge.choosePath(entryScene.entryKnot, true);
        }
        nextState = this.stepStory(nextState);
      }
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
