/**
 * 《奥德赛：无名之舟》v4.0 全局冻结领域类型契约（T1.0 Base Contract）
 *
 * 所有并行轨道（Track B 内核 / Track C 极乐 UI / Track D 剧本与内容）共享本文件只读类型定义。
 * 严格对齐 docs/design/odyssey-gdd-v4.md 与 docs/architecture/tech-architecture-v4.md。
 */

// ============================================================================
// 1. 核心 CRPG 基础枚举与检定类型（tech-architecture-v4.md §4.1）
// ============================================================================

export type AttributeId = 'ares' | 'metis' | 'soma' | 'nostos';

export type SkillId =
  | 'authority'   // 权威 (ares)
  | 'halflife'    // 血勇 (ares)
  | 'rhetoric'    // 诡辩 (metis)
  | 'logic'       // 洞察 (metis)
  | 'electrochem' // 食髓 (soma)
  | 'endurance'   // 忍耐 (soma -> Health 上限)
  | 'inland'      // 内陆海 (nostos)
  | 'empathy';    // 共情 (nostos -> Morale 上限)

export type CheckKind = 'white' | 'red';

export type DifficultyTier =
  | 'trivial'
  | 'easy'
  | 'medium'
  | 'challenging'
  | 'formidable'
  | 'legendary';

export type EquipSlot = 'hand' | 'worn' | 'cloak' | 'keepsake';

export type DieFace = 1 | 2 | 3 | 4 | 5 | 6;

export type CheckModifierSource = 'clue' | 'item' | 'thought' | 'status' | 'story';

export interface CheckModifier {
  id: string;
  /** 面向玩家的修正说明，如 "调查过封洞巨石" / "装备：踩扁的青铜盾" */
  label: string;
  /** 修正值，如 +2 / -1 */
  delta: number;
  source: CheckModifierSource;
}

export type DiceRollOutcome =
  | 'crit_success'
  | 'success'
  | 'fail'
  | 'crit_fail'
  | 'shattered'; // 第 4 章海峡伪装传奇白骰碎骰演出

export interface DiceRollResult {
  checkId: string;
  kind: CheckKind;
  skill: SkillId;
  die1: DieFace;
  die2: DieFace;
  skillLevel: number;
  modifiers: CheckModifier[];
  total: number;
  dc: number;
  outcome: DiceRollOutcome;
}

export type ThoughtStatus =
  | 'discovered'
  | 'researching'
  | 'internalized'
  | 'forgotten';

export interface ThoughtProgress {
  thoughtId: string;
  status: ThoughtStatus;
  stepsDone: number;
  /** 完成内在化所需的对话步数（默认 4 轮） */
  stepsRequired: number;
}

// ============================================================================
// 2. 静态内容配置接口（Track D src/content/*.json <-> Track B Zod Schema）
// ============================================================================

export interface Point2D {
  x: number;
  y: number;
}

export interface CameraFocus {
  /** 归一化水平焦点坐标（0..1） */
  x: number;
  /** 归一化垂直焦点坐标（0..1） */
  y: number;
  /** 推镜缩放倍率（1.0 为全景，聚焦一般为 1.25~1.35） */
  zoom: number;
}

export type HotspotKind = 'inspect' | 'talk' | 'travel';

export type ParticlePreset =
  | 'embers_smoke'
  | 'torch_sparks'
  | 'sea_spray'
  | 'cold_mist'
  | 'dust_motes'
  | 'none';

export interface HotspotDef {
  id: string;
  kind: HotspotKind;
  label: string;
  subtitle?: string;
  /** 1920x1080 标准化 SVG 坐标系多边形点集，如 "1520,180 1860,220 1890,820 1480,790" */
  polygon: string;
  /** 1920x1080 坐标系中浮动标签锚点 */
  labelAnchor: Point2D;
  focusCamera: CameraFocus;
  /** 点击后进入的 Ink Knot 名称 */
  inkKnot: string;
  /** 可选显示条件变量名；null 或缺省表示常驻可见 */
  conditionVar?: string | null;
  /** 可选关联的主动检定 ID 列表，用于场景热点白骰解锁提示 */
  associatedCheckIds?: string[];
}

