/// <reference types="vite/client" />

import {
  ATTRIBUTES,
  DEFAULT_CAMERA,
  ITEM_IMAGE_PATHS,
  M1_ARCHETYPE_IDS,
  M1_ITEM_IDS,
  M1_PORTRAIT_IDS,
  M1_SCENE_IDS,
  M1_THOUGHT_IDS,
  M2_ITEM_IDS,
  M2_SCENE_IDS,
  M2_THOUGHT_IDS,
  M3_ITEM_IDS,
  M3_PORTRAIT_IDS,
  M3_SCENE_IDS,
  M3_THOUGHT_IDS,
  PORTRAIT_IMAGE_PATHS,
  SCENE_IMAGE_PATHS,
  SKILL_IDS,
  SKILLS,
} from '../../config/constants';
import type {
  ActiveCheckDef,
  ArchetypeDef,
  AttributeDef,
  AttributeId,
  ItemDef,
  RunState,
  SceneDef,
  SkillDef,
  SkillId,
  ThoughtDef,
} from '../../kernel/types';

/**
 * 规范化 public 相对资产路径，确保在 Vite `base: './'` 与 itch.io 子目录部署下绝不 404。
 */
export function resolveAssetUrl(path?: string | null): string {
  if (!path) {
    return '';
  }
  const trimmed = path.trim();
  if (!trimmed) {
    return '';
  }
  if (/^(https?:|data:|blob:)/i.test(trimmed)) {
    return trimmed;
  }
  const withoutLeading = trimmed.replace(/^(?:\.\/|\/)+/, '');
  return `./${withoutLeading}`;
}

export interface UIContentCatalog {
  attributes: Record<AttributeId, AttributeDef>;
  skills: Record<SkillId, SkillDef>;
  archetypes: ArchetypeDef[];
  items: Record<string, ItemDef>;
  thoughts: Record<string, ThoughtDef>;
  checks: Record<string, ActiveCheckDef>;
  scenes: Record<string, SceneDef>;
}

// ============================================================================
// 内置高质感兜底配置（当 Track D src/content/*.json 尚未合入时自动接管）
// ============================================================================

const FALLBACK_ARCHETYPES: ArchetypeDef[] = [
  {
    id: M1_ARCHETYPE_IDS.CITY_BREAKER,
    name: '破城英雄',
    englishName: 'THE CITY-BREAKER',
    tagline: '特洛伊的余烬仍烧在你的喉咙里，你宁可激怒海神也不肯弯腰。',
    description:
      '高【战神】与【凡躯】倾向。权威与血勇常在危急时刻替你先一步拔剑，忍耐赋予你更厚实的体格格槽，但傲慢也更容易招来神罚。',
    attributes: { ares: 4, metis: 2, soma: 4, nostos: 2 },
    startingSupplies: { health: 2, morale: 1 },
    signatureSkill: 'authority',
  },
  {
    id: M1_ARCHETYPE_IDS.CUNNING_CAPTAIN,
    name: '诡计船长',
    englishName: 'THE CUNNING CAPTAIN',
    tagline: '把自己的名字做成机关，连神明也会失足跌入你的算计。',
    description:
      '高【谋士】均衡倾向。诡辩与洞察能捕捉现场每一道盲区，把看似绝境的白色检定撬成胜局；但也容易在过度算计中疏远同船战友。',
    attributes: { ares: 2, metis: 4, soma: 3, nostos: 3 },
    startingSupplies: { health: 1, morale: 1 },
    signatureSkill: 'rhetoric',
  },
  {
    id: M1_ARCHETYPE_IDS.HOMESICK_MORTAL,
    name: '思乡凡人',
    englishName: 'THE HOMESICK MORTAL',
    tagline: '十年血火之后，你只想听懂活人的恐惧，并活着摸到伊塔卡的石门。',
    description:
      '高【归人】倾向。共情与内陆海让你拥有更深厚的定神格槽，能听见战友与器物残留的悲欢，却也让你在残酷抉择前承受更重的痛感。',
    attributes: { ares: 2, metis: 3, soma: 3, nostos: 4 },
    startingSupplies: { health: 1, morale: 2 },
    signatureSkill: 'empathy',
  },
];

