import type {
  AttributeDef,
  AttributeId,
  CameraFocus,
  DifficultyTier,
  EquipSlot,
  GameSettings,
  SaveSlotId,
  SkillDef,
  SkillId,
} from '../kernel/types';

// ============================================================================
// 存档与持久化常量
// ============================================================================

export const SCHEMA_VERSION = 4 as const;
export const SAVE_KEY_PREFIX = 'odyssey_v4_slot_' as const;
export const META_STORAGE_KEY = 'odyssey_v4_meta' as const;
export const SAVE_SLOT_IDS = [
  'autosave',
  'slot1',
  'slot2',
  'slot3',
] as const satisfies readonly SaveSlotId[];

// ============================================================================
// CRPG 数值与舞台常量
// ============================================================================

export const XP_PER_SKILL_POINT = 100;
export const MAX_SKILL_RANK = 6;
export const MAX_EQUIP_SLOTS = 4;
export const MAX_THOUGHT_SLOTS = 4;
export const DEFAULT_THOUGHT_STEPS = 4;
export const VITAL_DANGER_DURATION_MS = 3500;
export const MAX_DIALOGUE_LOG = 60;
export const STAGE_DESIGN_WIDTH = 1920;
export const STAGE_DESIGN_HEIGHT = 1080;

export const DEFAULT_CAMERA: Readonly<CameraFocus> = {
  x: 0.5,
  y: 0.5,
  zoom: 1.0,
};

export const DEFAULT_SETTINGS: Readonly<GameSettings> = {
  masterVolume: 0.85,
  musicVolume: 0.75,
  ambienceVolume: 0.8,
  sfxVolume: 0.85,
  fontScale: 'md',
  calmMode: false,
  typewriterSpeed: 'fast',
};

export const EQUIP_SLOT_IDS = [
  'hand',
  'worn',
  'cloak',
  'keepsake',
] as const satisfies readonly EquipSlot[];

export const EQUIP_SLOT_LABELS: Readonly<Record<EquipSlot, string>> = {
  hand: '持握',
  worn: '佩戴',
  cloak: '披挂',
  keepsake: '随身',
};

// ============================================================================
// 四大属性与 8 大内心技能声部元数据（GDD v4.0 §3.1）
// ============================================================================

export const ATTRIBUTE_IDS = [
  'ares',
  'metis',
  'soma',
  'nostos',
] as const satisfies readonly AttributeId[];

export const SKILL_IDS = [
  'authority',
  'halflife',
  'rhetoric',
  'logic',
  'electrochem',
  'endurance',
  'inland',
  'empathy',
] as const satisfies readonly SkillId[];

export const ATTRIBUTES: Readonly<Record<AttributeId, AttributeDef>> = {
  ares: {
    id: 'ares',
    name: '战神',
    englishName: 'ARES',
    color: '#C84B31',
    description: '特洛伊十年血火留下的王者尊严与野兽应激，威压与冲动的源泉。',
    skills: ['authority', 'halflife'],
  },
  metis: {
    id: 'metis',
    name: '谋士',
    englishName: 'METIS',
    color: '#2E7D87',
    description: '设局、巧舌、海图推演与冷静拆解盲区的智识锋刃。',
    skills: ['rhetoric', 'logic'],
  },
  soma: {
    id: 'soma',
    name: '凡躯',
    englishName: 'SOMA',
    color: '#D8963A',
    description: '诚实呼喊饥渴、酒香、痛觉与硬骨头的血肉之躯。',
    skills: ['electrochem', 'endurance'],
  },
  nostos: {
    id: 'nostos',
    name: '归人',
    englishName: 'NOSTOS',
    color: '#7C6BA6',
    description: '跨越海雾与生死的思念、梦兆与守住凡人温度的归乡之心。',
    skills: ['inland', 'empathy'],
  },
};

