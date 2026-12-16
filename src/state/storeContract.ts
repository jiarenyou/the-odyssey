import type {
  AttributeId,
  DrawerTab,
  EphemeralState,
  EquipSlot,
  GameSettings,
  MetaState,
  RunState,
  SaveSlotId,
  SaveSlotMeta,
  SkillId,
  VitalKind,
} from '../kernel/types';

/**
 * 《奥德赛：无名之舟》v4.0 Zustand Store 冻结契约（T1.0 Base Contract）
 *
 * Track B 实现本契约的全部业务逻辑；Track C 仅通过本契约与 useGameStore 消费状态和派发动作。
 */

export interface GameStoreState {
  /** 当前周目状态（随存档槽位持久化） */
  run: RunState;
  /** 跨周目持久状态（设置 / 已读行 / 结局解锁） */
  meta: MetaState;
  /** 永不入盘的瞬态 UI 与演出状态 */
  ephemeral: EphemeralState;
}

export interface GameStoreActions {
  /** 选择开局倾向预设（及可选自定义属性点、起始直达场景）开启新游戏 */
  startNewGame: (
    archetypeId: string,
    customAttributes?: Partial<Record<AttributeId, number>>,
    startSceneId?: string,
  ) => void;
  /** 步进当前 Ink 叙事流下一段文本 */
  continueStory: () => void;
  /** 点选对话分支；若绑定了 #check: 标签则先执行 2d6 掷骰并回写 Ink */
  selectChoice: (choiceIndex: number) => void;
  /** 点击 2.5D 舞台热点：推镜聚焦并进入对应 Ink Knot */
  interactHotspot: (hotspotId: string) => void;
  /** 退出当前热点交互并平滑拉回场景全景镜头 */
  exitHotspotFocus: () => void;
  /** 按住/松开或点击切换 Tab 全场热点高亮扫描 */
  setTabHighlight: (active: boolean) => void;
  /** 同步鼠标悬停热点 ID（供舞台与浮标联动） */
  setHoveredHotspot: (hotspotId: string | null) => void;
  /** 打开或关闭左下角角色 / 器物 / 思维阁 / 存档抽屉 */
  setActiveDrawer: (drawer: DrawerTab) => void;
  /** 消耗 1 技能点升级指定技能（同时触发相关锁定白骰重算解锁） */
  upgradeSkill: (skillId: SkillId) => boolean;
  /** 装备背包中的器物到对应槽位 */
  equipItem: (itemId: string) => boolean;
  /** 卸下指定槽位的器物 */
  unequipSlot: (slot: EquipSlot) => boolean;
  /** 将已发现的念头置入思维阁开始研究 */
  startThoughtResearch: (thoughtId: string) => boolean;
  /** 从思维阁遗忘/移出指定念头以腾出槽位 */
  forgetThought: (thoughtId: string) => boolean;
  /** 3.5 秒濒危闪烁窗口内点击应急补给抢救体格或定神 */
  useEmergencySupply: (kind: VitalKind) => boolean;
  /** 濒危 3.5 秒超时未抢救，进入崩溃岔路卡 */
  resolveVitalCollapse: (kind: VitalKind) => void;
  /** 从濒危崩溃卡或中途岔路卡回溯至本幕最近检查点 */
  rollbackFromDetour: () => void;
  /** 保存当前 RunState 到指定槽位（含 .bak 双键容灾） */
  saveGame: (slotId: SaveSlotId) => boolean;
  /** 从指定槽位读档并还原 Ink 与胶卷栏状态 */
  loadGame: (slotId: SaveSlotId) => boolean;
  /** 删除指定存档槽位及其 .bak 备份 */
  deleteSave: (slotId: SaveSlotId) => boolean;
  /** 列出全部 4 个槽位（1 自动 + 3 手动）的元数据 */
  listSaves: () => SaveSlotMeta[];
  /** 更新并持久化全局设置（音量 / 字号 / Calm Mode 等） */
  updateSettings: (patch: Partial<GameSettings>) => void;
  /** 返回标题开局屏 */
  returnToTitle: () => void;
  /** 关闭当前掷骰结果横幅/浮层 */
  dismissDiceOverlay: () => void;
  /** 清除系统通知提示 */
  clearSystemNotice: () => void;
}

export type GameStore = GameStoreState & GameStoreActions;