const FALLBACK_ITEMS: ItemDef[] = [
  {
    id: M1_ITEM_IDS.FLAT_SHIELD,
    name: '踩扁的青铜盾',
    englishName: 'Flattened Bronze Shield',
    slot: 'hand',
    icon: ITEM_IMAGE_PATHS.item_flat_shield,
    description: '卡斯托从特洛伊背回来的战利品，被巨人的脚跟踩成了一片扭曲的锡纸。',
    flavorText: '它挡不住神罚，却仍提醒你曾是破城者。',
    skillModifiers: { authority: 1, logic: -1 },
  },
  {
    id: M1_ITEM_IDS.BLISTERED_OAR,
    name: '血泡旧船桨',
    englishName: 'Blood-Blistered Oar',
    slot: 'hand',
    icon: ITEM_IMAGE_PATHS.item_blistered_oar,
    description: '木柄浸满海盐与老舵手菲隆掌心的暗红血迹，握上去沉得像一句未出口的嘱托。',
    flavorText: '活着划回伊塔卡，比站上船头咆哮重得多。',
    skillModifiers: { endurance: 1, empathy: 1 },
  },
  {
    id: M1_ITEM_IDS.WINESKIN,
    name: '伊斯马罗斯烈酒囊',
    englishName: 'Ismarus Wineskin',
    slot: 'keepsake',
    icon: ITEM_IMAGE_PATHS.item_wineskin,
    description: '装满马拉昂黑红烈酒的羊皮囊，未兑水时足以让独眼巨人栽进篝火。',
    flavorText: '甜香里藏着熔铜般的灼烧感。',
    skillModifiers: { electrochem: 1, rhetoric: 1 },
  },
  {
    id: M1_ITEM_IDS.OLIVE_RING,
    name: '磨损的橄榄木婚戒',
    englishName: 'Worn Olive-Wood Ring',
    slot: 'worn',
    icon: ITEM_IMAGE_PATHS.item_olive_ring,
    description: '十年海风把木纹磨得温润发白，只有贴近指腹时还能摸出伊塔卡山丘的纹路。',
    flavorText: '菲隆说，打完这一仗，咱们就回家。',
    skillModifiers: { empathy: 1 },
  },
  {
    id: M2_ITEM_IDS.MOLY_HERB,
    name: '黑根白花草（莫吕）',
    englishName: 'Moly Herb',
    slot: 'worn',
    icon: ITEM_IMAGE_PATHS.item_moly_herb,
    description: '深黑如炭的草根顶着乳白花瓣，嚼在舌根又苦又辣，却能硬生生顶开魔女的蜜酒迷药。',
    flavorText: '苦味让人清醒，清醒让人记得自己是谁。',
    skillModifiers: { logic: 1, endurance: 1 },
  },
  {
    id: M2_ITEM_IDS.GOLDEN_CUP,
    name: '喀耳刻的金杯',
    englishName: "Circe's Golden Cup",
    slot: 'hand',
    icon: ITEM_IMAGE_PATHS.item_golden_cup,
    description: '温热沉重的锻金高脚杯，杯沿仍凝着蜂蜜、奶酪与陈酒的浓香。',
    flavorText: '再留一天，海风明天也会照常吹。',
    skillModifiers: { electrochem: 2, rhetoric: 1, empathy: -1 },
  },
  {
    id: M2_ITEM_IDS.HALF_SWEATER,
    name: '半截旧毛衣',
    englishName: 'Half-Knitted Sweater',
    slot: 'cloak',
    icon: ITEM_IMAGE_PATHS.item_half_sweater,
    description: '粗羊毛织出的袖口还缺了一半，针脚在伊塔卡某个寒夜里永远停了下来。',
    flavorText: '她没能等到你试穿合不合身。',
    skillModifiers: { empathy: 1, inland: 1 },
  },
  {
    id: M2_ITEM_IDS.GOLDEN_STAFF,
    name: '盲眼先知的黄金拐杖',
    englishName: "Tiresias's Golden Staff",
    slot: 'keepsake',
    icon: ITEM_IMAGE_PATHS.item_golden_staff,
    description: '特瑞西阿斯驻在血坑旁的暗金杖，冰凉的杖身像一根直指暗礁的罗盘针。',
    flavorText: '看不见光的人，反倒把黑海看得最透。',
    skillModifiers: { inland: 2, logic: 1 },
  },
  {
    id: M3_ITEM_IDS.MAST_ROPE,
    name: '桅杆浸盐麻绳',
    englishName: 'Salt-Soaked Mast Rope',
    slot: 'cloak',
    icon: ITEM_IMAGE_PATHS.item_mast_rope,
    description: '穿过塞壬黑镜海时深深勒进肩胛骨的粗麻绳，每一道绳结都凝着干涸海盐与掌血。',
    flavorText: '绑住双臂的人，反而保住了整条船的航向。',
    skillModifiers: { endurance: 2, halflife: -1 },
  },
  {
    id: M3_ITEM_IDS.PHILON_CHART,
    name: '老舵手的羊皮海图',
    englishName: "Philon's Sea Chart",
    slot: 'keepsake',
    icon: ITEM_IMAGE_PATHS.item_philon_chart,
    description: '菲隆十年间用炭笔标满暗礁与洋流的旧羊皮卷，伊塔卡的港湾被指腹磨得发亮。',
    flavorText: '最后那段海峡没有标记，因为没人活着画完它。',
    skillModifiers: { logic: 1, empathy: 1 },
  },
  {
    id: M3_ITEM_IDS.HORN_BOW,
    name: '伊塔卡角弓',
    englishName: 'Great Horn Bow of Ithaca',
    slot: 'hand',
    icon: ITEM_IMAGE_PATHS.item_horn_bow,
    description: '沉重如青铜的野羊角复合弓，二十年来王宫中无一求婚者能将弓弦挂上凹槽。',
    flavorText: '它只认得一双经历过二十年风霜与裂痕的手。',
    skillModifiers: { authority: 1, endurance: 1, inland: 1 },
  },
  {
    id: M3_ITEM_IDS.OLIVE_KEY,
    name: '橄榄木寝宫钥匙',
    englishName: 'Olive-Wood Chamber Key',
    slot: 'worn',
    icon: ITEM_IMAGE_PATHS.item_olive_key,
    description: '以王宫中庭活橄榄树枝干雕出的旧钥匙，木纹里还藏着清晨海风的清苦气息。',
    flavorText: '有些根扎在石头里的东西，二十年也不会移动分毫。',
    skillModifiers: { empathy: 2, inland: 1 },
  },
];

