/// <reference types="vite/client" />

import {
  DEFAULT_CAMERA,
  DEFAULT_THOUGHT_STEPS,
  ITEM_IMAGE_PATHS,
  M1_ARCHETYPE_IDS,
  M1_ITEM_IDS,
  M1_SCENE_IDS,
  M1_THOUGHT_IDS,
  M2_ITEM_IDS,
  M2_SCENE_IDS,
  M2_THOUGHT_IDS,
  M3_ITEM_IDS,
  M3_SCENE_IDS,
  M3_THOUGHT_IDS,
  SCENE_IMAGE_PATHS,
  SKILLS,
} from '../config/constants';
import type {
  ActiveCheckDef,
  ArchetypeDef,
  ItemDef,
  SceneDef,
  SkillDef,
  SkillId,
  ThoughtDef,
} from './types';

export interface ContentBundle {
  skills: Record<SkillId, SkillDef>;
  archetypes: Record<string, ArchetypeDef>;
  items: Record<string, ItemDef>;
  thoughts: Record<string, ThoughtDef>;
  checks: Record<string, ActiveCheckDef>;
  scenes: Record<string, SceneDef>;
  compiledStory: string | Record<string, unknown> | null;
}

// ============================================================================
// 内置最小兜底数据（Track D 未合入前保证内核与单测完整可运行）
// ============================================================================

export const DEFAULT_ARCHETYPES: Readonly<Record<string, ArchetypeDef>> = {
  [M1_ARCHETYPE_IDS.CITY_BREAKER]: {
    id: M1_ARCHETYPE_IDS.CITY_BREAKER,
    name: '破城英雄',
    englishName: 'City-Breaker',
    tagline: '特洛伊的余烬仍在你的指节上发烫。',
    description: '高战神与凡躯，擅长威压与硬扛创伤，却也更容易被傲慢与血勇裹挟。',
    attributes: { ares: 4, metis: 2, soma: 4, nostos: 2 },
    startingItems: [M1_ITEM_IDS.OLIVE_RING],
    startingSupplies: { health: 1, morale: 1 },
    signatureSkill: 'authority',
  },
  [M1_ARCHETYPE_IDS.CUNNING_CAPTAIN]: {
    id: M1_ARCHETYPE_IDS.CUNNING_CAPTAIN,
    name: '诡计船长',
    englishName: 'Cunning Captain',
    tagline: '名字也是机关，破局全靠多看一眼。',
    description: '高谋士与归人，擅长现场推演、拆解话术与用线索逆转胜率。',
    attributes: { ares: 2, metis: 4, soma: 3, nostos: 3 },
    startingItems: [M1_ITEM_IDS.OLIVE_RING],
    startingSupplies: { health: 1, morale: 1 },
    signatureSkill: 'rhetoric',
  },
  [M1_ARCHETYPE_IDS.HOMESICK_MORTAL]: {
    id: M1_ARCHETYPE_IDS.HOMESICK_MORTAL,
    name: '思乡凡人',
    englishName: 'Homesick Mortal',
    tagline: '你不再想要史诗，只想要伊塔卡的一碗热汤。',
    description: '高归人与凡躯，擅长体察船员恐惧与听见旧物低语，定神槽更加宽厚。',
    attributes: { ares: 2, metis: 3, soma: 3, nostos: 4 },
    startingItems: [M1_ITEM_IDS.OLIVE_RING],
    startingSupplies: { health: 1, morale: 1 },
    signatureSkill: 'empathy',
  },
};

