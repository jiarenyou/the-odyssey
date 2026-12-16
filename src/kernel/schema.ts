import { z } from 'zod';
import {
  ATTRIBUTE_IDS,
  EQUIP_SLOT_IDS,
  SCHEMA_VERSION,
  SKILL_IDS,
} from '../config/constants';

// ============================================================================
// 基础枚举 Schema
// ============================================================================

export const attributeIdSchema = z.enum(ATTRIBUTE_IDS);
export const skillIdSchema = z.enum(SKILL_IDS);
export const equipSlotSchema = z.enum(EQUIP_SLOT_IDS);
export const checkKindSchema = z.enum(['white', 'red']);
export const difficultyTierSchema = z.enum([
  'trivial',
  'easy',
  'medium',
  'challenging',
  'formidable',
  'legendary',
]);
export const dieFaceSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
  z.literal(6),
]);
export const checkModifierSourceSchema = z.enum([
  'clue',
  'item',
  'thought',
  'status',
  'story',
]);
export const diceRollOutcomeSchema = z.enum([
  'crit_success',
  'success',
  'fail',
  'crit_fail',
  'shattered',
]);
export const thoughtStatusSchema = z.enum([
  'discovered',
  'researching',
  'internalized',
  'forgotten',
]);
export const vitalKindSchema = z.enum(['health', 'morale']);
export const hotspotKindSchema = z.enum(['inspect', 'talk', 'travel']);
export const particlePresetSchema = z.enum([
  'embers_smoke',
  'torch_sparks',
  'sea_spray',
  'cold_mist',
  'dust_motes',
  'none',
]);
export const dialogueSpeakerKindSchema = z.enum([
  'narrator',
  'odysseus',
  'npc',
  'skill',
  'system',
]);
export const protagonistFormSchema = z.enum(['war', 'beggar']);

// ============================================================================
// 静态内容配置 Schema（Track D src/content/*.json）
// ============================================================================

export const point2DSchema = z.object({
  x: z.number().finite(),
  y: z.number().finite(),
});

export const cameraFocusSchema = z.object({
  x: z.number().finite().min(0).max(1),
  y: z.number().finite().min(0).max(1),
  zoom: z.number().finite().positive().max(4),
});

const POLYGON_POINT_RE = /^-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?$/;

export const polygonStringSchema = z
  .string()
  .trim()
  .min(1)
  .refine(
    (val) => {
      const tokens = val.split(/\s+/);
      if (tokens.length < 3) {
        return false;
      }
      return tokens.every((token) => POLYGON_POINT_RE.test(token));
    },
    { message: 'polygon must contain at least 3 "x,y" coordinate pairs' },
  );

export const hotspotDefSchema = z.object({
  id: z.string().min(1),
  kind: hotspotKindSchema,
  label: z.string().min(1),
  subtitle: z.string().optional(),
  polygon: polygonStringSchema,
  labelAnchor: point2DSchema,
  focusCamera: cameraFocusSchema,
  inkKnot: z.string().min(1),
  conditionVar: z.string().min(1).nullable().optional(),
  associatedCheckIds: z.array(z.string().min(1)).optional(),
});

export const sceneDefSchema = z.object({
  id: z.string().min(1),
  chapter: z.number().int().min(0),
  chapterLabel: z.string().optional(),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  image: z.string().min(1),
  ambience: z.string().min(1),
  particlePreset: particlePresetSchema,
  defaultCamera: cameraFocusSchema,
  entryKnot: z.string().min(1).optional(),
  hotspots: z.array(hotspotDefSchema),
});

export const skillDefSchema = z.object({
  id: skillIdSchema,
  attribute: attributeIdSchema,
  name: z.string().min(1),
  englishName: z.string().min(1),
  color: z.string().min(1),
  portrait: z.string().min(1),
  tagline: z.string().min(1),
  description: z.string().min(1),
  governsVital: vitalKindSchema.optional(),
});

export const partialSkillModifiersSchema = z
  .record(skillIdSchema, z.number().int())
  .optional()
  .default({});

export const suppliesStateSchema = z.object({
  health: z.number().int().min(0),
  morale: z.number().int().min(0),
});

export const attributeRecordSchema = z.object({
  ares: z.number().int().min(1).max(6),
  metis: z.number().int().min(1).max(6),
  soma: z.number().int().min(1).max(6),
  nostos: z.number().int().min(1).max(6),
});