const FALLBACK_THOUGHTS: ThoughtDef[] = [
  {
    id: M1_THOUGHT_IDS.OUTIS,
    name: '无名之身（Outis）',
    englishName: 'NOBODY (OUTIS)',
    problemText:
      '你亲手抹掉了“伊塔卡之王”的名号，才换来从羊腹下爬出洞口的活路。若名字只是招灾的靶子，剩下的那个空壳还算不算奥德修斯？',
    solutionText:
      '当众神呼喊你的真名时，他们抓到的只有海风。做一个无名之人并非屈辱，而是凡人在神明棋盘上藏身的第一道暗影。',
    stepsRequired: 4,
    researchModifiers: { authority: -1 },
    internalizedModifiers: { rhetoric: 1, logic: 1 },
    effectSummary: '研究期：权威 -1｜定型：诡辩 +1，洞察 +1',
    chapter: 1,
  },
  {
    id: M1_THOUGHT_IDS.CITY_BREAKER_CURSE,
    name: '破城者的诅咒',
    englishName: 'CURSE OF THE SACKER',
    problemText:
      '你在黑海悬崖下高喊出父亲的名号与破城头衔。全船老兵欢呼了三秒，随后浪头便把海神的震怒拍在了船尾。',
    solutionText:
      '荣耀与厄运铸在同一枚青铜币的两面。你拒绝蜷缩着活着，就必须亲手扛住整片爱琴海的反噬。',
    stepsRequired: 4,
    researchModifiers: { empathy: -1 },
    internalizedModifiers: { authority: 2, halflife: 1, endurance: -1 },
    effectSummary: '研究期：共情 -1｜定型：权威 +2，血勇 +1，忍耐 -1',
    chapter: 1,
  },
  {
    id: M1_THOUGHT_IDS.SWALLOWED_SALT,
    name: '咽下的盐',
    englishName: 'SWALLOWED SALT',
    problemText:
      '悬崖上的辱骂像烧红的铁钉扎进耳朵，你却死死咬住牙关，低头把船桨插进发黑的浪里。',
    solutionText:
      '把尊严和海水一起咽回胃里又咸又苦，可今晚甲板上的十二个人都还喘着气。这笔账，活着的人才有资格算。',
    stepsRequired: 4,
    researchModifiers: { halflife: -1 },
    internalizedModifiers: { endurance: 1, empathy: 1 },
    effectSummary: '研究期：血勇 -1｜定型：忍耐 +1，共情 +1',
    chapter: 1,
  },
  {
    id: M1_THOUGHT_IDS.UNRULY_TONGUE,
    name: '失控的舌头',
    englishName: 'THE UNRULY TONGUE',
    problemText:
      '你明明算清了后果，明明攥紧了船桨，喉咙却在最后一瞬被特洛伊十年的狂怒夺舍——那个名字自己撞碎了牙齿冲出去。',
    solutionText:
      '你终于承认，自己脑海里住着不止一个声音。比波塞冬更难驯服的，是你胸腔里随时准备掀翻航线的那头困兽。',
    stepsRequired: 4,
    researchModifiers: { logic: -1 },
    internalizedModifiers: { halflife: 1, inland: 1 },
    effectSummary: '研究期：洞察 -1｜定型：血勇 +1，内陆海 +1',
    chapter: 1,
  },
  {
    id: M2_THOUGHT_IDS.WARM_NEST,
    name: '温柔乡的余温',
    englishName: 'WARMTH OF THE HEARTH',
    problemText:
      '喀耳刻的炉火让旧伤一夜愈合，窗外的铁锚却在不知不觉间生满藤壶。你开始分不清，自己是在养精蓄锐，还是在逃避归途。',
    solutionText:
      '刀剑与海怪都拦不住破城者，唯独一口热汤与一张软榻，能悄悄改写你心底的目标。记得这份甜腻，下次才不会沉溺。',
    stepsRequired: 4,
    researchModifiers: { logic: -1 },
    internalizedModifiers: { electrochem: 1, endurance: 1 },
    effectSummary: '研究期：洞察 -1｜定型：食髓 +1，忍耐 +1',
    chapter: 2,
  },
  {
    id: M2_THOUGHT_IDS.HALF_SWEATER,
    name: '半截旧毛衣',
    englishName: 'HALF-KNITTED SWEATER',
    problemText:
      '在冥河冷雾里，你终于没有再徒劳地扑向母亲的残影，而是垂下双手，听她慢慢讲完两件伊塔卡的旧日琐事。',
    solutionText:
      '爱不是把消逝的人强行拽回掌心，而是接住她留下的半截针脚，把那份牵挂稳稳带回活人的岸边。',
    stepsRequired: 4,
    researchModifiers: { halflife: -1 },
    internalizedModifiers: { empathy: 2, inland: 1 },
    effectSummary: '研究期：血勇 -1｜定型：共情 +2，内陆海 +1',
    chapter: 3,
  },
  {
    id: M2_THOUGHT_IDS.UNGRASPABLE_ASH,
    name: '抓不住的灰',
    englishName: 'UNGRASPABLE ASH',
    problemText:
      '你拒绝接受扑空的事实，第四次猛力伸手去捞母亲的剪影，结果连最后一点轮廓都在指缝间炸成了飘散冷灰。',
    solutionText:
      '有些失去无法用勇力或诡计挽回。既然掌心已经空了，就记牢这股寒意，别再弄丢船上还喘着气的人。',
    stepsRequired: 4,
    researchModifiers: { empathy: -1 },
    internalizedModifiers: { endurance: 1, inland: 2 },
    effectSummary: '研究期：共情 -1｜定型：忍耐 +1，内陆海 +2',
    chapter: 3,
  },
  {
    id: M3_THOUGHT_IDS.WAX_OATH,
    name: '蜂蜡与麻绳的誓言',
    englishName: 'OATH OF WAX AND ROPE',
    problemText:
      '你用蜂蜡替船员封住双耳，却让自己绑在桅杆上赤裸听完塞壬唱出你一路上最痛的旧伤。',
    solutionText:
      '凡人的清醒从不靠自诩无敌，而是提前承认自己会被蛊惑，并愿意把解绳的权力交托给同船之人。',
    stepsRequired: 4,
    researchModifiers: { electrochem: -1 },
    internalizedModifiers: { endurance: 2, empathy: 1 },
    effectSummary: '研究期：食髓 -1｜定型：忍耐 +2，共情 +1',
    chapter: 4,
  },
  {
    id: M3_THOUGHT_IDS.MORTAL_BOUNDARY,
    name: '凡人的边界',
    englishName: 'THE MORTAL BOUNDARY',
    problemText:
      '在斯库拉与卡律布狄斯之间，你试图算出一条全员生还的航道——两颗骰子却在半空同时迸裂成碎石。',
    solutionText:
      '此处无解，你不是神。承认算计与武力的尽头，你才真正学会背起那些没能上岸者的名字继续向前。',
    stepsRequired: 4,
    researchModifiers: { authority: -1 },
    internalizedModifiers: { logic: 1, empathy: 2 },
    effectSummary: '研究期：权威 -1｜定型：洞察 +1，共情 +2',
    chapter: 4,
  },
  {
    id: M3_THOUGHT_IDS.OLD_DOG_TAIL,
    name: '粪堆旁摇动的尾巴',
    englishName: 'A TAIL BY THE DUNGHEAP',
    problemText:
      '二十年后宫门喧嚣，无人认得披着破毡的老乞丐；唯有瞎眼老猎犬阿尔戈斯在粪堆旁垂耳轻摇了两下尾巴。',
    solutionText:
      '神明会拆走你的王冠与舟楫，岁月会改写你的面容，但留在旧日温度里的相认，不需要任何名号作证。',
    stepsRequired: 4,
    researchModifiers: { halflife: -1 },
    internalizedModifiers: { empathy: 2, inland: 1 },
    effectSummary: '研究期：血勇 -1｜定型：共情 +2，内陆海 +1',
    chapter: 5,
  },
];