export const DEFAULT_ITEMS: Readonly<Record<string, ItemDef>> = {
  [M1_ITEM_IDS.FLAT_SHIELD]: {
    id: M1_ITEM_IDS.FLAT_SHIELD,
    name: '踩扁的青铜盾',
    slot: 'hand',
    icon: ITEM_IMAGE_PATHS.item_flat_shield,
    description: '卡斯托从特洛伊背回的圆盾，被独眼巨人一脚踩得像薄锡片。',
    skillModifiers: { authority: 1, logic: -1 },
  },
  [M1_ITEM_IDS.BLISTERED_OAR]: {
    id: M1_ITEM_IDS.BLISTERED_OAR,
    name: '血泡旧船桨',
    slot: 'hand',
    icon: ITEM_IMAGE_PATHS.item_blistered_oar,
    description: '老舵手菲隆浸满海盐与掌血的硬木桨柄。',
    skillModifiers: { endurance: 1, empathy: 1 },
  },
  [M1_ITEM_IDS.WINESKIN]: {
    id: M1_ITEM_IDS.WINESKIN,
    name: '伊斯马罗斯烈酒囊',
    slot: 'keepsake',
    icon: ITEM_IMAGE_PATHS.item_wineskin,
    description: '马拉昂红酒，烈如熔铜，须兑二十倍清水方能下喉。',
    skillModifiers: { electrochem: 1, rhetoric: 1 },
  },
  [M1_ITEM_IDS.OLIVE_RING]: {
    id: M1_ITEM_IDS.OLIVE_RING,
    name: '磨损的橄榄木婚戒',
    slot: 'worn',
    icon: ITEM_IMAGE_PATHS.item_olive_ring,
    description: '伊塔卡的旧木戒，边角早被海风与盐霜磨得发亮。',
    skillModifiers: { empathy: 1 },
  },
  [M2_ITEM_IDS.MOLY_HERB]: {
    id: M2_ITEM_IDS.MOLY_HERB,
    name: '黑根白花草（莫吕）',
    slot: 'worn',
    icon: ITEM_IMAGE_PATHS.item_moly_herb,
    description: '深黑如炭的根茎顶着乳白花瓣，入口极苦，能压住喀耳刻金杯中的迷药。',
    skillModifiers: { logic: 1, endurance: 1 },
  },
  [M2_ITEM_IDS.GOLDEN_CUP]: {
    id: M2_ITEM_IDS.GOLDEN_CUP,
    name: '喀耳刻的金杯',
    slot: 'hand',
    icon: ITEM_IMAGE_PATHS.item_golden_cup,
    description: '杯口残留着蜂蜜与药草的温热余香，握在手里令人不想再碰船桨。',
    skillModifiers: { electrochem: 2, rhetoric: 1, empathy: -1 },
  },
  [M2_ITEM_IDS.HALF_SWEATER]: {
    id: M2_ITEM_IDS.HALF_SWEATER,
    name: '半截旧毛衣',
    slot: 'cloak',
    icon: ITEM_IMAGE_PATHS.item_half_sweater,
    description: '冥雾里母亲怀中未织完的粗羊毛衫，针脚停在十年寒冬的某一夜。',
    skillModifiers: { empathy: 1, inland: 1 },
  },
  [M2_ITEM_IDS.GOLDEN_STAFF]: {
    id: M2_ITEM_IDS.GOLDEN_STAFF,
    name: '盲眼先知的黄金拐杖',
    slot: 'keepsake',
    icon: ITEM_IMAGE_PATHS.item_golden_staff,
    description: '特瑞西阿斯留在血坑边的暗金权杖，触手冰凉却映得出前路的暗礁。',
    skillModifiers: { inland: 2, logic: 1 },
  },
  [M3_ITEM_IDS.MAST_ROPE]: {
    id: M3_ITEM_IDS.MAST_ROPE,
    name: '桅杆浸盐麻绳',
    slot: 'cloak',
    icon: ITEM_IMAGE_PATHS.item_mast_rope,
    description: '在塞壬黑镜海勒进肩胛骨的粗麻绳，绳股里仍嵌着干涸的海盐与血痂。',
    skillModifiers: { endurance: 2, halflife: -1 },
  },
  [M3_ITEM_IDS.PHILON_CHART]: {
    id: M3_ITEM_IDS.PHILON_CHART,
    name: '老舵手的羊皮海图',
    slot: 'keepsake',
    icon: ITEM_IMAGE_PATHS.item_philon_chart,
    description: '菲隆用炭笔标满暗礁与洋流的旧海图，伊塔卡的轮廓被指腹摩挲得发亮。',
    skillModifiers: { logic: 1, empathy: 1 },
  },
  [M3_ITEM_IDS.HORN_BOW]: {
    id: M3_ITEM_IDS.HORN_BOW,
    name: '伊塔卡角弓',
    slot: 'hand',
    icon: ITEM_IMAGE_PATHS.item_horn_bow,
    description: '二十年无人能拉开的沉重野羊角复合弓，弦槽里还留着旧日松脂的气息。',
    skillModifiers: { authority: 1, endurance: 1, inland: 1 },
  },
  [M3_ITEM_IDS.OLIVE_KEY]: {
    id: M3_ITEM_IDS.OLIVE_KEY,
    name: '橄榄木寝宫钥匙',
    slot: 'worn',
    icon: ITEM_IMAGE_PATHS.item_olive_key,
    description: '用王宫中庭那株活橄榄树修剪下的枝干雕成的旧钥匙，温润而沉稳。',
    skillModifiers: { empathy: 2, inland: 1 },
  },
};