export const skillRankRecordSchema = z.object({
  authority: z.number().int().min(0).max(12),
  halflife: z.number().int().min(0).max(12),
  rhetoric: z.number().int().min(0).max(12),
  logic: z.number().int().min(0).max(12),
  electrochem: z.number().int().min(0).max(12),
  endurance: z.number().int().min(0).max(12),
  inland: z.number().int().min(0).max(12),
  empathy: z.number().int().min(0).max(12),
});

export const archetypeDefSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  englishName: z.string().optional(),
  tagline: z.string().min(1),
  description: z.string().min(1),
  attributes: attributeRecordSchema,
  skillBonuses: z.record(skillIdSchema, z.number().int()).optional(),
  startingItems: z.array(z.string().min(1)).optional(),
  startingSupplies: suppliesStateSchema.optional(),
  signatureSkill: skillIdSchema,
});

export const itemDefSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  englishName: z.string().optional(),
  slot: equipSlotSchema,
  icon: z.string().min(1),
  description: z.string().min(1),
  flavorText: z.string().optional(),
  skillModifiers: partialSkillModifiersSchema,
  grantsTag: z.string().optional(),
});

export const thoughtDefSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  englishName: z.string().optional(),
  problemText: z.string().min(1),
  solutionText: z.string().min(1),
  stepsRequired: z.number().int().min(1).max(20),
  researchModifiers: partialSkillModifiersSchema,
  internalizedModifiers: partialSkillModifiersSchema,
  effectSummary: z.string().optional(),
  chapter: z.number().int().min(0).optional(),
});

export const checkDynamicModifierRuleSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  delta: z.number().int(),
  source: checkModifierSourceSchema,
  requiresClue: z.string().min(1).optional(),
  requiresEquippedItem: z.string().min(1).optional(),
  requiresInventoryItem: z.string().min(1).optional(),
  requiresThoughtInternalized: z.string().min(1).optional(),
  requiresThoughtResearching: z.string().min(1).optional(),
  requiresFlag: z.string().min(1).optional(),
});

export const activeCheckDefSchema = z.object({
  id: z.string().min(1),
  kind: checkKindSchema,
  skill: skillIdSchema,
  secondarySkill: skillIdSchema.optional(),
  tier: difficultyTierSchema,
  dc: z.number().int().min(2).max(30),
  title: z.string().min(1),
  modifiers: z.array(checkDynamicModifierRuleSchema).default([]),
  shatterOnRoll: z.boolean().optional(),
  bonusPerInternalizedThought: z.number().int().optional(),
  xpOnSuccess: z.number().int().min(0).optional(),
  xpOnFail: z.number().int().min(0).optional(),
});

// ============================================================================
// 运行时与三层持久化状态 Schema（RunState / MetaState / SaveEnvelope）
// ============================================================================

export const checkModifierSchema = z.object({
  id: z.string().min(1),
  label: z.string(),
  delta: z.number().int(),
  source: checkModifierSourceSchema,
});

export const diceRollResultSchema = z.object({
  checkId: z.string().min(1),
  kind: checkKindSchema,
  skill: skillIdSchema,
  die1: dieFaceSchema,
  die2: dieFaceSchema,
  skillLevel: z.number().int(),
  modifiers: z.array(checkModifierSchema),
  total: z.number().int(),
  dc: z.number().int(),
  outcome: diceRollOutcomeSchema,
});

export const thoughtProgressSchema = z.object({
  thoughtId: z.string().min(1),
  status: thoughtStatusSchema,
  stepsDone: z.number().int().min(0),
  stepsRequired: z.number().int().min(1),
});

export const passiveInterjectionMetaSchema = z.object({
  skill: skillIdSchema,
  attribute: attributeIdSchema,
  tier: difficultyTierSchema,
  dc: z.number().int(),
  score: z.number().int(),
  passed: z.boolean(),
  isInverse: z.boolean().optional(),
});

export const dialogueEntryDataSchema = z.object({
  id: z.string().min(1),
  lineId: z.string().optional(),
  speakerKind: dialogueSpeakerKindSchema,
  speakerId: z.string().min(1),
  speakerName: z.string(),
  accentColor: z.string().optional(),
  portrait: z.string().optional(),
  text: z.string(),
  passive: passiveInterjectionMetaSchema.optional(),
  diceResult: diceRollResultSchema.optional(),
  timestamp: z.number(),
  isRead: z.boolean().optional(),
});