const FALLBACK_SCENES: SceneDef[] = [
  {
    id: M1_SCENE_IDS.TROJAN_HORSE,
    chapter: 0,
    chapterLabel: '序章 · PROLOGUE',
    title: '木马腹舱',
    subtitle: '特洛伊城破前夜，狭长木骨舱内火光斜射。',
    image: SCENE_IMAGE_PATHS.scene_00_trojan_horse,
    ambience: 'amb_horse_creak',
    particlePreset: 'torch_sparks',
    defaultCamera: { ...DEFAULT_CAMERA },
    hotspots: [
      {
        id: 'hs_horse_slit',
        kind: 'inspect',
        label: '木缝火光',
        polygon: '170,190 420,160 445,620 155,650',
        labelAnchor: { x: 295, y: 310 },
        focusCamera: { x: 0.2, y: 0.42, zoom: 1.3 },
        inkKnot: 'prologue_hs_slit',
      },
      {
        id: 'hs_horse_castor',
        kind: 'talk',
        label: '独臂老兵 · 卡斯托',
        polygon: '540,410 810,390 835,930 510,940',
        labelAnchor: { x: 675, y: 455 },
        focusCamera: { x: 0.36, y: 0.62, zoom: 1.28 },
        inkKnot: 'prologue_hs_castor',
      },
      {
        id: 'hs_horse_philon',
        kind: 'talk',
        label: '老舵手 · 菲隆',
        polygon: '980,380 1255,390 1275,920 960,920',
        labelAnchor: { x: 1120, y: 430 },
        focusCamera: { x: 0.58, y: 0.6, zoom: 1.28 },
        inkKnot: 'prologue_hs_philon',
      },
      {
        id: 'hs_horse_elpenor',
        kind: 'talk',
        label: '年轻水手 · 埃尔佩诺尔',
        polygon: '1390,470 1690,465 1715,945 1370,955',
        labelAnchor: { x: 1540, y: 515 },
        focusCamera: { x: 0.78, y: 0.65, zoom: 1.3 },
        inkKnot: 'prologue_hs_elpenor',
      },
      {
        id: 'hs_horse_hatch',
        kind: 'travel',
        label: '青铜舱门插销',
        polygon: '800,70 1160,70 1140,265 820,265',
        labelAnchor: { x: 980, y: 170 },
        focusCamera: { x: 0.51, y: 0.22, zoom: 1.32 },
        inkKnot: 'prologue_hs_hatch',
      },
    ],
  },
  {
    id: M1_SCENE_IDS.CYCLOPS_CAVE,
    chapter: 1,
    chapterLabel: '第一章 · 第一幕',
    title: '独眼巨人洞穴',
    subtitle: '篝火浓烟、羊膻气与堵死洞口的十人巨石。',
    image: SCENE_IMAGE_PATHS.scene_01_cyclops_cave,
    ambience: 'amb_cave_fire',
    particlePreset: 'embers_smoke',
    defaultCamera: { ...DEFAULT_CAMERA },
    hotspots: [
      {
        id: 'hs_cave_shield',
        kind: 'inspect',
        label: '被踩扁的青铜盾',
        polygon: '140,720 430,710 470,950 115,965',
        labelAnchor: { x: 285, y: 760 },
        focusCamera: { x: 0.2, y: 0.78, zoom: 1.32 },
        inkKnot: 'ch1_cave_hs_shield',
      },
      {
        id: 'hs_cave_sheep',
        kind: 'inspect',
        label: '蜷缩的粗毛绵羊群',
        polygon: '190,430 560,420 595,675 165,685',
        labelAnchor: { x: 380, y: 490 },
        focusCamera: { x: 0.24, y: 0.52, zoom: 1.28 },
        inkKnot: 'ch1_cave_hs_sheep',
      },
      {
        id: 'hs_cave_wineskin',
        kind: 'inspect',
        label: '烈酒羊皮囊',
        polygon: '580,730 805,725 830,930 565,935',
        labelAnchor: { x: 695, y: 765 },
        focusCamera: { x: 0.38, y: 0.78, zoom: 1.34 },
        inkKnot: 'ch1_cave_hs_wineskin',
      },
      {
        id: 'hs_cave_crew',
        kind: 'talk',
        label: '岩壁下的船员们',
        polygon: '115,170 480,180 465,410 105,405',
        labelAnchor: { x: 295, y: 245 },
        focusCamera: { x: 0.2, y: 0.34, zoom: 1.3 },
        inkKnot: 'ch1_cave_hs_crew',
      },
      {
        id: 'hs_cave_polyphemus',
        kind: 'talk',
        label: '独眼巨人 · 波吕斐摩斯',
        polygon: '760,165 1290,175 1330,835 720,825',
        labelAnchor: { x: 1020, y: 280 },
        focusCamera: { x: 0.54, y: 0.45, zoom: 1.26 },
        inkKnot: 'ch1_cave_hs_polyphemus',
        associatedCheckIds: ['chk_cave_outis'],
      },
      {
        id: 'hs_cave_boulder',
        kind: 'inspect',
        label: '堵死的封洞巨石',
        polygon: '1495,180 1855,215 1885,840 1465,810',
        labelAnchor: { x: 1680, y: 420 },
        focusCamera: { x: 0.84, y: 0.48, zoom: 1.32 },
        inkKnot: 'ch1_cave_hs_boulder',
      },
    ],
  },
  {
    id: M1_SCENE_IDS.CLIFF_DECK,
    chapter: 1,
    chapterLabel: '第一章 · 第二幕',
    title: '离岸逃亡甲板',
    subtitle: '暴风前夜的漆黑爱琴海，悬崖顶传来瞎眼巨人的咒骂。',
    image: SCENE_IMAGE_PATHS.scene_02_cliff_deck,
    ambience: 'amb_storm_sea',
    particlePreset: 'sea_spray',
    defaultCamera: { ...DEFAULT_CAMERA },
    hotspots: [
      {
        id: 'hs_deck_splash',
        kind: 'inspect',
        label: '船尾十步外的浪柱',
        polygon: '150,235 515,220 555,610 120,625',
        labelAnchor: { x: 335, y: 340 },
        focusCamera: { x: 0.22, y: 0.4, zoom: 1.3 },
        inkKnot: 'ch1_deck_hs_splash',
      },
      {
        id: 'hs_deck_philon',
        kind: 'talk',
        label: '菲隆磨出血泡的船桨',
        polygon: '490,610 830,595 855,960 465,970',
        labelAnchor: { x: 660, y: 665 },
        focusCamera: { x: 0.36, y: 0.74, zoom: 1.3 },
        inkKnot: 'ch1_deck_hs_philon',
      },
      {
        id: 'hs_deck_castor',
        kind: 'talk',
        label: '卡斯托通红的双眼',
        polygon: '910,545 1215,540 1235,940 895,945',
        labelAnchor: { x: 1065, y: 605 },
        focusCamera: { x: 0.56, y: 0.68, zoom: 1.28 },
        inkKnot: 'ch1_deck_hs_castor',
      },
      {
        id: 'hs_deck_elpenor',
        kind: 'talk',
        label: '发抖的埃尔佩诺尔',
        polygon: '1290,565 1565,560 1580,930 1275,935',
        labelAnchor: { x: 1430, y: 625 },
        focusCamera: { x: 0.74, y: 0.7, zoom: 1.28 },
        inkKnot: 'ch1_deck_hs_elpenor',
      },
      {
        id: 'hs_deck_prow',
        kind: 'travel',
        label: '船头火把与悬崖方向',
        polygon: '1440,145 1840,165 1860,550 1420,520',
        labelAnchor: { x: 1640, y: 270 },
        focusCamera: { x: 0.82, y: 0.35, zoom: 1.32 },
        inkKnot: 'ch1_deck_hs_prow',
      },
    ],
  },
  {
    id: M2_SCENE_IDS.CIRCE_COURTYARD,
    chapter: 2,
    chapterLabel: '第二章 · 第一幕',
    title: '喀耳刻庭院与猪圈',
    subtitle: '温暖如春的大理石回廊；喀耳刻捧金杯立于阶上，肥猪脚踝闪着青铜环。',
    image: SCENE_IMAGE_PATHS.scene_03_circe_courtyard,
    ambience: 'amb_circe_hearth',
    particlePreset: 'dust_motes',
    defaultCamera: { ...DEFAULT_CAMERA },
    entryKnot: 'ch2_courtyard_entry',
    hotspots: [],
  },
  {
    id: M2_SCENE_IDS.CIRCE_BANQUET,
    chapter: 2,
    chapterLabel: '第二章 · 第二幕',
    title: '黄金晚宴长厅',
    subtitle: '蜜糖琥珀柔光笼罩的宴厅与长榻，壁炉噼啪，窗外铁锚生满藤壶。',
    image: SCENE_IMAGE_PATHS.scene_04_circe_banquet,
    ambience: 'amb_circe_hearth',
    particlePreset: 'dust_motes',
    defaultCamera: { ...DEFAULT_CAMERA },
    hotspots: [],
  },
  {
    id: M2_SCENE_IDS.UNDERWORLD_PIT,
    chapter: 3,
    chapterLabel: '第三章 · 第一幕',
    title: '冥河血坑',
    subtitle: '苍白冷雾笼罩的焦黑冻土与唯一猩红祭血坑，众亡魂在雾边低语。',
    image: SCENE_IMAGE_PATHS.scene_05_underworld_pit,
    ambience: 'amb_underworld_wind',
    particlePreset: 'cold_mist',
    defaultCamera: { ...DEFAULT_CAMERA },
    entryKnot: 'ch3_pit_entry',
    hotspots: [],
  },
  {
    id: M2_SCENE_IDS.MOTHER_MIST,
    chapter: 3,
    chapterLabel: '第三章 · 第二幕',
    title: '亡母冷雾岸',
    subtitle: '铅灰水面与孤零白发母亲剪影，怀中织了一半的旧毛衣随冷雾摇曳。',
    image: SCENE_IMAGE_PATHS.scene_06_mother_mist,
    ambience: 'amb_underworld_wind',
    particlePreset: 'cold_mist',
    defaultCamera: { ...DEFAULT_CAMERA },
    hotspots: [],
  },
  {
    id: M3_SCENE_IDS.SIREN_MAST,
    chapter: 4,
    chapterLabel: '第四章 · 第一幕',
    title: '塞壬黑镜海与桅杆',
    subtitle: '黑铜镜般的海面与白骨礁石，主桅粗麻绳勒紧双肩，幻影歌声贴水而来。',
    image: SCENE_IMAGE_PATHS.scene_07_siren_mast,
    ambience: 'amb_siren_sea',
    particlePreset: 'sea_spray',
    defaultCamera: { ...DEFAULT_CAMERA },
    entryKnot: 'ch4_siren_entry',
    hotspots: [],
  },
  {
    id: M3_SCENE_IDS.STRAIT_SCYLLA,
    chapter: 4,
    chapterLabel: '第四章 · 第二幕',
    title: '斯库拉与卡律布狄斯海峡',
    subtitle: '狭长黑岩一线天；左舷吞船黑水巨涡，右舷陡崖垂下六道巨影。',
    image: SCENE_IMAGE_PATHS.scene_08_strait_scylla,
    ambience: 'amb_strait_maelstrom',
    particlePreset: 'sea_spray',
    defaultCamera: { ...DEFAULT_CAMERA },
    hotspots: [],
  },
  {
    id: M3_SCENE_IDS.ITHACA_GATE,
    chapter: 5,
    chapterLabel: '第五章 · 第一幕',
    title: '伊塔卡宫门与老狗',
    subtitle: '暖阳下喧嚣破败的石砌宫门，粪堆旁垂暮老猎犬阿尔戈斯微微抬眼。',
    image: SCENE_IMAGE_PATHS.scene_09_ithaca_gate,
    ambience: 'amb_ithaca_courtyard',
    particlePreset: 'dust_motes',
    defaultCamera: { ...DEFAULT_CAMERA },
    entryKnot: 'ch5_gate_entry',
    hotspots: [],
  },
  {
    id: M3_SCENE_IDS.ITHACA_HALL,
    chapter: 5,
    chapterLabel: '第五章 · 第二幕',
    title: '宫殿大厅与角弓',
    subtitle: '烟火缭绕的橡木长桌、飞来的木凳，以及佩涅罗珀捧出的沉重角弓与十二把铁斧。',
    image: SCENE_IMAGE_PATHS.scene_10_ithaca_hall,
    ambience: 'amb_ithaca_hall',
    particlePreset: 'embers_smoke',
    defaultCamera: { ...DEFAULT_CAMERA },
    hotspots: [],
  },
  {
    id: M3_SCENE_IDS.OLIVE_BED_DAWN,
    chapter: 5,
    chapterLabel: '终幕 · 伊塔卡晨光',
    title: '活橄榄树婚床',
    subtitle: '清晨爱琴海风拂过亚麻窗帘，扎根石地的活橄榄树在暖金晨光中静静呼吸。',
    image: SCENE_IMAGE_PATHS.scene_11_olive_bed_dawn,
    ambience: 'amb_ithaca_dawn',
    particlePreset: 'dust_motes',
    defaultCamera: { ...DEFAULT_CAMERA },
    hotspots: [],
  },
];

