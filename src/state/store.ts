/**
 * 占位实现（T1.0 契约基线冻结版）
 *
 * 注意：本文件为最小可编译 Zustand 占位 Store，旨在让 Track C UI Worker 在未合入 Track B 前
 * 即可直接导入 `useGameStore` 并通过 `tsc --noEmit` 独立开发。
 * 后续由 Track B（T1.B4）替换为完整 CRPG 运行时与容灾存档实现，替换时必须严格保持
 * `useGameStore` 的导出名称与 `GameStore` 类型签名不变。
 */

import { create } from 'zustand';
import {
  DEFAULT_CAMERA,
  DEFAULT_SETTINGS,
  M1_ARCHETYPE_IDS,
  M1_SCENE_IDS,
  SAVE_SLOT_IDS,
  SCHEMA_VERSION,
} from '../config/constants';
import type {
  AttributeId,
  EphemeralState,
  MetaState,
  RunState,
  SaveSlotMeta,
  SkillId,
} from '../kernel/types';
import type { GameStore } from './storeContract';

export function createInitialRunState(
  archetypeId: string = M1_ARCHETYPE_IDS.CUNNING_CAPTAIN,
): RunState {
  const attributes: Record<AttributeId, number> = {
    ares: 3,
    metis: 3,
    soma: 3,
    nostos: 3,
  };
  const skillRanks: Record<SkillId, number> = {
    authority: attributes.ares,
    halflife: attributes.ares,
    rhetoric: attributes.metis,
    logic: attributes.metis,
    electrochem: attributes.soma,
    endurance: attributes.soma,
    inland: attributes.nostos,
    empathy: attributes.nostos,
  };

  return {
    schemaVersion: SCHEMA_VERSION,
    archetypeId,
    inkStateJson: '',
    sceneId: M1_SCENE_IDS.TROJAN_HORSE,
    camera: { ...DEFAULT_CAMERA },
    activeHotspotId: null,
    attributes,
    skillRanks,
    skillPoints: 0,
    xp: 0,
    health: skillRanks.endurance,
    morale: skillRanks.empathy,
    supplies: {
      health: 1,
      morale: 1,
    },
    equipped: {},
    inventory: [],
    thoughts: {},
    thoughtSlots: [],
    clues: [],
    visitedHotspots: [],
    lockedWhiteChecks: {},
    dialogueLog: [],
    currentChoices: [],
    canContinue: false,
    storyFlags: {},
    lastCheckpointId: null,
    playTimeSec: 0,
    presentation: {
      objectiveText: '等待舱门开启的信号，带这群人活着离开特洛伊。',
      circeStayStage: 0,
      corruptedObjectiveText: null,
      hudShatterLevel: 0,
      activeDetourId: null,
      activeEndingId: null,
      ambienceId: 'amb_horse_creak',
      transitionBanner: null,
    },
  };
}

export function createInitialMetaState(): MetaState {
  return {
    schemaVersion: SCHEMA_VERSION,
    seenLineIds: [],
    settings: { ...DEFAULT_SETTINGS },
    unlockedEndings: [],
    completedM1: false,
  };
}

export function createInitialEphemeralState(): EphemeralState {
  return {
    screenMode: 'title',
    activeDrawer: null,
    tabHighlight: false,
    hoveredHotspotId: null,
    activeDiceRoll: null,
    isRollingDice: false,
    vitalDanger: null,
    isSceneTransitioning: false,
    toastMessage: null,
    systemNotice: null,
  };
}

export const useGameStore = create<GameStore>((set) => ({
  run: createInitialRunState(),
  meta: createInitialMetaState(),
  ephemeral: createInitialEphemeralState(),

  startNewGame: (archetypeId, customAttributes) => {
    const nextRun = createInitialRunState(archetypeId);
    if (customAttributes) {
      nextRun.attributes = { ...nextRun.attributes, ...customAttributes };
      nextRun.skillRanks = {
        authority: nextRun.attributes.ares,
        halflife: nextRun.attributes.ares,
        rhetoric: nextRun.attributes.metis,
        logic: nextRun.attributes.metis,
        electrochem: nextRun.attributes.soma,
        endurance: nextRun.attributes.soma,
        inland: nextRun.attributes.nostos,
        empathy: nextRun.attributes.nostos,
      };
      nextRun.health = nextRun.skillRanks.endurance;
      nextRun.morale = nextRun.skillRanks.empathy;
    }
    set((state) => ({
      run: nextRun,
      ephemeral: {
        ...state.ephemeral,
        screenMode: 'playing',
        activeDrawer: null,
      },
    }));
  },

  continueStory: () => {},

  selectChoice: (_choiceIndex) => {},

  interactHotspot: (hotspotId) => {
    set((state) => ({
      run: {
        ...state.run,
        activeHotspotId: hotspotId,
      },
    }));
  },

  exitHotspotFocus: () => {
    set((state) => ({
      run: {
        ...state.run,
        activeHotspotId: null,
        camera: { ...DEFAULT_CAMERA },
      },
    }));
  },

  setTabHighlight: (active) => {
    set((state) => ({
      ephemeral: {
        ...state.ephemeral,
        tabHighlight: active,
      },
    }));
  },

  setHoveredHotspot: (hotspotId) => {
    set((state) => ({
      ephemeral: {
        ...state.ephemeral,
        hoveredHotspotId: hotspotId,
      },
    }));
  },

  setActiveDrawer: (drawer) => {
    set((state) => ({
      ephemeral: {
        ...state.ephemeral,
        activeDrawer: state.ephemeral.activeDrawer === drawer ? null : drawer,
      },
    }));
  },

  upgradeSkill: (_skillId) => false,

  equipItem: (_itemId) => false,

  unequipSlot: (_slot) => false,

  startThoughtResearch: (_thoughtId) => false,

  forgetThought: (_thoughtId) => false,

  useEmergencySupply: (_kind) => false,

  resolveVitalCollapse: (_kind) => {
    set((state) => ({
      ephemeral: {
        ...state.ephemeral,
        screenMode: 'collapse_detour',
        vitalDanger: null,
      },
    }));
  },

  rollbackFromDetour: () => {
    set((state) => ({
      ephemeral: {
        ...state.ephemeral,
        screenMode: 'playing',
      },
    }));
  },

  saveGame: (_slotId) => false,

  loadGame: (_slotId) => false,

  deleteSave: (_slotId) => false,

  listSaves: (): SaveSlotMeta[] =>
    SAVE_SLOT_IDS.map((slotId) => ({
      slotId,
      exists: false,
    })),

  updateSettings: (patch) => {
    set((state) => ({
      meta: {
        ...state.meta,
        settings: {
          ...state.meta.settings,
          ...patch,
        },
      },
    }));
  },

  returnToTitle: () => {
    set((state) => ({
      ephemeral: {
        ...state.ephemeral,
        screenMode: 'title',
        activeDrawer: null,
        tabHighlight: false,
        vitalDanger: null,
      },
    }));
  },

  dismissDiceOverlay: () => {
    set((state) => ({
      ephemeral: {
        ...state.ephemeral,
        activeDiceRoll: null,
        isRollingDice: false,
      },
    }));
  },

  clearSystemNotice: () => {
    set((state) => ({
      ephemeral: {
        ...state.ephemeral,
        systemNotice: null,
      },
    }));
  },
}));
