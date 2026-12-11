import {
  DEFAULT_SETTINGS,
  META_STORAGE_KEY,
  SAVE_KEY_PREFIX,
  SAVE_SLOT_IDS,
  SCHEMA_VERSION,
} from '../config/constants';
import {
  metaStateSchema,
  saveEnvelopeSchema,
  type SaveEnvelope,
} from '../kernel/schema';
import type {
  MetaState,
  RunState,
  SaveSlotId,
  SaveSlotMeta,
} from '../kernel/types';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export class MemoryStorage implements StorageLike {
  private readonly store = new Map<string, string>();

  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }
}

const fallbackMemoryStorage = new MemoryStorage();

export function getDefaultStorage(): StorageLike {
  try {
    if (
      typeof globalThis !== 'undefined' &&
      'localStorage' in globalThis &&
      globalThis.localStorage
    ) {
      return globalThis.localStorage;
    }
  } catch {
    // Restricted storage environment: fall back to in-memory storage
  }
  return fallbackMemoryStorage;
}

export function getSlotPrimaryKey(slotId: SaveSlotId): string {
  return `${SAVE_KEY_PREFIX}${slotId}`;
}

export function getSlotBackupKey(slotId: SaveSlotId): string {
  return `${SAVE_KEY_PREFIX}${slotId}.bak`;
}

export function getMetaPrimaryKey(): string {
  return META_STORAGE_KEY;
}

export function getMetaBackupKey(): string {
  return `${META_STORAGE_KEY}.bak`;
}

export interface SaveResult {
  ok: boolean;
  error?: string;
}

export type LoadSlotFailureReason =
  | 'not_found'
  | 'corrupted'
  | 'future_version'
  | 'unsupported_version';

export type LoadSlotResult =
  | {
      ok: true;
      envelope: SaveEnvelope;
      recoveredFromBackup: boolean;
    }
  | {
      ok: false;
      reason: LoadSlotFailureReason;
      foundVersion?: number;
      message: string;
    };

export interface LoadMetaResult {
  meta: MetaState;
  recoveredFromBackup: boolean;
  refusedFutureVersion?: number;
}

type EnvelopeMigration = (
  data: Record<string, unknown>,
) => Record<string, unknown>;

/**
 * 存档结构版本迁移链（预留给后续 v4 -> v5+ 演进；低于 v4 的历史占位存档视为不兼容旧版）。
 */
const ENVELOPE_MIGRATIONS: Record<number, EnvelopeMigration> = {};

type ParseEnvelopeOutcome =
  | { status: 'ok'; envelope: SaveEnvelope }
  | { status: 'future_version'; version: number }
  | { status: 'unsupported_version'; version: number }
  | { status: 'corrupted' };

function parseSaveEnvelope(raw: string): ParseEnvelopeOutcome {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { status: 'corrupted' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { status: 'corrupted' };
  }

  const record = { ...(parsed as Record<string, unknown>) };
  const rawVersion = record.schemaVersion;
  if (typeof rawVersion !== 'number' || !Number.isInteger(rawVersion)) {
    return { status: 'corrupted' };
  }

  if (rawVersion > SCHEMA_VERSION) {
    return { status: 'future_version', version: rawVersion };
  }

  let version = rawVersion;
  let current = record;
  while (version < SCHEMA_VERSION) {
    const migrate = ENVELOPE_MIGRATIONS[version];
    if (!migrate) {
      return { status: 'unsupported_version', version };
    }
    current = migrate(current);
    version += 1;
    current.schemaVersion = version;
  }

  const validated = saveEnvelopeSchema.safeParse(current);
  if (!validated.success) {
    return { status: 'corrupted' };
  }

  return { status: 'ok', envelope: validated.data };
}

type ParseMetaOutcome =
  | { status: 'ok'; meta: MetaState }
  | { status: 'future_version'; version: number }
  | { status: 'corrupted' };