export const DEFAULT_THOUGHTS: Readonly<Record<string, ThoughtDef>> = {
  [M1_THOUGHT_IDS.OUTIS]: {
    id: M1_THOUGHT_IDS.OUTIS,
    name: '无名之身 Outis',
    problemText: '你把自己的名字拆成了一个空壳，连神明一时也抓不住你的衣角。',
    solutionText: '没有名字的人最难被诅咒击中，也最容易在镜子里认不出自己。',
    stepsRequired: DEFAULT_THOUGHT_STEPS,
    researchModifiers: { authority: -1 },
    internalizedModifiers: { rhetoric: 2, logic: 1 },
  },
  [M1_THOUGHT_IDS.CITY_BREAKER_CURSE]: {
    id: M1_THOUGHT_IDS.CITY_BREAKER_CURSE,
    name: '破城者的诅咒',
    problemText: '你对着海浪喊出了全名，像把火把扔进十年前还未熄灭的废墟。',
    solutionText: '荣耀总要有人买单；从今往后，海面记住的不是船，是你的姓氏。',
    stepsRequired: DEFAULT_THOUGHT_STEPS,
    researchModifiers: { empathy: -1 },
    internalizedModifiers: { authority: 1, halflife: 1 },
  },
  [M1_THOUGHT_IDS.SWALLOWED_SALT]: {
    id: M1_THOUGHT_IDS.SWALLOWED_SALT,
    name: '咽下的盐',
    problemText: '辱骂砸在船尾，你咬破嘴唇，把一句足以招来风暴的话咽回肚里。',
    solutionText: '活着划出悬崖的人不需要掌声；盐很苦，但能替伤口止血。',
    stepsRequired: DEFAULT_THOUGHT_STEPS,
    researchModifiers: { authority: -1 },
    internalizedModifiers: { endurance: 1, empathy: 1 },
  },
  [M1_THOUGHT_IDS.UNRULY_TONGUE]: {
    id: M1_THOUGHT_IDS.UNRULY_TONGUE,
    name: '失控的舌头',
    problemText: '你明明发誓沉默，喉咙却像被另一头野兽接管，吼出了那串真名。',
    solutionText: '原来最难制服的敌军不在城墙外，而在你自己的牙关后面。',
    stepsRequired: DEFAULT_THOUGHT_STEPS,
    researchModifiers: { logic: -1 },
    internalizedModifiers: { halflife: 1, inland: 1 },
  },
  [M2_THOUGHT_IDS.WARM_NEST]: {
    id: M2_THOUGHT_IDS.WARM_NEST,
    name: '温柔乡的余温',
    problemText: '壁炉的暖光、满格的体格与蜜酒香气让人几乎忘了铁锚正在窗外生满藤壶。',
    solutionText: '你终于明白，最危险的陷阱从来不是刀剑，而是让你心甘情愿停下船桨的安逸。',
    stepsRequired: DEFAULT_THOUGHT_STEPS,
    researchModifiers: { logic: -1 },
    internalizedModifiers: { electrochem: 1, endurance: 1 },
    chapter: 2,
  },
  [M2_THOUGHT_IDS.HALF_SWEATER]: {
    id: M2_THOUGHT_IDS.HALF_SWEATER,
    name: '半截旧毛衣',
    problemText: '你垂下双手，没有再伸向母亲的虚影，只是站着听完了她生前念叨的两件琐事。',
    solutionText: '真正的告别不必把人拽回阳间；记着她未织完的袖口，就是带着她一同走完归途。',
    stepsRequired: DEFAULT_THOUGHT_STEPS,
    researchModifiers: { halflife: -1 },
    internalizedModifiers: { empathy: 2, inland: 1 },
    chapter: 3,
  },
  [M2_THOUGHT_IDS.UNGRASPABLE_ASH]: {
    id: M2_THOUGHT_IDS.UNGRASPABLE_ASH,
    name: '抓不住的灰',
    problemText: '你第四次张开双臂去抓母亲的剪影，换来的只有漫天四散的苍白冷灰。',
    solutionText: '有些错过连特洛伊的破城者也抢不回来。摊开空掌，才能腾出手握住剩下的桨。',
    stepsRequired: DEFAULT_THOUGHT_STEPS,
    researchModifiers: { empathy: -1 },
    internalizedModifiers: { endurance: 1, inland: 2 },
    chapter: 3,
  },
  [M3_THOUGHT_IDS.WAX_OATH]: {
    id: M3_THOUGHT_IDS.WAX_OATH,
    name: '蜂蜡与麻绳的誓言',
    problemText: '你亲手把船员的耳朵用蜂蜡封死，却让自己赤裸着听完塞壬唱出所有未愈的旧伤。',
    solutionText: '清醒不是刀枪不入，而是提前知道自己会在哪里动摇，并甘愿把缰绳交给信得过的人。',
    stepsRequired: DEFAULT_THOUGHT_STEPS,
    researchModifiers: { electrochem: -1 },
    internalizedModifiers: { endurance: 2, empathy: 1 },
    chapter: 4,
  },
  [M3_THOUGHT_IDS.MORTAL_BOUNDARY]: {
    id: M3_THOUGHT_IDS.MORTAL_BOUNDARY,
    name: '凡人的边界',
    problemText: '两颗骰子在斯库拉海峡上空裂成碎石。哪怕是全知的神明，也算不出一条不流血的航道。',
    solutionText: '承认自己不是神，才能在无解的浪口抬起头，记住每一个替你挡下黑影的名字。',
    stepsRequired: DEFAULT_THOUGHT_STEPS,
    researchModifiers: { authority: -1 },
    internalizedModifiers: { logic: 1, empathy: 2 },
    chapter: 4,
  },
  [M3_THOUGHT_IDS.OLD_DOG_TAIL]: {
    id: M3_THOUGHT_IDS.OLD_DOG_TAIL,
    name: '粪堆旁摇动的尾巴',
    problemText: '二十年过去，全伊塔卡无人认出披着破毡的老乞丐，唯有瞎眼老犬阿尔戈斯垂下耳朵轻摇尾巴。',
    solutionText: '英雄的头衔会被海盐蚀尽，但被记住的温度从未熄灭。俯身系鞋带的那一秒，你已踏进家门。',
    stepsRequired: DEFAULT_THOUGHT_STEPS,
    researchModifiers: { halflife: -1 },
    internalizedModifiers: { empathy: 2, inland: 1 },
    chapter: 5,
  },
};