export const SKILLS: Readonly<Record<SkillId, SkillDef>> = {
  authority: {
    id: 'authority',
    attribute: 'ares',
    name: '权威',
    englishName: 'Authority',
    color: '#C84B31',
    portrait: 'images/skills/skill_authority.webp',
    tagline: '傲慢、命令、王者尊严；容不得羞辱，逼你挺直腰杆。',
    description: '主宰威压检定与王者台词；能震慑众军，也能招来神罚。',
  },
  halflife: {
    id: 'halflife',
    attribute: 'ares',
    name: '血勇',
    englishName: 'Half-Light',
    color: '#C84B31',
    portrait: 'images/skills/skill_halflife.webp',
    tagline: '战后应激与野兽直觉；嗅出杀机、肾上腺素飙升。',
    description: '主宰危机预警与冲动红骰；让你先拔剑一步，也可能彻底夺舍你的理智。',
  },
  rhetoric: {
    id: 'rhetoric',
    attribute: 'metis',
    name: '诡辩',
    englishName: 'Rhetoric',
    color: '#2E7D87',
    portrait: 'images/skills/skill_rhetoric.webp',
    tagline: '巧舌、设局、文字陷阱（“无名 Outis”）、拆穿话术漏洞。',
    description: '主宰骗局、说服与破话术；把名字本身变成机关。',
  },
  logic: {
    id: 'logic',
    attribute: 'metis',
    name: '洞察',
    englishName: 'Logic',
    color: '#2E7D87',
    portrait: 'images/skills/skill_logic.webp',
    tagline: '冷静观察、海图推演、算计得失与现场盲区。',
    description: '主宰现场推理与调查修正；看破机关，也可能滑向冷酷算计。',
  },
  electrochem: {
    id: 'electrochem',
    attribute: 'soma',
    name: '食髓',
    englishName: 'Electrochemistry',
    color: '#D8963A',
    portrait: 'images/skills/skill_electrochem.webp',
    tagline: '贪恋美酒、热汤、温暖与遗忘；诚实暴露肉身疲惫与欲望。',
    description: '主宰享乐诱惑与感官敏锐；提醒你肉身已疲惫不堪。',
  },
  endurance: {
    id: 'endurance',
    attribute: 'soma',
    name: '忍耐',
    englishName: 'Endurance',
    color: '#D8963A',
    portrait: 'images/skills/skill_endurance.webp',
    tagline: '十年血战磨出的硬骨头与痛觉阈值；扛住海浪与屈辱。',
    description: '决定体格（Health）格槽上限；帮你在重压与创伤下咬牙撑住。',
    governsVital: 'health',
  },
  inland: {
    id: 'inland',
    attribute: 'nostos',
    name: '内陆海',
    englishName: 'Inland Empire',
    color: '#7C6BA6',
    portrait: 'images/skills/skill_inland.webp',
    tagline: '梦境、神谕、与亡灵及旧物的灵魂低语。',
    description: '主宰亡灵共鸣与异象预感；听见非人之物与器物残留的悲欢。',
  },
  empathy: {
    id: 'empathy',
    attribute: 'nostos',
    name: '共情',
    englishName: 'Empathy',
    color: '#7C6BA6',
    portrait: 'images/skills/skill_empathy.webp',
    tagline: '读懂船员恐惧、母亲思念、老狗忠诚与妻子戒备。',
    description: '决定定神（Morale）格槽上限；守住凡人温度，稳住同船人心。',
    governsVital: 'morale',
  },
};

// ============================================================================
// 2d6 难度等级表（GDD v4.0 §3.2）
// ============================================================================

export interface DifficultyTierMeta {
  tier: DifficultyTier;
  dc: number;
  label: string;
  englishLabel: string;
}

export const DIFFICULTY_TIERS: Readonly<
  Record<DifficultyTier, DifficultyTierMeta>
> = {
  trivial: { tier: 'trivial', dc: 6, label: '极易', englishLabel: 'Trivial' },
  easy: { tier: 'easy', dc: 8, label: '简单', englishLabel: 'Easy' },
  medium: { tier: 'medium', dc: 10, label: '中等', englishLabel: 'Medium' },
  challenging: {
    tier: 'challenging',
    dc: 12,
    label: '挑战',
    englishLabel: 'Challenging',
  },
  formidable: {
    tier: 'formidable',
    dc: 14,
    label: '困难',
    englishLabel: 'Formidable',
  },
  legendary: {
    tier: 'legendary',
    dc: 16,
    label: '传奇',
    englishLabel: 'Legendary',
  },
};

// ============================================================================
// M1 / M2 / M3 权威逻辑 ID 与生产美术资产路径映射（对齐 tech-architecture-v4.md §6）
// ============================================================================

export const M1_SCENE_IDS = {
  TROJAN_HORSE: 'scene_00_trojan_horse',
  CYCLOPS_CAVE: 'scene_01_cyclops_cave',
  CLIFF_DECK: 'scene_02_cliff_deck',
} as const;

export type M1SceneId = (typeof M1_SCENE_IDS)[keyof typeof M1_SCENE_IDS];

