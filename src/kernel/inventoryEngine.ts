import { clampVitalsToMax } from './characterEngine';
import type { ContentBundle } from './contentRegistry';
import type { EquipSlot, RunState, VitalKind } from './types';

export function hasInventoryItem(run: RunState, itemId: string): boolean {
  return run.inventory.includes(itemId);
}

export function hasEquippedItem(run: RunState, itemId: string): boolean {
  return Object.values(run.equipped).includes(itemId);
}

/**
 * 幂等将器物加入背包。
 */
export function giveItem(
  run: RunState,
  itemId: string,
): { run: RunState; added: boolean } {
  if (!itemId || run.inventory.includes(itemId)) {
    return { run, added: false };
  }
  return {
    run: {
      ...run,
      inventory: [...run.inventory, itemId],
    },
    added: true,
  };
}

/**
 * 将背包中的器物穿戴至其所属槽位（覆盖同槽位原器物，不丢失原器物）。
 */
export function equipItem(
  run: RunState,
  itemId: string,
  content: ContentBundle,
): { run: RunState; equipped: boolean } {
  const item = content.items[itemId];
  if (!item || !run.inventory.includes(itemId)) {
    return { run, equipped: false };
  }
  if (run.equipped[item.slot] === itemId) {
    return { run, equipped: false };
  }

  const nextRun = clampVitalsToMax(
    {
      ...run,
      equipped: {
        ...run.equipped,
        [item.slot]: itemId,
      },
    },
    content,
  );

  return { run: nextRun, equipped: true };
}

/**
 * 给予器物并立即穿戴（对应 Ink Tag `#item:equip:<itemId>`）。
 */
export function giveAndEquipItem(
  run: RunState,
  itemId: string,
  content: ContentBundle,
): { run: RunState; equipped: boolean } {
  const afterGive = giveItem(run, itemId).run;
  return equipItem(afterGive, itemId, content);
}

/**
 * 卸下指定槽位的器物（器物仍保留在背包中）。
 */
export function unequipSlot(
  run: RunState,
  slot: EquipSlot,
  content: ContentBundle,
): { run: RunState; unequipped: boolean } {
  if (!run.equipped[slot]) {
    return { run, unequipped: false };
  }

  const nextEquipped = { ...run.equipped };
  delete nextEquipped[slot];

  const nextRun = clampVitalsToMax(
    {
      ...run,
      equipped: nextEquipped,
    },
    content,
  );

  return { run: nextRun, unequipped: true };
}

/**
 * 增减应急补给数量（体格：橄榄油膏/麦饼；定神：黑根白花草/橄榄叶香）。
 */
export function giveSupply(
  run: RunState,
  kind: VitalKind,
  amount: number,
): RunState {
  if (!Number.isFinite(amount) || amount === 0) {
    return run;
  }
  const nextCount = Math.max(0, run.supplies[kind] + Math.trunc(amount));
  if (nextCount === run.supplies[kind]) {
    return run;
  }
  return {
    ...run,
    supplies: {
      ...run.supplies,
      [kind]: nextCount,
    },
  };
}
