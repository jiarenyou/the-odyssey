import { create, type StoreApi, type UseBoundStore } from 'zustand';
import {
  DEFAULT_SETTINGS,
  M1_ARCHETYPE_IDS,
  SCHEMA_VERSION,
} from '../config/constants';
import { createRunStateFromArchetype } from '../kernel/characterEngine';
import { getContentBundle } from '../kernel/contentRegistry';
import {
  GameController,
  type GameControllerOptions,
} from '../kernel/gameController';
import type {
  EphemeralState,
  MetaState,
  RunState,
} from '../kernel/types';
import type { GameStore } from './storeContract';

export function createInitialRunState(
  archetypeId: string = M1_ARCHETYPE_IDS.CUNNING_CAPTAIN,
): RunState {
  return createRunStateFromArchetype(archetypeId, getContentBundle());
}

export function createInitialMetaState(): MetaState {
  return {
    schemaVersion: SCHEMA_VERSION,
    seenLineIds: [],
    settings: { ...DEFAULT_SETTINGS },
    unlockedEndings: [],
    completedM1: false,
    completedM2: false,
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

/**
 * 创建完整三层 Zustand GameStore 实例（支持单测注入自定义 ContentBundle / RNG / Storage）。
 */
export function createGameStore(
  options?: GameControllerOptions,
): UseBoundStore<StoreApi<GameStore>> {
  const controller = new GameController(options);
  const hydratedMeta = controller.loadMeta();

  return create<GameStore>((set, get) => ({
    run: createRunStateFromArchetype(
      M1_ARCHETYPE_IDS.CUNNING_CAPTAIN,
      controller.getContent(),
    ),
    meta: hydratedMeta,
    ephemeral: createInitialEphemeralState(),

    startNewGame: (archetypeId, customAttributes, startSceneId) => {
      const current = get();
      const next = controller.startNewGame(
        {
          run: current.run,
          meta: current.meta,
          ephemeral: current.ephemeral,
        },
        archetypeId,
        customAttributes,
        startSceneId,
      );
      set(next);
    },

    continueStory: () => {
      const current = get();
      const next = controller.continueStory({
        run: current.run,
        meta: current.meta,
        ephemeral: current.ephemeral,
      });
      set(next);
    },

    selectChoice: (choiceIndex) => {
      const current = get();
      const next = controller.selectChoice(
        {
          run: current.run,
          meta: current.meta,
          ephemeral: current.ephemeral,
        },
        choiceIndex,
      );
      set(next);
    },

    interactHotspot: (hotspotId) => {
      const current = get();
      const next = controller.interactHotspot(
        {
          run: current.run,
          meta: current.meta,
          ephemeral: current.ephemeral,
        },
        hotspotId,
      );
      set(next);
    },

    exitHotspotFocus: () => {
      const current = get();
      const next = controller.exitHotspotFocus({
        run: current.run,
        meta: current.meta,
        ephemeral: current.ephemeral,
      });
      set(next);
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
          activeDrawer:
            drawer === null
              ? null
              : state.ephemeral.activeDrawer === drawer
                ? null
                : drawer,
        },
      }));
    },

    upgradeSkill: (skillId) => {
      const current = get();
      const res = controller.upgradeSkill(
        {
          run: current.run,
          meta: current.meta,
          ephemeral: current.ephemeral,
        },
        skillId,
      );
      if (res.upgraded) {
        set(res.state);
      }
      return res.upgraded;
    },

    equipItem: (itemId) => {
      const current = get();
      const res = controller.equipItem(
        {
          run: current.run,
          meta: current.meta,
          ephemeral: current.ephemeral,
        },
        itemId,
      );
      if (res.equipped) {
        set(res.state);
      }
      return res.equipped;
    },

    unequipSlot: (slot) => {
      const current = get();
      const res = controller.unequipSlot(
        {
          run: current.run,
          meta: current.meta,
          ephemeral: current.ephemeral,
        },
        slot,
      );
      if (res.unequipped) {
        set(res.state);
      }
      return res.unequipped;
    },

    startThoughtResearch: (thoughtId) => {
      const current = get();
      const res = controller.startThoughtResearch(
        {
          run: current.run,
          meta: current.meta,
          ephemeral: current.ephemeral,
        },
        thoughtId,
      );
      if (res.started) {
        set(res.state);
      }
      return res.started;
    },

    forgetThought: (thoughtId) => {
      const current = get();
      const res = controller.forgetThought(
        {
          run: current.run,
          meta: current.meta,
          ephemeral: current.ephemeral,
        },
        thoughtId,
      );
      if (res.forgotten) {
        set(res.state);
      }
      return res.forgotten;
    },

    useEmergencySupply: (kind) => {
      const current = get();
      const res = controller.useEmergencySupply(
        {
          run: current.run,
          meta: current.meta,
          ephemeral: current.ephemeral,
        },
        kind,
      );
      if (res.rescued) {
        set(res.state);
      }
      return res.rescued;
    },

    resolveVitalCollapse: (kind) => {
      const current = get();
      const next = controller.resolveVitalCollapse(
        {
          run: current.run,
          meta: current.meta,
          ephemeral: current.ephemeral,
        },
        kind,
      );
      set(next);
    },

    rollbackFromDetour: () => {
      const current = get();
      const next = controller.rollbackFromDetour({
        run: current.run,
        meta: current.meta,
        ephemeral: current.ephemeral,
      });
      set(next);
    },

    saveGame: (slotId) => {
      const current = get();
      const res = controller.saveGame(
        {
          run: current.run,
          meta: current.meta,
          ephemeral: current.ephemeral,
        },
        slotId,
      );
      set(res.state);
      return res.saved;
    },

    loadGame: (slotId) => {
      const current = get();
      const res = controller.loadGame(
        {
          run: current.run,
          meta: current.meta,
          ephemeral: current.ephemeral,
        },
        slotId,
      );
      set(res.state);
      return res.loaded;
    },

    deleteSave: (slotId) => controller.deleteSave(slotId),

    listSaves: () => controller.listSaves(),

    updateSettings: (patch) => {
      const current = get();
      const next = controller.updateSettings(
        {
          run: current.run,
          meta: current.meta,
          ephemeral: current.ephemeral,
        },
        patch,
      );
      set(next);
    },

    returnToTitle: () => {
      set((state) => ({
        ephemeral: {
          ...state.ephemeral,
          screenMode: 'title',
          activeDrawer: null,
          tabHighlight: false,
          hoveredHotspotId: null,
          activeDiceRoll: null,
          isRollingDice: false,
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
          toastMessage: null,
        },
      }));
    },
  }));
}

export const useGameStore: UseBoundStore<StoreApi<GameStore>> =
  createGameStore();