export interface SceneDef {
  id: string;
  chapter: number;
  chapterLabel?: string;
  title: string;
  subtitle?: string;
  /** 相对 public/ 的场景油画路径，如 images/scenes/scene_01_cyclops_cave.webp */
  image: string;
  /** 循环环境音 ID，如 amb_cave_fire */
  ambience: string;
  particlePreset: ParticlePreset;
  defaultCamera: CameraFocus;
  /** 首次切入本场景时可自动触发的开场 Ink Knot */
  entryKnot?: string;
  hotspots: HotspotDef[];
}

export interface AttributeDef {
  id: AttributeId;
  name: string;
  englishName: string;
  color: string;
  description: string;
  skills: readonly [SkillId, SkillId];
}

export type VitalKind = 'health' | 'morale';

export interface SkillDef {
  id: SkillId;
  attribute: AttributeId;
  name: string;
  englishName: string;
  color: string;
  /** 相对 public/ 的抽象人格油画肖像路径，如 images/skills/skill_authority.webp */
  portrait: string;
  tagline: string;
  description: string;
  /** 若该技能决定生存槽上限：endurance -> health，empathy -> morale */
  governsVital?: VitalKind;
}

export interface ArchetypeDef {
  id: string;
  name: string;
  englishName?: string;
  tagline: string;
  description: string;
  attributes: Record<AttributeId, number>;
  /** 可选：在属性继承值之上追加的初始技能微调 */
  skillBonuses?: Partial<Record<SkillId, number>>;
  /** 开局自带器物 ID 列表 */
  startingItems?: string[];
  /** 开局自带应急补给数量 */
  startingSupplies?: SuppliesState;
  signatureSkill: SkillId;
}

export interface ItemDef {
  id: string;
  name: string;
  englishName?: string;
  slot: EquipSlot;
  /** 相对 public/ 的透明底器物油画图标路径，如 images/items/item_flat_shield.png */
  icon: string;
  description: string;
  flavorText?: string;
  skillModifiers: Partial<Record<SkillId, number>>;
  /** 装备时附加的叙事/检定标签 */
  grantsTag?: string;
}

export interface ThoughtDef {
  id: string;
  name: string;
  englishName?: string;
  /** 内在化前显示的问题与思索线索 */
  problemText: string;
  /** 内在化完成后解锁的结语与洞察 */
  solutionText: string;
  /** 完成内在化所需的对话推进步数（默认 4） */
  stepsRequired: number;
  /** 研究期间（阵痛期）技能修正 */
  researchModifiers: Partial<Record<SkillId, number>>;
  /** 内在化定型后的永久技能修正 */
  internalizedModifiers: Partial<Record<SkillId, number>>;
  /** 面向 UI 展示的特殊效果摘要 */
  effectSummary?: string;
  chapter?: number;
}

export interface CheckDynamicModifierRule {
  id: string;
  label: string;
  delta: number;
  source: CheckModifierSource;
  /** 当 RunState.clues 包含该线索 ID 时生效 */
  requiresClue?: string;
  /** 当该器物 ID 处于装备态时生效 */
  requiresEquippedItem?: string;
  /** 当该器物 ID 存在于背包时生效 */
  requiresInventoryItem?: string;
  /** 当该思维 ID 已完成内在化时生效 */
  requiresThoughtInternalized?: string;
  /** 当该思维 ID 正在研究中时生效 */
  requiresThoughtResearching?: string;
  /** 当 RunState.storyFlags[requiresFlag] 为真时生效 */
  requiresFlag?: string;
}

export interface ActiveCheckDef {
  id: string;
  kind: CheckKind;
  skill: SkillId;
  /** 可选次要技能（如共情/忍耐双系检定时参考较高者或协同说明） */
  secondarySkill?: SkillId;
  tier: DifficultyTier;
  dc: number;
  title: string;
  /** 线索 / 器物 / 思维 / 剧情动态修正规则列表 */
  modifiers: CheckDynamicModifierRule[];
  /** 若为 true（第 4 章海峡不可能检定），掷骰后必然半空碎骰返回 shattered */
  shatterOnRoll?: boolean;
  /** 第 5 章思维合鸣拉弓：每拥有 1 枚已内在化念头自动提供该数值的正向/动态修正 */
  bonusPerInternalizedThought?: number;
  xpOnSuccess?: number;
  xpOnFail?: number;
}