// ============================================================================
// 动态零耦合读取 Track D src/content/*.json 并合并兜底
// ============================================================================

const rawContentModules = import.meta.glob<unknown>('/src/content/*.json', {
  eager: true,
  import: 'default',
});

const rawSceneModules = import.meta.glob<unknown>('/src/content/scenes/*.json', {
  eager: true,
  import: 'default',
});

function extractList<T extends { id: string }>(
  raw: unknown,
  wrappedKey?: string,
): T[] {
  if (!raw) {
    return [];
  }
  if (Array.isArray(raw)) {
    return raw.filter((item): item is T => Boolean(item && typeof item === 'object' && 'id' in item));
  }
  if (typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    if (wrappedKey && Array.isArray(obj[wrappedKey])) {
      return (obj[wrappedKey] as unknown[]).filter(
        (item): item is T => Boolean(item && typeof item === 'object' && 'id' in item),
      );
    }
    const values = Object.values(obj);
    return values.filter(
      (item): item is T => Boolean(item && typeof item === 'object' && 'id' in item),
    );
  }
  return [];
}

function getContentFile(filename: string): unknown {
  for (const [key, mod] of Object.entries(rawContentModules)) {
    if (key.endsWith(`/${filename}`)) {
      return mod;
    }
  }
  return undefined;
}

