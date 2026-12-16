import { ATTRIBUTE_IDS, SKILL_IDS } from '../config/constants';
import type {
  AttributeId,
  CheckKind,
  ProtagonistForm,
  ShakeIntensity,
  SkillId,
  VitalKind,
} from '../kernel/types';

export interface ParsedPassiveTag {
  skill: SkillId;
  dc: number;
  isInverse: boolean;
}

export interface ParsedChoiceCheckTag {
  kind: CheckKind;
  checkId: string;
}

export interface ParsedFlagTag {
  key: string;
  value: boolean | number | string;
}

export interface ParsedLineTags {
  lineId?: string;
  speakerId?: string;
  passive?: ParsedPassiveTag;
  sceneId?: string;
  cameraTarget?: string;
  objectiveText?: string;
  circeStage?: number;
  corruptObjective?: string | null;
  vitalRestoreAll: boolean;
  motherEmbrace?: number;
  sealAttr?: AttributeId | null;
  hudShatter?: number;
  protagonistForm?: ProtagonistForm;
  clues: string[];
  itemsGive: string[];
  itemsEquip: string[];
  suppliesGive: Array<{ kind: VitalKind; amount: number }>;
  thoughtsUnlock: string[];
  vitalsDelta: Array<{ kind: VitalKind; delta: number }>;
  xpGain: number;
  flags: ParsedFlagTag[];
  sfxIds: string[];
  ambienceId?: string;
  shakes: ShakeIntensity[];
  checkpointId?: string;
  detourId?: string;
  m1Complete: boolean;
  m2Complete: boolean;
  endingId?: string;
  unknownTags: string[];
}

const VALID_ATTRIBUTES = new Set<string>(ATTRIBUTE_IDS);
const VALID_SKILLS = new Set<string>(SKILL_IDS);
const VALID_CHECK_KINDS = new Set<string>(['white', 'red']);
const VALID_VITALS = new Set<string>(['health', 'morale']);
const VALID_SHAKES = new Set<string>(['light', 'medium', 'heavy']);
const VALID_PROTAGONIST_FORMS = new Set<string>(['war', 'beggar']);

const INLINE_CHECK_TAG_RE = /#check:(white|red):([A-Za-z0-9_-]+)/;

export function parseFlagValue(raw: string): boolean | number | string {
  const trimmed = raw.trim();
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (/^-?\d+(?:\.\d+)?$/.test(trimmed)) {
    const num = Number(trimmed);
    if (Number.isFinite(num)) {
      return num;
    }
  }
  return trimmed;
}

export function createEmptyParsedLineTags(): ParsedLineTags {
  return {
    vitalRestoreAll: false,
    clues: [],
    itemsGive: [],
    itemsEquip: [],
    suppliesGive: [],
    thoughtsUnlock: [],
    vitalsDelta: [],
    xpGain: 0,
    flags: [],
    sfxIds: [],
    shakes: [],
    m1Complete: false,
    m2Complete: false,
    unknownTags: [],
  };
}

/**
 * 解析单行 Ink 产出的全部白名单 Tag。
 */