export const M2_SCENE_IDS = {
  CIRCE_COURTYARD: 'scene_03_circe_courtyard',
  CIRCE_BANQUET: 'scene_04_circe_banquet',
  UNDERWORLD_PIT: 'scene_05_underworld_pit',
  MOTHER_MIST: 'scene_06_mother_mist',
} as const;

export type M2SceneId = (typeof M2_SCENE_IDS)[keyof typeof M2_SCENE_IDS];

export const M3_SCENE_IDS = {
  SIREN_MAST: 'scene_07_siren_mast',
  STRAIT_SCYLLA: 'scene_08_strait_scylla',
  ITHACA_GATE: 'scene_09_ithaca_gate',
  ITHACA_HALL: 'scene_10_ithaca_hall',
  OLIVE_BED_DAWN: 'scene_11_olive_bed_dawn',
} as const;

export type M3SceneId = (typeof M3_SCENE_IDS)[keyof typeof M3_SCENE_IDS];
export type KnownSceneId = M1SceneId | M2SceneId | M3SceneId;

export const SCENE_IMAGE_PATHS: Readonly<Record<KnownSceneId, string>> = {
  scene_00_trojan_horse: 'images/scenes/scene_00_trojan_horse.webp',
  scene_01_cyclops_cave: 'images/scenes/scene_01_cyclops_cave.webp',
  scene_02_cliff_deck: 'images/scenes/scene_02_cliff_deck.webp',
  scene_03_circe_courtyard: 'images/scenes/scene_03_circe_courtyard.webp',
  scene_04_circe_banquet: 'images/scenes/scene_04_circe_banquet.webp',
  scene_05_underworld_pit: 'images/scenes/scene_05_underworld_pit.webp',
  scene_06_mother_mist: 'images/scenes/scene_06_mother_mist.webp',
  scene_07_siren_mast: 'images/scenes/scene_07_siren_mast.webp',
  scene_08_strait_scylla: 'images/scenes/scene_08_strait_scylla.webp',
  scene_09_ithaca_gate: 'images/scenes/scene_09_ithaca_gate.webp',
  scene_10_ithaca_hall: 'images/scenes/scene_10_ithaca_hall.webp',
  scene_11_olive_bed_dawn: 'images/scenes/scene_11_olive_bed_dawn.webp',
};

export const M1_PORTRAIT_IDS = {
  ODYSSEUS: 'odysseus',
  PHILON: 'philon',
  CASTOR: 'castor',
  ELPENOR: 'elpenor',
  POLYPHEMUS: 'polyphemus',
} as const;

export type M1PortraitId =
  (typeof M1_PORTRAIT_IDS)[keyof typeof M1_PORTRAIT_IDS];

export const M2_PORTRAIT_IDS = {
  CIRCE: 'circe',
  ACHILLES: 'achilles',
  AGAMEMNON: 'agamemnon',
  ANTIKLEIA: 'antikleia',
  TIRESIAS: 'tiresias',
} as const;

export type M2PortraitId =
  (typeof M2_PORTRAIT_IDS)[keyof typeof M2_PORTRAIT_IDS];

export const M3_PORTRAIT_IDS = {
  ODYSSEUS_BEGGAR: 'odysseus_beggar',
  SIRENS: 'sirens',
  ANTINOUS: 'antinous',
  PENELOPE: 'penelope',
  ARGOS: 'argos',
} as const;

export type M3PortraitId =
  (typeof M3_PORTRAIT_IDS)[keyof typeof M3_PORTRAIT_IDS];
export type KnownPortraitId = M1PortraitId | M2PortraitId | M3PortraitId;

export const PORTRAIT_IMAGE_PATHS: Readonly<Record<KnownPortraitId, string>> = {
  odysseus: 'images/portraits/portrait_odysseus_war.webp',
  odysseus_beggar: 'images/portraits/portrait_odysseus_beggar.webp',
  philon: 'images/portraits/npc_philon.webp',
  castor: 'images/portraits/npc_castor.webp',
  elpenor: 'images/portraits/npc_elpenor.webp',
  polyphemus: 'images/portraits/npc_polyphemus.webp',
  circe: 'images/portraits/npc_circe.webp',
  achilles: 'images/portraits/npc_achilles.webp',
  agamemnon: 'images/portraits/npc_agamemnon.webp',
  antikleia: 'images/portraits/npc_antikleia.webp',
  tiresias: 'images/portraits/npc_tiresias.webp',
  sirens: 'images/portraits/npc_sirens.webp',
  antinous: 'images/portraits/npc_antinous.webp',
  penelope: 'images/portraits/npc_penelope.webp',
  argos: 'images/portraits/npc_argos.webp',
};