export function buildUIContentCatalog(
  overrides?: {
    contentFiles?: Record<string, unknown>;
    sceneFiles?: Record<string, unknown>;
  },
): UIContentCatalog {
  const getFile = (name: string) =>
    overrides?.contentFiles
      ? overrides.contentFiles[name]
      : getContentFile(name);

  // Skills
  const skillsMap: Record<SkillId, SkillDef> = { ...SKILLS };
  for (const s of extractList<SkillDef>(getFile('skills.json'), 'skills')) {
    if (s.id in skillsMap) {
      skillsMap[s.id as SkillId] = { ...skillsMap[s.id as SkillId], ...s };
    }
  }

  // Archetypes
  const loadedArchetypes = extractList<ArchetypeDef>(
    getFile('archetypes.json'),
    'archetypes',
  );
  const archetypes =
    loadedArchetypes.length > 0 ? loadedArchetypes : FALLBACK_ARCHETYPES;

  // Items
  const items: Record<string, ItemDef> = {};
  for (const item of FALLBACK_ITEMS) {
    items[item.id] = item;
  }
  for (const item of extractList<ItemDef>(getFile('items.json'), 'items')) {
    items[item.id] = item;
  }

  // Thoughts
  const thoughts: Record<string, ThoughtDef> = {};
  for (const thought of FALLBACK_THOUGHTS) {
    thoughts[thought.id] = thought;
  }
  for (const thought of extractList<ThoughtDef>(
    getFile('thoughts.json'),
    'thoughts',
  )) {
    thoughts[thought.id] = thought;
  }

  // Checks
  const checks: Record<string, ActiveCheckDef> = {};
  for (const check of extractList<ActiveCheckDef>(
    getFile('checks.json'),
    'checks',
  )) {
    checks[check.id] = check;
  }

  // Scenes
  const scenes: Record<string, SceneDef> = {};
  for (const scene of FALLBACK_SCENES) {
    scenes[scene.id] = scene;
  }
  const sceneSource = overrides?.sceneFiles ?? rawSceneModules;
  for (const mod of Object.values(sceneSource)) {
    if (mod && typeof mod === 'object' && 'id' in mod && 'hotspots' in mod) {
      const scene = mod as SceneDef;
      scenes[scene.id] = scene;
    }
  }

  return {
    attributes: { ...ATTRIBUTES },
    skills: skillsMap,
    archetypes,
    items,
    thoughts,
    checks,
    scenes,
  };
}