function parseMetaState(raw: string): ParseMetaOutcome {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { status: 'corrupted' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { status: 'corrupted' };
  }

  const rawVersion = (parsed as Record<string, unknown>).schemaVersion;
  if (typeof rawVersion !== 'number' || !Number.isInteger(rawVersion)) {
    return { status: 'corrupted' };
  }
  if (rawVersion > SCHEMA_VERSION) {
    return { status: 'future_version', version: rawVersion };
  }

  const validated = metaStateSchema.safeParse(parsed);
  if (!validated.success) {
    return { status: 'corrupted' };
  }
  return { status: 'ok', meta: validated.data };
}

export function createDefaultMetaState(): MetaState {
  return {
    schemaVersion: SCHEMA_VERSION,
    seenLineIds: [],
    settings: { ...DEFAULT_SETTINGS },
    unlockedEndings: [],
    completedM1: false,
    completedM2: false,
  };
}

/**
 * 双键容灾持久化适配器（主键 + .bak 备份键，拒绝高于 SCHEMA_VERSION=4 的未来存档）。
 */
export class PersistenceManager {
  private readonly storage: StorageLike;

  constructor(storage?: StorageLike) {
    this.storage = storage ?? getDefaultStorage();
  }

  saveSlot(
    slotId: SaveSlotId,
    run: RunState,
    meta?: { sceneTitle?: string; chapter?: number; savedAt?: number },
  ): SaveResult {
    const envelope: SaveEnvelope = {
      schemaVersion: SCHEMA_VERSION,
      savedAt: meta?.savedAt ?? Date.now(),
      ...(meta?.sceneTitle ? { sceneTitle: meta.sceneTitle } : {}),
      ...(typeof meta?.chapter === 'number' ? { chapter: meta.chapter } : {}),
      run: JSON.parse(JSON.stringify(run)) as RunState,
    };

    const validated = saveEnvelopeSchema.safeParse(envelope);
    if (!validated.success) {
      return {
        ok: false,
        error: `存档数据校验失败：${validated.error.issues[0]?.message ?? 'unknown'}`,
      };
    }

    const primaryKey = getSlotPrimaryKey(slotId);
    const backupKey = getSlotBackupKey(slotId);
    const serialized = JSON.stringify(validated.data);

    try {
      const previous = this.storage.getItem(primaryKey);
      if (previous !== null && parseSaveEnvelope(previous).status === 'ok') {
        this.storage.setItem(backupKey, previous);
      }
      this.storage.setItem(primaryKey, serialized);
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : '存储写入失败',
      };
    }
  }

  loadSlot(slotId: SaveSlotId): LoadSlotResult {
    const primaryKey = getSlotPrimaryKey(slotId);
    const backupKey = getSlotBackupKey(slotId);

    const primaryRaw = this.storage.getItem(primaryKey);
    const backupRaw = this.storage.getItem(backupKey);

    if (primaryRaw === null && backupRaw === null) {
      return {
        ok: false,
        reason: 'not_found',
        message: `存档槽位 ${slotId} 为空。`,
      };
    }

    if (primaryRaw !== null) {
      const primaryOutcome = parseSaveEnvelope(primaryRaw);
      if (primaryOutcome.status === 'ok') {
        return {
          ok: true,
          envelope: primaryOutcome.envelope,
          recoveredFromBackup: false,
        };
      }
      if (primaryOutcome.status === 'future_version') {
        return {
          ok: false,
          reason: 'future_version',
          foundVersion: primaryOutcome.version,
          message: `存档版本 v${primaryOutcome.version} 高于当前客户端支持版本 v${SCHEMA_VERSION}，已拒绝读取以防覆盖。`,
        };
      }
      if (primaryOutcome.status === 'unsupported_version' && backupRaw === null) {
        return {
          ok: false,
          reason: 'unsupported_version',
          foundVersion: primaryOutcome.version,
          message: `存档版本 v${primaryOutcome.version} 不受当前版本迁移链支持。`,
        };
      }
    }

    if (backupRaw !== null) {
      const backupOutcome = parseSaveEnvelope(backupRaw);
      if (backupOutcome.status === 'ok') {
        return {
          ok: true,
          envelope: backupOutcome.envelope,
          recoveredFromBackup: true,
        };
      }
      if (backupOutcome.status === 'future_version') {
        return {
          ok: false,
          reason: 'future_version',
          foundVersion: backupOutcome.version,
          message: `备份存档版本 v${backupOutcome.version} 高于当前客户端支持版本 v${SCHEMA_VERSION}，已拒绝读取。`,
        };
      }
    }

    return {
      ok: false,
      reason: 'corrupted',
      message: `存档槽位 ${slotId} 已损坏且无可用备份。`,
    };
  }

  deleteSlot(slotId: SaveSlotId): boolean {
    const primaryKey = getSlotPrimaryKey(slotId);
    const backupKey = getSlotBackupKey(slotId);
    const existed =
      this.storage.getItem(primaryKey) !== null ||
      this.storage.getItem(backupKey) !== null;
    try {
      this.storage.removeItem(primaryKey);
      this.storage.removeItem(backupKey);
      return existed;
    } catch {
      return false;
    }
  }

  listSlots(): SaveSlotMeta[] {
    return SAVE_SLOT_IDS.map((slotId) => {
      const loaded = this.loadSlot(slotId);
      if (loaded.ok) {
        const { envelope, recoveredFromBackup } = loaded;
        return {
          slotId,
          exists: true,
          schemaVersion: envelope.schemaVersion,
          savedAt: envelope.savedAt,
          sceneId: envelope.run.sceneId,
          sceneTitle: envelope.sceneTitle,
          chapter: envelope.chapter,
          archetypeId: envelope.run.archetypeId,
          playTimeSec: envelope.run.playTimeSec,
          isCorrupted: false,
          recoveredFromBackup,
        };
      }

      if (loaded.reason === 'not_found') {
        return {
          slotId,
          exists: false,
        };
      }

      return {
        slotId,
        exists: true,
        schemaVersion: loaded.foundVersion,
        isCorrupted: true,
      };
    });
  }

  saveMeta(meta: MetaState): SaveResult {
    const validated = metaStateSchema.safeParse(meta);
    if (!validated.success) {
      return {
        ok: false,
        error: `MetaState 校验失败：${validated.error.issues[0]?.message ?? 'unknown'}`,
      };
    }

    const primaryKey = getMetaPrimaryKey();
    const backupKey = getMetaBackupKey();
    const serialized = JSON.stringify(validated.data);

    try {
      const previous = this.storage.getItem(primaryKey);
      if (previous !== null && parseMetaState(previous).status === 'ok') {
        this.storage.setItem(backupKey, previous);
      }
      this.storage.setItem(primaryKey, serialized);
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'MetaState 写入失败',
      };
    }
  }

  loadMeta(): LoadMetaResult {
    const primaryKey = getMetaPrimaryKey();
    const backupKey = getMetaBackupKey();

    const primaryRaw = this.storage.getItem(primaryKey);
    const backupRaw = this.storage.getItem(backupKey);

    if (primaryRaw !== null) {
      const outcome = parseMetaState(primaryRaw);
      if (outcome.status === 'ok') {
        return { meta: outcome.meta, recoveredFromBackup: false };
      }
      if (outcome.status === 'future_version') {
        return {
          meta: createDefaultMetaState(),
          recoveredFromBackup: false,
          refusedFutureVersion: outcome.version,
        };
      }
    }

    if (backupRaw !== null) {
      const outcome = parseMetaState(backupRaw);
      if (outcome.status === 'ok') {
        return { meta: outcome.meta, recoveredFromBackup: true };
      }
    }

    return {
      meta: createDefaultMetaState(),
      recoveredFromBackup: false,
    };
  }
}

export const persistence = new PersistenceManager();