export const DEFAULT_SCENES: Readonly<Record<string, SceneDef>> = {
  [M1_SCENE_IDS.TROJAN_HORSE]: {
    id: M1_SCENE_IDS.TROJAN_HORSE,
    chapter: 0,
    chapterLabel: '序章',
    title: '木马腹舱',
    image: SCENE_IMAGE_PATHS.scene_00_trojan_horse,
    ambience: 'amb_horse_creak',
    particlePreset: 'embers_smoke',
    defaultCamera: { ...DEFAULT_CAMERA },
    hotspots: [],
  },
  [M1_SCENE_IDS.CYCLOPS_CAVE]: {
    id: M1_SCENE_IDS.CYCLOPS_CAVE,
    chapter: 1,
    chapterLabel: '第 1 章',
    title: '独眼巨人洞穴',
    image: SCENE_IMAGE_PATHS.scene_01_cyclops_cave,
    ambience: 'amb_cave_fire',
    particlePreset: 'torch_sparks',
    defaultCamera: { ...DEFAULT_CAMERA },
    hotspots: [],
  },
  [M1_SCENE_IDS.CLIFF_DECK]: {
    id: M1_SCENE_IDS.CLIFF_DECK,
    chapter: 1,
    chapterLabel: '第 1 章',
    title: '离岸逃亡甲板',
    image: SCENE_IMAGE_PATHS.scene_02_cliff_deck,
    ambience: 'amb_storm_sea',
    particlePreset: 'sea_spray',
    defaultCamera: { ...DEFAULT_CAMERA },
    hotspots: [],
  },
  [M2_SCENE_IDS.CIRCE_COURTYARD]: {
    id: M2_SCENE_IDS.CIRCE_COURTYARD,
    chapter: 2,
    chapterLabel: '第 2 章 · 第一幕',
    title: '喀耳刻庭院与猪圈',
    subtitle: '温暖如春的大理石回廊，肥猪脚踝闪着青铜环，墙角生着黑根白花草。',
    image: SCENE_IMAGE_PATHS.scene_03_circe_courtyard,
    ambience: 'amb_circe_hearth',
    particlePreset: 'dust_motes',
    defaultCamera: { ...DEFAULT_CAMERA },
    entryKnot: 'ch2_courtyard_entry',
    hotspots: [],
  },
  [M2_SCENE_IDS.CIRCE_BANQUET]: {
    id: M2_SCENE_IDS.CIRCE_BANQUET,
    chapter: 2,
    chapterLabel: '第 2 章 · 第二幕',
    title: '黄金晚宴长厅',
    subtitle: '蜜糖琥珀柔光笼罩的宴厅与长榻，窗外生满藤壶的铁锚静静沉睡。',
    image: SCENE_IMAGE_PATHS.scene_04_circe_banquet,
    ambience: 'amb_circe_hearth',
    particlePreset: 'dust_motes',
    defaultCamera: { ...DEFAULT_CAMERA },
    hotspots: [],
  },
  [M2_SCENE_IDS.UNDERWORLD_PIT]: {
    id: M2_SCENE_IDS.UNDERWORLD_PIT,
    chapter: 3,
    chapterLabel: '第 3 章 · 第一幕',
    title: '冥河血坑',
    subtitle: '苍白冷雾笼罩的焦黑冻土，与坑中唯一一抹猩红祭血。',
    image: SCENE_IMAGE_PATHS.scene_05_underworld_pit,
    ambience: 'amb_underworld_wind',
    particlePreset: 'cold_mist',
    defaultCamera: { ...DEFAULT_CAMERA },
    entryKnot: 'ch3_pit_entry',
    hotspots: [],
  },
  [M2_SCENE_IDS.MOTHER_MIST]: {
    id: M2_SCENE_IDS.MOTHER_MIST,
    chapter: 3,
    chapterLabel: '第 3 章 · 第二幕',
    title: '亡母冷雾岸',
    subtitle: '铅灰水面与孤零白发母亲剪影，怀中留着织了一半的旧毛衣。',
    image: SCENE_IMAGE_PATHS.scene_06_mother_mist,
    ambience: 'amb_underworld_wind',
    particlePreset: 'cold_mist',
    defaultCamera: { ...DEFAULT_CAMERA },
    hotspots: [],
  },
  [M3_SCENE_IDS.SIREN_MAST]: {
    id: M3_SCENE_IDS.SIREN_MAST,
    chapter: 4,
    chapterLabel: '第 4 章 · 第一幕',
    title: '塞壬黑镜海与桅杆',
    subtitle: '黑铜镜般的海面与白骨礁石，主桅粗麻绳勒紧双肩，歌声正从水雾中浮起。',
    image: SCENE_IMAGE_PATHS.scene_07_siren_mast,
    ambience: 'amb_siren_sea',
    particlePreset: 'sea_spray',
    defaultCamera: { ...DEFAULT_CAMERA },
    entryKnot: 'ch4_siren_entry',
    hotspots: [],
  },
  [M3_SCENE_IDS.STRAIT_SCYLLA]: {
    id: M3_SCENE_IDS.STRAIT_SCYLLA,
    chapter: 4,
    chapterLabel: '第 4 章 · 第二幕',
    title: '斯库拉与卡律布狄斯海峡',
    subtitle: '左舷是吞船黑水巨涡，右舷陡崖垂下六道巨影，无解之浪就在船头。',
    image: SCENE_IMAGE_PATHS.scene_08_strait_scylla,
    ambience: 'amb_strait_maelstrom',
    particlePreset: 'sea_spray',
    defaultCamera: { ...DEFAULT_CAMERA },
    hotspots: [],
  },
  [M3_SCENE_IDS.ITHACA_GATE]: {
    id: M3_SCENE_IDS.ITHACA_GATE,
    chapter: 5,
    chapterLabel: '第 5 章 · 第一幕',
    title: '伊塔卡宫门与老狗',
    subtitle: '暖阳下喧嚣破败的石砌宫门，粪堆旁垂暮老猎犬阿尔戈斯微微竖起耳尖。',
    image: SCENE_IMAGE_PATHS.scene_09_ithaca_gate,
    ambience: 'amb_ithaca_courtyard',
    particlePreset: 'dust_motes',
    defaultCamera: { ...DEFAULT_CAMERA },
    entryKnot: 'ch5_gate_entry',
    hotspots: [],
  },
  [M3_SCENE_IDS.ITHACA_HALL]: {
    id: M3_SCENE_IDS.ITHACA_HALL,
    chapter: 5,
    chapterLabel: '第 5 章 · 第二幕',
    title: '宫殿大厅与角弓',
    subtitle: '烟火缭绕的橡木长桌、飞来的木凳、佩涅罗珀捧出的沉重角弓与十二把铁斧。',
    image: SCENE_IMAGE_PATHS.scene_10_ithaca_hall,
    ambience: 'amb_ithaca_hall',
    particlePreset: 'embers_smoke',
    defaultCamera: { ...DEFAULT_CAMERA },
    hotspots: [],
  },
  [M3_SCENE_IDS.OLIVE_BED_DAWN]: {
    id: M3_SCENE_IDS.OLIVE_BED_DAWN,
    chapter: 5,
    chapterLabel: '终幕 · 伊塔卡晨光',
    title: '活橄榄树婚床',
    subtitle: '清晨爱琴海风吹开亚麻窗帘，扎根石地的活橄榄树枝叶正映着初阳微颤。',
    image: SCENE_IMAGE_PATHS.scene_11_olive_bed_dawn,
    ambience: 'amb_ithaca_dawn',
    particlePreset: 'dust_motes',
    defaultCamera: { ...DEFAULT_CAMERA },
    hotspots: [],
  },
};

