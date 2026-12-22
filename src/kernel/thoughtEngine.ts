import { DEFAULT_THOUGHT_STEPS, MAX_THOUGHT_SLOTS } from '../config/constants';
import { clampVitalsToMax } from './characterEngine';
import type { ContentBundle } from './contentRegistry';
import type { RunState, ThoughtProgress } from './types';

export interface NewlyInternalizedThought {
  thoughtId: string;
  name: string;
}

/**
 * 幂等解锁思维阁待思索念头（discovered）。
 */
export function unlockThought(
  run: RunState,
  thoughtId: string,
  content: ContentBundle,
): { run: RunState; unlocked: boolean; name: string } {
  const def = content.thoughts[thoughtId];
  const name = def?.name ?? thoughtId;

  if (!thoughtId || run.thoughts[thoughtId]) {
    return { run, unlocked: false, name };
  }

  const progress: ThoughtProgress = {
    thoughtId,
    status: 'discovered',
    stepsDone: 0,
    stepsRequired: def?.stepsRequired ?? DEFAULT_THOUGHT_STEPS,
  };

  return {
    run: {
      ...run,
      thoughts: {
        ...run.thoughts,
        [thoughtId]: progress,
      },
    },
    unlocked: true,
    name,
  };
}

/**
 * 将已发现（或曾遗忘）的念头置入思维阁开始研究（受 MAX_THOUGHT_SLOTS = 4 限制）。
 */
export function startThoughtResearch(
  run: RunState,
  thoughtId: string,
  content: ContentBundle,
): { run: RunState; started: boolean } {
  const existing = run.thoughts[thoughtId];
  if (!existing) {
    return { run, started: false };
  }
  if (existing.status !== 'discovered' && existing.status !== 'forgotten') {
    return { run, started: false };
  }
  if (
    run.thoughtSlots.length >= MAX_THOUGHT_SLOTS ||
    run.thoughtSlots.includes(thoughtId)
  ) {
    return { run, started: false };
  }

  const nextProgress: ThoughtProgress = {
    ...existing,
    status: 'researching',
    stepsDone: 0,
  };

  const nextRun = clampVitalsToMax(
    {
      ...run,
      thoughts: {
        ...run.thoughts,
        [thoughtId]: nextProgress,
      },
      thoughtSlots: [...run.thoughtSlots, thoughtId],
    },
    content,
  );

  return { run: nextRun, started: true };
}

/**
 * 从思维阁遗忘/移出指定念头以腾出槽位。
 */
export function forgetThought(
  run: RunState,
  thoughtId: string,
  content: ContentBundle,
): { run: RunState; forgotten: boolean } {
  const existing = run.thoughts[thoughtId];
  if (!existing || !run.thoughtSlots.includes(thoughtId)) {
    return { run, forgotten: false };
  }

  const nextRun = clampVitalsToMax(
    {
      ...run,
      thoughts: {
        ...run.thoughts,
        [thoughtId]: {
          ...existing,
          status: 'forgotten',
          stepsDone: 0,
        },
      },
      thoughtSlots: run.thoughtSlots.filter((id) => id !== thoughtId),
    },
    content,
  );

  return { run: nextRun, forgotten: true };
}

/**
 * 每推进一轮有效对话选择或首次调查热点时，推动所有处于 researching 状态的念头前进 steps 步。
 * 满 stepsRequired（默认 4 步）自动完成内在化（internalized）。
 */
export function advanceResearchStep(
  run: RunState,
  content: ContentBundle,
  steps = 1,
): { run: RunState; newlyInternalized: NewlyInternalizedThought[] } {
  if (steps <= 0 || run.thoughtSlots.length === 0) {
    return { run, newlyInternalized: [] };
  }

  let changed = false;
  const nextThoughts: Record<string, ThoughtProgress> = { ...run.thoughts };
  const newlyInternalized: NewlyInternalizedThought[] = [];

  for (const thoughtId of run.thoughtSlots) {
    const progress = nextThoughts[thoughtId];
    if (!progress || progress.status !== 'researching') {
      continue;
    }

    changed = true;
    const nextStepsDone = Math.min(
      progress.stepsRequired,
      progress.stepsDone + steps,
    );

    if (nextStepsDone >= progress.stepsRequired) {
      nextThoughts[thoughtId] = {
        ...progress,
        status: 'internalized',
        stepsDone: progress.stepsRequired,
      };
      newlyInternalized.push({
        thoughtId,
        name: content.thoughts[thoughtId]?.name ?? thoughtId,
      });
    } else {
      nextThoughts[thoughtId] = {
        ...progress,
        stepsDone: nextStepsDone,
      };
    }
  }

  if (!changed) {
    return { run, newlyInternalized: [] };
  }

  const nextRun = clampVitalsToMax(
    {
      ...run,
      thoughts: nextThoughts,
    },
    content,
  );

  return { run: nextRun, newlyInternalized };
}