export const M1_ITEM_IDS = {
  FLAT_SHIELD: 'item_flat_shield',
  BLISTERED_OAR: 'item_blistered_oar',
  WINESKIN: 'item_wineskin',
  OLIVE_RING: 'item_olive_ring',
} as const;

export type M1ItemId = (typeof M1_ITEM_IDS)[keyof typeof M1_ITEM_IDS];

export const M2_ITEM_IDS = {
  MOLY_HERB: 'item_moly_herb',
  GOLDEN_CUP: 'item_golden_cup',
  HALF_SWEATER: 'item_half_sweater',
  GOLDEN_STAFF: 'item_golden_staff',
} as const;

export type M2ItemId = (typeof M2_ITEM_IDS)[keyof typeof M2_ITEM_IDS];

export const M3_ITEM_IDS = {
  MAST_ROPE: 'item_mast_rope',
  PHILON_CHART: 'item_philon_chart',
  HORN_BOW: 'item_horn_bow',
  OLIVE_KEY: 'item_olive_key',
} as const;

export type M3ItemId = (typeof M3_ITEM_IDS)[keyof typeof M3_ITEM_IDS];
export type KnownItemId = M1ItemId | M2ItemId | M3ItemId;

export const ITEM_IMAGE_PATHS: Readonly<Record<KnownItemId, string>> = {
  item_flat_shield: 'images/items/item_flat_shield.png',
  item_blistered_oar: 'images/items/item_blistered_oar.png',
  item_wineskin: 'images/items/item_wineskin.png',
  item_olive_ring: 'images/items/item_olive_ring.png',
  item_moly_herb: 'images/items/item_moly_herb.png',
  item_golden_cup: 'images/items/item_golden_cup.png',
  item_half_sweater: 'images/items/item_half_sweater.png',
  item_golden_staff: 'images/items/item_golden_staff.png',
  item_mast_rope: 'images/items/item_mast_rope.png',
  item_philon_chart: 'images/items/item_philon_chart.png',
  item_horn_bow: 'images/items/item_horn_bow.png',
  item_olive_key: 'images/items/item_olive_key.png',
};

export const M1_THOUGHT_IDS = {
  OUTIS: 'th_outis',
  CITY_BREAKER_CURSE: 'th_city_breaker_curse',
  SWALLOWED_SALT: 'th_swallowed_salt',
  UNRULY_TONGUE: 'th_unruly_tongue',
} as const;

export type M1ThoughtId = (typeof M1_THOUGHT_IDS)[keyof typeof M1_THOUGHT_IDS];

export const M2_THOUGHT_IDS = {
  WARM_NEST: 'th_warm_nest',
  HALF_SWEATER: 'th_half_sweater',
  UNGRASPABLE_ASH: 'th_ungraspable_ash',
} as const;

export type M2ThoughtId = (typeof M2_THOUGHT_IDS)[keyof typeof M2_THOUGHT_IDS];

export const M3_THOUGHT_IDS = {
  WAX_OATH: 'th_wax_oath',
  MORTAL_BOUNDARY: 'th_mortal_boundary',
  OLD_DOG_TAIL: 'th_old_dog_tail',
} as const;

export type M3ThoughtId = (typeof M3_THOUGHT_IDS)[keyof typeof M3_THOUGHT_IDS];
export type KnownThoughtId = M1ThoughtId | M2ThoughtId | M3ThoughtId;

export const ENDING_IDS = {
  HOMECOMER: 'homecomer',
  IRON_THRONE: 'iron_throne',
  GOLDEN_CUP_KING: 'golden_cup_king',
  NAMELESS_STRANGER: 'nameless_stranger',
} as const;

export type EndingId = (typeof ENDING_IDS)[keyof typeof ENDING_IDS];

export const OFFICIAL_ENDING_IDS = [
  ENDING_IDS.HOMECOMER,
  ENDING_IDS.IRON_THRONE,
  ENDING_IDS.GOLDEN_CUP_KING,
  ENDING_IDS.NAMELESS_STRANGER,
] as const satisfies readonly EndingId[];

export const M1_ARCHETYPE_IDS = {
  CITY_BREAKER: 'arch_city_breaker',
  CUNNING_CAPTAIN: 'arch_cunning_captain',
  HOMESICK_MORTAL: 'arch_homesick_mortal',
} as const;

export type M1ArchetypeId =
  (typeof M1_ARCHETYPE_IDS)[keyof typeof M1_ARCHETYPE_IDS];
