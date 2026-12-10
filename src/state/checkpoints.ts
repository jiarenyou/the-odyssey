import {
  checkpointRecordSchema,
  type CheckpointRecord,
} from '../kernel/schema';
import type { RunState } from '../kernel/types';
import { getDefaultStorage, type StorageLike } from './persistence';

export const CHECKPOINTS_STORAGE_KEY = 'odyssey_v4_checkpoints' as const;
const MAX_STORED_CHECKPOINTS = 12;

function cloneRunState(run: RunState): RunState {
  return JSON.parse(JSON.stringify(run)) as RunState;
}

/**
 * 幕内检查点管理器（内存 + 本地持久双写），用于濒危崩溃或中途岔路一键原地回溯。
 */
export class CheckpointManager {
  private readonly records = new Map<string, CheckpointRecord>();
  private readonly order: string[] = [];
  private readonly storage: StorageLike;

  constructor(storage?: StorageLike) {
    this.storage = storage ?? getDefaultStorage();
    this.hydrateFromStorage();
  }

  private hydrateFromStorage(): void {
    try {
      const raw = this.storage.getItem(CHECKPOINTS_STORAGE_KEY);
      if (!raw) return;
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;

      for (const item of parsed) {
        const validated = checkpointRecordSchema.safeParse(item);
        if (validated.success) {
          this.records.set(validated.data.id, validated.data);
          if (!this.order.includes(validated.data.id)) {
            this.order.push(validated.data.id);
          }
        }
      }
    } catch {
      // Ignore corrupted checkpoint cache
    }
  }

  private flushToStorage(): void {
    try {
      const list: CheckpointRecord[] = [];
      for (const id of this.order) {
        const rec = this.records.get(id);
        if (rec) list.push(rec);
      }
      this.storage.setItem(CHECKPOINTS_STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Non-fatal: in-memory checkpoints remain intact
    }
  }

  saveCheckpoint(
    id: string,
    run: RunState,
    savedAt: number = Date.now(),
  ): CheckpointRecord {
    const snapshot: CheckpointRecord = {
      id,
      savedAt,
      sceneId: run.sceneId,
      run: {
        ...cloneRunState(run),
        lastCheckpointId: id,
      },
    };

    this.records.set(id, snapshot);
    const existingIdx = this.order.indexOf(id);
    if (existingIdx !== -1) {
      this.order.splice(existingIdx, 1);
    }
    this.order.push(id);

    while (this.order.length > MAX_STORED_CHECKPOINTS) {
      const oldest = this.order.shift();
      if (oldest) {
        this.records.delete(oldest);
      }
    }

    this.flushToStorage();
    return {
      ...snapshot,
      run: cloneRunState(snapshot.run),
    };
  }

  getCheckpoint(id: string): CheckpointRecord | null {
    const rec = this.records.get(id);
    if (!rec) return null;
    return {
      ...rec,
      run: cloneRunState(rec.run),
    };
  }

  getLatestCheckpoint(): CheckpointRecord | null {
    for (let i = this.order.length - 1; i >= 0; i -= 1) {
      const id = this.order[i];
      const rec = this.records.get(id);
      if (rec) {
        return {
          ...rec,
          run: cloneRunState(rec.run),
        };
      }
    }
    return null;
  }

  listCheckpoints(): CheckpointRecord[] {
    const out: CheckpointRecord[] = [];
    for (const id of this.order) {
      const rec = this.records.get(id);
      if (rec) {
        out.push({
          ...rec,
          run: cloneRunState(rec.run),
        });
      }
    }
    return out;
  }

  clear(): void {
    this.records.clear();
    this.order.length = 0;
    try {
      this.storage.removeItem(CHECKPOINTS_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
}

export const checkpointManager = new CheckpointManager();