export function parseLineTags(
  rawTags: readonly string[] | null | undefined,
): ParsedLineTags {
  const result = createEmptyParsedLineTags();
  if (!rawTags || rawTags.length === 0) {
    return result;
  }

  for (const raw of rawTags) {
    const tag = raw.trim().replace(/^#/, '');
    if (!tag) continue;

    if (tag === 'm1_complete') {
      result.m1Complete = true;
      continue;
    }

    if (tag === 'm2_complete') {
      result.m2Complete = true;
      continue;
    }

    if (tag === 'corrupt_objective') {
      result.corruptObjective = null;
      continue;
    }

    if (tag === 'seal_attr') {
      result.sealAttr = null;
      continue;
    }

    const firstColon = tag.indexOf(':');
    if (firstColon === -1) {
      result.unknownTags.push(tag);
      continue;
    }

    const prefix = tag.slice(0, firstColon).trim();
    const rest = tag.slice(firstColon + 1).trim();

    switch (prefix) {
      case 'id': {
        if (rest) result.lineId = rest;
        break;
      }
      case 'spk': {
        if (rest) result.speakerId = rest;
        break;
      }
      case 'passive': {
        const parts = rest.split(':').map((p) => p.trim());
        const [skillRaw, dcRaw, modeRaw] = parts;
        const dc = Number(dcRaw);
        if (
          skillRaw &&
          VALID_SKILLS.has(skillRaw) &&
          Number.isFinite(dc) &&
          Number.isInteger(dc)
        ) {
          result.passive = {
            skill: skillRaw as SkillId,
            dc,
            isInverse: modeRaw === 'inverse',
          };
        } else {
          result.unknownTags.push(tag);
        }
        break;
      }
      case 'scene': {
        if (rest) result.sceneId = rest;
        break;
      }
      case 'cam': {
        if (rest) result.cameraTarget = rest;
        break;
      }
      case 'objective': {
        if (rest) result.objectiveText = rest;
        break;
      }
      case 'circe_stage': {
        const stage = Number(rest);
        if (
          rest.length > 0 &&
          Number.isFinite(stage) &&
          Number.isInteger(stage) &&
          stage >= 0 &&
          stage <= 5
        ) {
          result.circeStage = stage;
        } else {
          result.unknownTags.push(tag);
        }
        break;
      }
      case 'corrupt_objective': {
        if (!rest || rest.toLowerCase() === 'clear') {
          result.corruptObjective = null;
        } else {
          result.corruptObjective = rest;
        }
        break;
      }
      case 'mother_embrace': {
        const count = Number(rest);
        if (
          rest.length > 0 &&
          Number.isFinite(count) &&
          Number.isInteger(count) &&
          count >= 0 &&
          count <= 4
        ) {
          result.motherEmbrace = count;
        } else {
          result.unknownTags.push(tag);
        }
        break;
      }
      case 'seal_attr': {
        const lower = rest.toLowerCase();
        if (!lower || lower === 'clear') {
          result.sealAttr = null;
        } else if (VALID_ATTRIBUTES.has(lower)) {
          result.sealAttr = lower as AttributeId;
        } else {
          result.unknownTags.push(tag);
        }
        break;
      }
      case 'hud_shatter': {
        const level = Number(rest);
        if (
          rest.length > 0 &&
          Number.isFinite(level) &&
          Number.isInteger(level) &&
          level >= 0 &&
          level <= 4
        ) {
          result.hudShatter = level;
        } else {
          result.unknownTags.push(tag);
        }
        break;
      }
      case 'protagonist': {
        const form = rest.toLowerCase();
        if (VALID_PROTAGONIST_FORMS.has(form)) {
          result.protagonistForm = form as ProtagonistForm;
        } else {
          result.unknownTags.push(tag);
        }
        break;
      }
      case 'clue': {
        if (rest && !result.clues.includes(rest)) {
          result.clues.push(rest);
        }
        break;
      }
      case 'item': {
        const parts = rest.split(':').map((p) => p.trim());
        const [action, itemId] = parts;
        if (action === 'give' && itemId) {
          if (!result.itemsGive.includes(itemId)) {
            result.itemsGive.push(itemId);
          }
        } else if (action === 'equip' && itemId) {
          if (!result.itemsEquip.includes(itemId)) {
            result.itemsEquip.push(itemId);
          }
        } else {
          result.unknownTags.push(tag);
        }
        break;
      }
      case 'supply': {
        const parts = rest.split(':').map((p) => p.trim());
        const [action, kindRaw, amountRaw] = parts;
        const amount = Number(amountRaw);
        if (
          action === 'give' &&
          kindRaw &&
          VALID_VITALS.has(kindRaw) &&
          Number.isFinite(amount)
        ) {
          result.suppliesGive.push({
            kind: kindRaw as VitalKind,
            amount: Math.trunc(amount),
          });
        } else {
          result.unknownTags.push(tag);
        }
        break;
      }
      case 'thought': {
        const parts = rest.split(':').map((p) => p.trim());
        const [action, thoughtId] = parts;
        if (action === 'unlock' && thoughtId) {
          if (!result.thoughtsUnlock.includes(thoughtId)) {
            result.thoughtsUnlock.push(thoughtId);
          }
        } else {
          result.unknownTags.push(tag);
        }
        break;
      }
      case 'vital': {
        const parts = rest.split(':').map((p) => p.trim());
        if (parts[0] === 'restore' && parts[1] === 'all') {
          result.vitalRestoreAll = true;
          break;
        }
        const [kindRaw, deltaRaw] = parts;
        const delta = Number(deltaRaw);
        if (
          kindRaw &&
          VALID_VITALS.has(kindRaw) &&
          Number.isFinite(delta)
        ) {
          result.vitalsDelta.push({
            kind: kindRaw as VitalKind,
            delta: Math.trunc(delta),
          });
        } else {
          result.unknownTags.push(tag);
        }
        break;
      }
      case 'xp': {
        const xp = Number(rest);
        if (Number.isFinite(xp) && xp > 0) {
          result.xpGain += Math.trunc(xp);
        } else {
          result.unknownTags.push(tag);
        }
        break;
      }
      case 'flag': {
        const splitIdx = rest.indexOf(':');
        if (splitIdx > 0) {
          const key = rest.slice(0, splitIdx).trim();
          const valRaw = rest.slice(splitIdx + 1);
          if (key) {
            result.flags.push({ key, value: parseFlagValue(valRaw) });
          }
        } else {
          result.unknownTags.push(tag);
        }
        break;
      }
      case 'sfx': {
        if (rest) result.sfxIds.push(rest);
        break;
      }
      case 'amb': {
        if (rest) result.ambienceId = rest;
        break;
      }
      case 'feel': {
        const parts = rest.split(':').map((p) => p.trim());
        const [effect, intensity] = parts;
        if (
          effect === 'shake' &&
          intensity &&
          VALID_SHAKES.has(intensity)
        ) {
          result.shakes.push(intensity as ShakeIntensity);
        } else {
          result.unknownTags.push(tag);
        }
        break;
      }
      case 'checkpoint': {
        if (rest) result.checkpointId = rest;
        break;
      }
      case 'detour': {
        if (rest) result.detourId = rest;
        break;
      }
      case 'ending': {
        if (rest) result.endingId = rest;
        break;
      }
      default: {
        result.unknownTags.push(tag);
        break;
      }
    }
  }

  return result;
}

/**
 * 判断解析结果是否包含任意会改变游戏状态或演出的副作用 Tag。
 */
export function hasSideEffectTags(parsed: ParsedLineTags): boolean {
  return Boolean(
    parsed.sceneId ||
      parsed.cameraTarget ||
      parsed.objectiveText ||
      parsed.circeStage !== undefined ||
      parsed.corruptObjective !== undefined ||
      parsed.vitalRestoreAll ||
      parsed.motherEmbrace !== undefined ||
      parsed.sealAttr !== undefined ||
      parsed.hudShatter !== undefined ||
      parsed.protagonistForm !== undefined ||
      parsed.clues.length > 0 ||
      parsed.itemsGive.length > 0 ||
      parsed.itemsEquip.length > 0 ||
      parsed.suppliesGive.length > 0 ||
      parsed.thoughtsUnlock.length > 0 ||
      parsed.vitalsDelta.length > 0 ||
      parsed.xpGain > 0 ||
      parsed.flags.length > 0 ||
      parsed.sfxIds.length > 0 ||
      parsed.ambienceId ||
      parsed.shakes.length > 0 ||
      parsed.checkpointId ||
      parsed.detourId ||
      parsed.m1Complete ||
      parsed.m2Complete ||
      parsed.endingId,
  );
}

/**
 * 解析 Ink Choice 上的 `#check:<white|red>:<checkId>` 标签，
 * 并对 choice.text 做安全清理兜底（兼容 inkjs 2.4.0 方括号内标签与文本兜底）。
 */
export function parseChoiceTags(
  rawTags: readonly string[] | null | undefined,
  rawText: string,
): { cleanText: string; check?: ParsedChoiceCheckTag } {
  let check: ParsedChoiceCheckTag | undefined;

  if (rawTags && rawTags.length > 0) {
    for (const raw of rawTags) {
      const tag = raw.trim().replace(/^#/, '');
      if (!tag.startsWith('check:')) continue;
      const parts = tag.split(':').map((p) => p.trim());
      const [, kindRaw, checkId] = parts;
      if (kindRaw && VALID_CHECK_KINDS.has(kindRaw) && checkId) {
        check = { kind: kindRaw as CheckKind, checkId };
        break;
      }
    }
  }

  let cleanText = rawText ?? '';
  const inlineMatch = cleanText.match(INLINE_CHECK_TAG_RE);
  if (inlineMatch) {
    if (!check) {
      check = {
        kind: inlineMatch[1] as CheckKind,
        checkId: inlineMatch[2],
      };
    }
    cleanText = cleanText.replace(INLINE_CHECK_TAG_RE, '');
  }

  cleanText = cleanText.replace(/\s+/g, ' ').trim();
  return check ? { cleanText, check } : { cleanText };
}