// ============================================================================
// 3. Track C UI 视图模型类型（72/28 舞台 / 深色胶卷栏 / HUD / 抽屉）
// ============================================================================

export type HotspotStatus = 'unvisited' | 'white_check_open' | 'visited';

export type DialogueSpeakerKind =
  | 'narrator'
  | 'odysseus'
  | 'npc'
  | 'skill'
  | 'system';

export interface PassiveInterjectionMeta {
  skill: SkillId;
  attribute: AttributeId;
  tier: DifficultyTier;
  dc: number;
  score: number;
  passed: boolean;
  /** 高技能反面冲动插嘴标记（如血勇/食髓怂恿犯错） */
  isInverse?: boolean;
}

export interface DialogueEntryData {
  id: string;
  /** 对应 Ink Tag #id:<lineId>，用于已读记录 */
  lineId?: string;
  speakerKind: DialogueSpeakerKind;
  /** 发言者逻辑 ID：narrator | odysseus | <skillId> | <npcId> */
  speakerId: string;
  speakerName: string;
  accentColor?: string;
  /** 相对 public/ 的肖像路径 */
  portrait?: string;
  text: string;
  passive?: PassiveInterjectionMeta;
  diceResult?: DiceRollResult;
  timestamp: number;
  /** 是否已被后续回合压暗为历史已读段落 */
  isRead?: boolean;
}

export interface ChoiceCheckPreview {
  checkId: string;
  kind: CheckKind;
  skill: SkillId;
  skillName: string;
  attribute: AttributeId;
  tier: DifficultyTier;
  dc: number;
  effectiveSkillLevel: number;
  modifiers: CheckModifier[];
  /** 2d6 精确胜率百分比（3..97） */
  chancePercent: number;
  /** 白色检定失败后当前是否处于锁定状态 */
  isLocked: boolean;
  /** 曾失败锁定、现因升级或新线索重新解锁的白骰标记 */
  isUnlockedRetry: boolean;
  lockReason?: string;
}

export interface ChoiceOptionView {
  index: number;
  text: string;
  check?: ChoiceCheckPreview;
  disabled?: boolean;
  disabledReason?: string;
  wasChosen?: boolean;
}

export interface VitalDangerState {
  kind: VitalKind;
  startedAt: number;
  durationMs: number;
  canRescue: boolean;
  availableSupplies: number;
}

export type DrawerTab = 'character' | 'inventory' | 'thoughts' | 'save' | null;

export type ScreenMode =
  | 'title'
  | 'playing'
  | 'collapse_detour'
  | 'm1_summary'
  | 'm2_summary'
  | 'ending';

// ============================================================================
// 4. Track B 三层状态与容灾存档类型（tech-architecture-v4.md §5）
// ============================================================================

export interface LockedWhiteCheck {
  checkId: string;
  skill: SkillId;
  lockedAtSkillLevel: number;
  lockedModifierSum: number;
  lockedModifierHash: string;
  attempts: number;
}

export interface SuppliesState {
  /** 体格应急补给（橄榄油膏 / 麦饼） */
  health: number;
  /** 定神应急补给（黑根白花草 / 橄榄叶香） */
  morale: number;
}

export type ProtagonistForm = 'war' | 'beggar';

export interface PresentationState {
  /** 左上角任务志当前文案 */
  objectiveText: string;
  /** 第 2 章喀耳刻温水留宿阶段（0..5，驱动琥珀滤镜加深） */
  circeStayStage: number;
  /** 第 2 章静默篡改后的任务志覆写文本 */
  corruptedObjectiveText?: string | null;
  /** 第 3 章亡母冷雾岸：扑空拥抱次数（0..4；4 表示彻底碎裂成冷灰） */
  motherEmbraceCount?: number;
  /** 第 4 章塞壬桅杆立誓封口属性（该属性下 2 项技能临时 -2） */
  sealedAttribute?: AttributeId | null;
  /** 第 4 章九日漂流 HUD 碎裂阶段（0..4） */
  hudShatterLevel: number;
  /** 第 5 章主角外貌形态（war 破城战士 / beggar 伊塔卡老乞丐） */
  protagonistForm?: ProtagonistForm;
  /** collapse_detour 模式下的中途岔路/崩溃 ID */
  activeDetourId?: string | null;
  /** ending 模式下的正式结局 ID */
  activeEndingId?: string | null;
  /** 当前环境音轨 ID */
  ambienceId: string;
  /** 场景切换时的油画暗场标题卡 */
  transitionBanner?: {
    chapterLabel: string;
    sceneTitle: string;
  } | null;
}