// ============================================================================
// 动态内容发现（Vite import.meta.glob，未合入 Track D 时优雅降级）
// ============================================================================

function safeGlobContentJson(): Record<string, unknown> {
  try {
    return import.meta.glob('/src/content/*.json', {
      eager: true,
      import: 'default',
    });
  } catch {
    return {};
  }
}

function safeGlobSceneJson(): Record<string, unknown> {
  try {
    return import.meta.glob('/src/content/scenes/*.json', {
      eager: true,
      import: 'default',
    });
  } catch {
    return {};
  }
}

function safeGlobCompiledStory(): Record<string, unknown> {
  try {
    return import.meta.glob('/src/story/compiled/*.json', {
      eager: true,
      import: 'default',
    });
  } catch {
    return {};
  }
}

/**
 * 兼容字符串（去除 UTF-8 BOM）与已解析 JSON 对象两种 Ink 故事源形态。
 */
export function normalizeStorySource(
  raw: unknown,
): string | Record<string, unknown> | null {
  if (typeof raw === 'string') {
    const cleaned = raw.replace(/^\uFEFF/, '');
    return cleaned.trim().length > 0 ? cleaned : null;
  }
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    return raw as Record<string, unknown>;
  }
  return null;
}

/**
 * 兼容数组 `T[]`、字典 `Record<string, T>` 或包装对象 `{ [key]: T[] | Record<string, T> }`。
 */
