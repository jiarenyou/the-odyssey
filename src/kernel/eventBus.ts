import type { GameEventMap } from './types';

export type EventListener<TPayload> = (payload: TPayload) => void;

/**
 * 零外部依赖的类型安全单向事件总线。
 * 用于内核（Track B）向表现层动效与音频系统（Track C）广播瞬态演出事件。
 */
export class EventBus<TMap extends object = GameEventMap> {
  private readonly listeners = new Map<
    keyof TMap,
    Set<EventListener<unknown>>
  >();

  on<K extends keyof TMap>(
    event: K,
    listener: EventListener<TMap[K]>,
  ): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set<EventListener<unknown>>();
      this.listeners.set(event, set);
    }
    set.add(listener as EventListener<unknown>);
    return () => {
      this.off(event, listener);
    };
  }

  off<K extends keyof TMap>(event: K, listener: EventListener<TMap[K]>): void {
    const set = this.listeners.get(event);
    if (!set) {
      return;
    }
    set.delete(listener as EventListener<unknown>);
    if (set.size === 0) {
      this.listeners.delete(event);
    }
  }

  emit<K extends keyof TMap>(event: K, payload: TMap[K]): void {
    const set = this.listeners.get(event);
    if (!set || set.size === 0) {
      return;
    }
    for (const listener of Array.from(set)) {
      (listener as EventListener<TMap[K]>)(payload);
    }
  }

  clear<K extends keyof TMap>(event?: K): void {
    if (event === undefined) {
      this.listeners.clear();
      return;
    }
    this.listeners.delete(event);
  }
}

export const eventBus = new EventBus<GameEventMap>();