export interface RunState {
  schemaVersion: 4;
  archetypeId: string;
  inkStateJson: string;
  sceneId: string;
  camera: CameraFocus;
  activeHotspotId: string | null;
  attributes: Record<AttributeId, number>;
  /** 技能基础等级（不含装备与思维修正） */
  skillRanks: Record<SkillId, number>;
  skillPoints: number;
  xp: number;
  health: number;
  morale: number;
  supplies: SuppliesState;
  equipped: Partial<Record<EquipSlot, string>>;
  inventory: string[];
  thoughts: Record<string, ThoughtProgress>;
  /** 思维阁当前占据槽位的念头 ID 列表（最多 4 槽） */
  thoughtSlots: string[];
  clues: string[];
  visitedHotspots: string[];
  lockedWhiteChecks: Record<string, LockedWhiteCheck>;
  /** 右侧胶卷栏对话历史（上限 MAX_DIALOGUE_LOG = 60） */
  dialogueLog: DialogueEntryData[];
  /** 当前可供点击的对话选项 */
  currentChoices: ChoiceOptionView[];
  /** Ink 叙事流是否还有待步进文本 */
  canContinue: boolean;
  /** 与 Ink 同步的关键叙事旗标（如 shoutedName） */
  storyFlags: Record<string, boolean | number | string>;
  /** 最近一次写入的检查点 ID */
  lastCheckpointId: string | null;
  /** 当前周目累计游玩时长（秒） */
  playTimeSec: number;
  presentation: PresentationState;
}

export interface GameSettings {
  masterVolume: number;
  musicVolume: number;
  ambienceVolume: number;
  sfxVolume: number;
  fontScale: 'sm' | 'md' | 'lg';
  calmMode: boolean;
  typewriterSpeed: 'instant' | 'fast' | 'normal';
}

export interface MetaState {
  schemaVersion: 4;
  seenLineIds: string[];
  settings: GameSettings;
  unlockedEndings: string[];
  completedM1: boolean;
  completedM2?: boolean;
}

export interface EphemeralState {
  screenMode: ScreenMode;
  activeDrawer: DrawerTab;
  tabHighlight: boolean;
  hoveredHotspotId: string | null;
  activeDiceRoll: DiceRollResult | null;
  isRollingDice: boolean;
  vitalDanger: VitalDangerState | null;
  isSceneTransitioning: boolean;
  toastMessage: string | null;
  systemNotice: string | null;
}

export type SaveSlotId = 'autosave' | 'slot1' | 'slot2' | 'slot3';

export interface SaveSlotMeta {
  slotId: SaveSlotId;
  exists: boolean;
  schemaVersion?: number;
  savedAt?: number;
  sceneId?: string;
  sceneTitle?: string;
  chapter?: number;
  archetypeId?: string;
  playTimeSec?: number;
  isCorrupted?: boolean;
  recoveredFromBackup?: boolean;
}

// ============================================================================
// 5. 类型化单向事件总线契约（src/kernel/eventBus.ts）
// ============================================================================

export type ShakeIntensity = 'light' | 'medium' | 'heavy';

export interface GameEventMap {
  'dice:rolled': {
    result: DiceRollResult;
    checkTitle: string;
  };
  'camera:focus': {
    sceneId: string;
    hotspotId: string | null;
    camera: CameraFocus;
  };
  'audio:sfx': {
    sfxId: string;
    volume?: number;
  };
  'audio:ambience': {
    ambienceId: string;
    fadeMs?: number;
  };
  'feel:shake': {
    intensity: ShakeIntensity;
    reason?: string;
  };
  'vital:danger': {
    danger: VitalDangerState;
  };
  'thought:unlocked': {
    thoughtId: string;
    name: string;
  };
  'thought:internalized': {
    thoughtId: string;
    name: string;
  };
}