export function normalizeCollectionById<T extends { id: string }>(
  raw: unknown,
  wrapperKeys: string[] = [],
): Record<string, T> {
  if (!raw) {
    return {};
  }

  let target: unknown = raw;
  if (
    typeof target === 'object' &&
    target !== null &&
    !Array.isArray(target) &&
    wrapperKeys.length > 0
  ) {
    const obj = target as Record<string, unknown>;
    for (const key of wrapperKeys) {
      if (key in obj && obj[key] != null) {
        target = obj[key];
        break;
      }
    }
  }

  const out: Record<string, T> = {};
  if (Array.isArray(target)) {
    for (const entry of target) {
      if (
        entry &&
        typeof entry === 'object' &&
        typeof (entry as { id?: unknown }).id === 'string'
      ) {
        const item = entry as T;
        out[item.id] = item;
      }
    }
    return out;
  }

  if (typeof target === 'object' && target !== null) {
    for (const [key, value] of Object.entries(
      target as Record<string, unknown>,
    )) {
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        const record = value as Partial<T>;
        const id = typeof record.id === 'string' ? record.id : key;
        out[id] = { ...record, id } as T;
      }
    }
  }
  return out;
}

function findModuleByBasename(
  modules: Record<string, unknown>,
  basename: string,
): unknown {
  for (const [filePath, mod] of Object.entries(modules)) {
    if (filePath.endsWith(`/${basename}`) || filePath === basename) {
      return mod;
    }
  }
  return undefined;
}