export const uiContentCatalog: UIContentCatalog = buildUIContentCatalog();

export interface SkillModifierEntry {
  sourceLabel: string;
  delta: number;
  kind: 'item' | 'thought' | 'status';
}

export interface EffectiveSkillBreakdown {
  skillId: SkillId;
  base: number;
  effective: number;
  modifiers: SkillModifierEntry[];
}

/**
 * 实时汇总某项技能的有效值与修正来源（基础等级 + 装备器物 + 思维阁研究/内在化 + 第 2 章温水惩罚）。
 */
export function computeSkillBreakdown(
  run: RunState,
  skillId: SkillId,
  catalog: UIContentCatalog = uiContentCatalog,
): EffectiveSkillBreakdown {
  const base = run.skillRanks[skillId] ?? 1;
  const modifiers: SkillModifierEntry[] = [];

  // 装备修正
  for (const itemId of Object.values(run.equipped)) {
    if (!itemId) continue;
    const item = catalog.items[itemId];
    const delta = item?.skillModifiers?.[skillId];
    if (item && typeof delta === 'number' && delta !== 0) {
      modifiers.push({
        sourceLabel: `器物：${item.name}`,
        delta,
        kind: 'item',
      });
    }
  }

  // 思维阁修正
  for (const thoughtId of run.thoughtSlots) {
    const progress = run.thoughts[thoughtId];
    const def = catalog.thoughts[thoughtId];
    if (!progress || !def) continue;

    if (progress.status === 'researching') {
      const delta = def.researchModifiers?.[skillId];
      if (typeof delta === 'number' && delta !== 0) {
        modifiers.push({
          sourceLabel: `思索阵痛：${def.name}`,
          delta,
          kind: 'thought',
        });
      }
    } else if (progress.status === 'internalized') {
      const delta = def.internalizedModifiers?.[skillId];
      if (typeof delta === 'number' && delta !== 0) {
        modifiers.push({
          sourceLabel: `已内在化：${def.name}`,
          delta,
          kind: 'thought',
        });
      }
    }
  }

  // 第 2 章喀耳刻温水留宿惩罚（非凡躯技能临时减级，与 characterEngine 保持 1..5 阶段完全一致）
  const skillDef = catalog.skills[skillId];
  if (
    run.presentation.circeStayStage > 0 &&
    skillDef &&
    skillDef.attribute !== 'soma'
  ) {
    const penalty = -run.presentation.circeStayStage;
    modifiers.push({
      sourceLabel: `喀耳刻温水留宿（阶段 ${run.presentation.circeStayStage}）`,
      delta: penalty,
      kind: 'status',
    });
  }

  // 第 4 章塞壬桅杆立誓封口惩罚（对应属性下 2 项技能临时 -2）
  const sealedAttr = run.presentation.sealedAttribute ?? null;
  if (sealedAttr && skillDef && skillDef.attribute === sealedAttr) {
    modifiers.push({
      sourceLabel: '桅杆立誓封口',
      delta: -2,
      kind: 'status',
    });
  }

  const modSum = modifiers.reduce((acc, m) => acc + m.delta, 0);
  return {
    skillId,
    base,
    effective: Math.max(0, base + modSum),
    modifiers,
  };
}