export const choiceCheckPreviewSchema = z.object({
  checkId: z.string().min(1),
  kind: checkKindSchema,
  skill: skillIdSchema,
  skillName: z.string(),
  attribute: attributeIdSchema,
  tier: difficultyTierSchema,
  dc: z.number().int(),
  effectiveSkillLevel: z.number().int(),
  modifiers: z.array(checkModifierSchema),
  chancePercent: z.number().int().min(0).max(100),
  isLocked: z.boolean(),
  isUnlockedRetry: z.boolean(),
  lockReason: z.string().optional(),
});

export const choiceOptionViewSchema = z.object({
  index: z.number().int().min(0),
  text: z.string(),
  check: choiceCheckPreviewSchema.optional(),
  disabled: z.boolean().optional(),
  disabledReason: z.string().optional(),
  wasChosen: z.boolean().optional(),
});

export const lockedWhiteCheckSchema = z.object({
  checkId: z.string().min(1),
  skill: skillIdSchema,
  lockedAtSkillLevel: z.number().int(),
  lockedModifierSum: z.number().int(),
  lockedModifierHash: z.string(),
  attempts: z.number().int().min(1),
});

export const presentationStateSchema = z.object({
  objectiveText: z.string(),
  circeStayStage: z.number().int().min(0).max(10),
  corruptedObjectiveText: z.string().nullable().optional(),
  motherEmbraceCount: z.number().int().min(0).max(10).optional(),
  sealedAttribute: attributeIdSchema.nullable().optional(),
  hudShatterLevel: z.number().int().min(0).max(10),
  protagonistForm: protagonistFormSchema.optional(),
  activeDetourId: z.string().nullable().optional(),
  activeEndingId: z.string().nullable().optional(),
  ambienceId: z.string(),
  transitionBanner: z
    .object({
      chapterLabel: z.string(),
      sceneTitle: z.string(),
    })
    .nullable()
    .optional(),
});

export const runStateSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  archetypeId: z.string().min(1),
  inkStateJson: z.string(),
  sceneId: z.string().min(1),
  camera: cameraFocusSchema,
  activeHotspotId: z.string().nullable(),
  attributes: attributeRecordSchema,
  skillRanks: skillRankRecordSchema,
  skillPoints: z.number().int().min(0),
  xp: z.number().int().min(0),
  health: z.number().int().min(0),
  morale: z.number().int().min(0),
  supplies: suppliesStateSchema,
  equipped: z.record(equipSlotSchema, z.string().min(1)).default({}),
  inventory: z.array(z.string().min(1)),
  thoughts: z.record(z.string().min(1), thoughtProgressSchema),
  thoughtSlots: z.array(z.string().min(1)),
  clues: z.array(z.string().min(1)),
  visitedHotspots: z.array(z.string().min(1)),
  lockedWhiteChecks: z.record(z.string().min(1), lockedWhiteCheckSchema),
  dialogueLog: z.array(dialogueEntryDataSchema),
  currentChoices: z.array(choiceOptionViewSchema),
  canContinue: z.boolean(),
  storyFlags: z.record(
    z.string().min(1),
    z.union([z.boolean(), z.number(), z.string()]),
  ),
  lastCheckpointId: z.string().nullable(),
  playTimeSec: z.number().min(0),
  presentation: presentationStateSchema,
});

export const gameSettingsSchema = z.object({
  masterVolume: z.number().min(0).max(1),
  musicVolume: z.number().min(0).max(1),
  ambienceVolume: z.number().min(0).max(1),
  sfxVolume: z.number().min(0).max(1),
  fontScale: z.enum(['sm', 'md', 'lg']),
  calmMode: z.boolean(),
  typewriterSpeed: z.enum(['instant', 'fast', 'normal']),
});

export const metaStateSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  seenLineIds: z.array(z.string()),
  settings: gameSettingsSchema,
  unlockedEndings: z.array(z.string()),
  completedM1: z.boolean(),
  completedM2: z.boolean().optional(),
});

export const saveEnvelopeSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  savedAt: z.number().int().min(0),
  sceneTitle: z.string().optional(),
  chapter: z.number().int().min(0).optional(),
  run: runStateSchema,
});

export const checkpointRecordSchema = z.object({
  id: z.string().min(1),
  savedAt: z.number().int().min(0),
  sceneId: z.string().min(1),
  run: runStateSchema,
});

export type SaveEnvelope = z.infer<typeof saveEnvelopeSchema>;
export type CheckpointRecord = z.infer<typeof checkpointRecordSchema>;