export function buildContentBundleFromSources(params: {
  contentModules?: Record<string, unknown>;
  sceneModules?: Record<string, unknown>;
  storyModules?: Record<string, unknown>;
  overrides?: Partial<ContentBundle>;
}): ContentBundle {
  const contentModules = params.contentModules ?? {};
  const sceneModules = params.sceneModules ?? {};
  const storyModules = params.storyModules ?? {};

  const loadedSkills = normalizeCollectionById<SkillDef>(
    findModuleByBasename(contentModules, 'skills.json'),
    ['skills'],
  );
  const skills: Record<SkillId, SkillDef> = {
    ...SKILLS,
    ...(loadedSkills as Partial<Record<SkillId, SkillDef>>),
  };

  const loadedArchetypes = normalizeCollectionById<ArchetypeDef>(
    findModuleByBasename(contentModules, 'archetypes.json'),
    ['archetypes'],
  );
  const archetypes: Record<string, ArchetypeDef> =
    Object.keys(loadedArchetypes).length > 0
      ? loadedArchetypes
      : { ...DEFAULT_ARCHETYPES };

  const loadedItems = normalizeCollectionById<ItemDef>(
    findModuleByBasename(contentModules, 'items.json'),
    ['items'],
  );
  const items: Record<string, ItemDef> = {
    ...DEFAULT_ITEMS,
    ...loadedItems,
  };

  const loadedThoughts = normalizeCollectionById<ThoughtDef>(
    findModuleByBasename(contentModules, 'thoughts.json'),
    ['thoughts'],
  );
  const thoughts: Record<string, ThoughtDef> = {
    ...DEFAULT_THOUGHTS,
    ...loadedThoughts,
  };

  const checks = normalizeCollectionById<ActiveCheckDef>(
    findModuleByBasename(contentModules, 'checks.json'),
    ['checks'],
  );

  const scenes: Record<string, SceneDef> = { ...DEFAULT_SCENES };
  for (const mod of Object.values(sceneModules)) {
    if (
      mod &&
      typeof mod === 'object' &&
      !Array.isArray(mod) &&
      typeof (mod as { id?: unknown }).id === 'string'
    ) {
      const scene = mod as SceneDef;
      scenes[scene.id] = scene;
    }
  }

  let compiledStory: string | Record<string, unknown> | null = null;
  const preferredStory = findModuleByBasename(storyModules, 'odyssey.ink.json');
  if (preferredStory !== undefined) {
    compiledStory = normalizeStorySource(preferredStory);
  } else {
    const firstStory = Object.values(storyModules)[0];
    if (firstStory !== undefined) {
      compiledStory = normalizeStorySource(firstStory);
    }
  }

  const base: ContentBundle = {
    skills,
    archetypes,
    items,
    thoughts,
    checks,
    scenes,
    compiledStory,
  };

  if (!params.overrides) {
    return base;
  }

  return {
    skills: params.overrides.skills
      ? { ...base.skills, ...params.overrides.skills }
      : base.skills,
    archetypes: params.overrides.archetypes ?? base.archetypes,
    items: params.overrides.items ?? base.items,
    thoughts: params.overrides.thoughts ?? base.thoughts,
    checks: params.overrides.checks ?? base.checks,
    scenes: params.overrides.scenes ?? base.scenes,
    compiledStory:
      params.overrides.compiledStory !== undefined
        ? normalizeStorySource(params.overrides.compiledStory)
        : base.compiledStory,
  };
}

let activeBundle: ContentBundle | null = null;

export function createDefaultContentBundle(
  overrides?: Partial<ContentBundle>,
): ContentBundle {
  return buildContentBundleFromSources({
    contentModules: safeGlobContentJson(),
    sceneModules: safeGlobSceneJson(),
    storyModules: safeGlobCompiledStory(),
    overrides,
  });
}

export function getContentBundle(): ContentBundle {
  if (!activeBundle) {
    activeBundle = createDefaultContentBundle();
  }
  return activeBundle;
}

export function setContentBundle(bundle: ContentBundle): void {
  activeBundle = bundle;
}

export function resetContentBundle(): void {
  activeBundle = null;
}