export function computeAllEffectiveSkills(
  run: RunState,
  catalog: UIContentCatalog = uiContentCatalog,
): Record<SkillId, EffectiveSkillBreakdown> {
  const result = {} as Record<SkillId, EffectiveSkillBreakdown>;
  for (const id of SKILL_IDS) {
    result[id] = computeSkillBreakdown(run, id, catalog);
  }
  return result;
}

/** 根据当前形态与场景解析主角肖像路径（第 5 章自动切换沧桑乞丐版） */
export function isBeggarProtagonistRun(
  run: Pick<RunState, 'sceneId' | 'presentation'>,
): boolean {
  return (
    run.presentation.protagonistForm === 'beggar' ||
    run.sceneId === M3_SCENE_IDS.ITHACA_GATE ||
    run.sceneId === M3_SCENE_IDS.ITHACA_HALL
  );
}

export function resolveProtagonistPortraitUrl(
  run: Pick<RunState, 'sceneId' | 'presentation'>,
): string {
  const portraitId = isBeggarProtagonistRun(run)
    ? M3_PORTRAIT_IDS.ODYSSEUS_BEGGAR
    : M1_PORTRAIT_IDS.ODYSSEUS;
  return resolveAssetUrl(PORTRAIT_IMAGE_PATHS[portraitId]);
}

/** 获取发言人默认肖像（若 DialogueEntryData 未显式携带） */
export function resolveSpeakerPortrait(
  speakerKind: string,
  speakerId: string,
  explicitPortrait?: string,
): string {
  if (explicitPortrait) {
    return resolveAssetUrl(explicitPortrait);
  }
  if (speakerKind === 'skill' && speakerId in uiContentCatalog.skills) {
    return resolveAssetUrl(uiContentCatalog.skills[speakerId as SkillId].portrait);
  }
  if (speakerId in PORTRAIT_IMAGE_PATHS) {
    return resolveAssetUrl(
      PORTRAIT_IMAGE_PATHS[speakerId as keyof typeof PORTRAIT_IMAGE_PATHS],
    );
  }
  if (speakerKind === 'odysseus') {
    return resolveAssetUrl(PORTRAIT_IMAGE_PATHS[M1_PORTRAIT_IDS.ODYSSEUS]);
  }
  return '';
}

/** 为尚未加载到实图的场景提供专属厚涂油画渐变底板 */
export function getSceneFallbackGradient(sceneId: string): string {
  switch (sceneId) {
    case M1_SCENE_IDS.TROJAN_HORSE:
      return 'radial-gradient(ellipse at 24% 38%, rgba(224, 112, 46, 0.36) 0%, rgba(74, 34, 18, 0.45) 38%, #120d0c 100%)';
    case M1_SCENE_IDS.CYCLOPS_CAVE:
      return 'radial-gradient(ellipse at 56% 58%, rgba(214, 118, 44, 0.38) 0%, rgba(68, 40, 24, 0.56) 44%, #101114 100%)';
    case M1_SCENE_IDS.CLIFF_DECK:
      return 'radial-gradient(ellipse at 74% 26%, rgba(46, 125, 135, 0.34) 0%, rgba(22, 34, 48, 0.62) 48%, #090c11 100%)';
    case M2_SCENE_IDS.CIRCE_COURTYARD:
      return 'radial-gradient(ellipse at 52% 38%, rgba(216, 150, 58, 0.38) 0%, rgba(92, 62, 28, 0.56) 46%, #14100b 100%)';
    case M2_SCENE_IDS.CIRCE_BANQUET:
      return 'radial-gradient(ellipse at 48% 44%, rgba(235, 174, 72, 0.44) 0%, rgba(110, 64, 22, 0.6) 48%, #160f09 100%)';
    case M2_SCENE_IDS.UNDERWORLD_PIT:
      return 'radial-gradient(ellipse at 50% 68%, rgba(168, 36, 36, 0.38) 0%, rgba(56, 68, 78, 0.58) 42%, #0c1014 100%)';
    case M2_SCENE_IDS.MOTHER_MIST:
      return 'radial-gradient(ellipse at 40% 45%, rgba(184, 194, 212, 0.3) 0%, rgba(44, 52, 64, 0.64) 48%, #0b0e12 100%)';
    case M3_SCENE_IDS.SIREN_MAST:
      return 'radial-gradient(ellipse at 50% 34%, rgba(159, 184, 200, 0.32) 0%, rgba(26, 40, 52, 0.66) 48%, #070a0f 100%)';
    case M3_SCENE_IDS.STRAIT_SCYLLA:
      return 'radial-gradient(ellipse at 32% 62%, rgba(46, 125, 135, 0.34) 0%, rgba(19, 28, 38, 0.72) 48%, #06080c 100%)';
    case M3_SCENE_IDS.ITHACA_GATE:
      return 'radial-gradient(ellipse at 64% 28%, rgba(227, 178, 102, 0.36) 0%, rgba(92, 68, 42, 0.54) 48%, #14110e 100%)';
    case M3_SCENE_IDS.ITHACA_HALL:
      return 'radial-gradient(ellipse at 50% 48%, rgba(200, 96, 52, 0.36) 0%, rgba(76, 40, 26, 0.58) 48%, #120d0c 100%)';
    case M3_SCENE_IDS.OLIVE_BED_DAWN:
      return 'radial-gradient(ellipse at 62% 30%, rgba(242, 208, 138, 0.44) 0%, rgba(146, 126, 86, 0.46) 46%, #1f221d 100%)';
    default:
      return 'radial-gradient(ellipse at 50% 42%, rgba(201, 154, 73, 0.24) 0%, rgba(26, 23, 24, 0.8) 55%, #0d0d10 100%)';
  }
}
