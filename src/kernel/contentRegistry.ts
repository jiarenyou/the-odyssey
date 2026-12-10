/// <reference types="vite/client" />

import {
  DEFAULT_CAMERA,
  DEFAULT_THOUGHT_STEPS,
  ITEM_IMAGE_PATHS,
  M1_ARCHETYPE_IDS,
  M1_ITEM_IDS,
  M1_SCENE_IDS,
  M1_THOUGHT_IDS,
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
  const items: Record<string, ItemDef> =
    Object.keys(loadedItems).length > 0 ? loadedItems : { ...DEFAULT_ITEMS };

  const loadedThoughts = normalizeCollectionById<ThoughtDef>(
    findModuleByBasename(contentModules, 'thoughts.json'),
    ['thoughts'],
  );
  const thoughts: Record<string, ThoughtDef> =
    Object.keys(loadedThoughts).length > 0
      ? loadedThoughts
      : { ...DEFAULT_THOUGHTS };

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
