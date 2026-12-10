import { Story } from 'inkjs';
import type { PassiveInterjectionMeta } from '../kernel/types';
import {
  hasSideEffectTags,
  parseLineTags,
  type ParsedLineTags,
  type ParsedPassiveTag,
} from './tagParser';

export interface RawInkChoice {
  index: number;
  text: string;
  tags: string[];
}

export interface InkStepResult {
  text: string;
  rawTags: string[];
  parsedTags: ParsedLineTags;
  passiveMeta?: PassiveInterjectionMeta;
}

export type ExternalFunctionHandler = (...args: unknown[]) => unknown;

/**
 * 去除字符串开头可能存在的 UTF-8 BOM (\uFEFF)，同时兼容字符串与已解析 JSON 对象。
 */
function prepareStoryInput(
  storySource: string | Record<string, unknown>,
): string | Record<string, unknown> {
  if (typeof storySource === 'string') {
    return storySource.replace(/^\uFEFF/, '');
  }
  return storySource;
}

/**
 * `inkjs` 运行时封装（纯 TS，零 React/DOM 依赖）：
 * - 统一管理 Story 生命周期、存档快照（ToJson / LoadJson）与变量安全同步
 * - 自动拦截 `#passive:<skillId>:<dc>` 未通过行并静默跳过继续步进
 */
export class InkBridge {
  private story: Story | null = null;
  private readonly externalHandlers = new Map<string, ExternalFunctionHandler>();

  constructor(storySource?: string | Record<string, unknown> | null) {
    if (storySource) {
      this.loadStory(storySource);
    }
  }

  loadStory(storySource: string | Record<string, unknown>): void {
    const normalized = prepareStoryInput(storySource);
    const story =
      typeof normalized === 'string'
        ? new Story(normalized)
        : new Story(normalized);
    story.allowExternalFunctionFallbacks = true;

    for (const [name, handler] of this.externalHandlers.entries()) {
      story.BindExternalFunction(name, handler, true);
    }

    this.story = story;
  }

  isLoaded(): boolean {
    return this.story !== null;
  }

  bindExternalFunction(
    name: string,
    handler: ExternalFunctionHandler,
    lookaheadSafe = true,
  ): void {
    this.externalHandlers.set(name, handler);
    if (this.story) {
      try {
        this.story.UnbindExternalFunction(name);
      } catch {
        // Ignore if not previously bound
      }
      this.story.BindExternalFunction(name, handler, lookaheadSafe);
    }
  }

  reset(): void {
    if (!this.story) return;
    this.story.ResetState();
  }

  toJson(): string {
    if (!this.story) return '';
    return this.story.state.ToJson();
  }

  loadStateJson(stateJson: string): boolean {
    if (!this.story || !stateJson) {
      return false;
    }
    this.story.state.LoadJson(stateJson);
    return true;
  }

  canContinue(): boolean {
    return this.story?.canContinue ?? false;
  }

  hasKnot(knotName: string): boolean {
    if (!this.story || !knotName) return false;
    return this.story.KnotContainerWithName(knotName) !== null;
  }

  choosePath(path: string, resetCallstack = true): void {
    if (!this.story) {
      throw new Error('InkBridge: story not loaded');
    }
    this.story.ChoosePathString(path, resetCallstack);
  }

  chooseChoiceIndex(index: number): void {
    if (!this.story) {
      throw new Error('InkBridge: story not loaded');
    }
    this.story.ChooseChoiceIndex(index);
  }

  getRawChoices(): RawInkChoice[] {
    if (!this.story) return [];
    return this.story.currentChoices.map((choice) => ({
      index: choice.index,
      text: choice.text,
      tags: choice.tags ? [...choice.tags] : [],
    }));
  }

  getErrors(): string[] {
    if (!this.story?.currentErrors) return [];
    return [...this.story.currentErrors];
  }

  hasVariable(name: string): boolean {
    if (!this.story || !name) return false;
    return this.story.variablesState.GlobalVariableExistsWithName(name);
  }

  getVariable(name: string): boolean | number | string | null {
    if (!this.story || !this.hasVariable(name)) {
      return null;
    }
    const val = this.story.variablesState.$(name);
    if (
      typeof val === 'boolean' ||
      typeof val === 'number' ||
      typeof val === 'string'
    ) {
      return val;
    }
    return null;
  }

  /**
   * 仅当 Ink 剧本声明了该全局变量时安全写入，避免未声明变量抛出异常。
   */
  setVariableSafe(name: string, value: boolean | number | string): boolean {
    if (!this.story || !this.hasVariable(name)) {
      return false;
    }
    try {
      this.story.variablesState.$(name, value);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * 读取所有已声明的 Ink 全局标量变量，用于同步回 RunState.storyFlags。
   */
  readAllGlobalVariables(): Record<string, boolean | number | string> {
    const out: Record<string, boolean | number | string> = {};
    if (!this.story) return out;

    const vs = this.story.variablesState as unknown as {
      _defaultGlobalVariables?: Map<string, unknown>;
      _globalVariables?: Map<string, unknown>;
    };

    const names = new Set<string>();
    if (vs._defaultGlobalVariables instanceof Map) {
      for (const key of vs._defaultGlobalVariables.keys()) {
        names.add(key);
      }
    }
    if (vs._globalVariables instanceof Map) {
      for (const key of vs._globalVariables.keys()) {
        names.add(key);
      }
    }

    for (const name of names) {
      const value = this.getVariable(name);
      if (value !== null) {
        out[name] = value;
      }
    }
    return out;
  }

  /**
   * 步进至下一条可见文本或含副作用标签的行：
   * - 若遇到 `#passive:<skillId>:<dc>` 且未通过被动检定，静默跳过并自动继续步进。
   * - 若遇到纯空行且无任何副作用标签，自动跳过。
   */
  stepNextVisibleLine(
    evalPassive: (passive: ParsedPassiveTag) => PassiveInterjectionMeta,
  ): InkStepResult | null {
    if (!this.story) {
      return null;
    }

    let guard = 0;
    const MAX_STEPS = 200;

    while (this.story.canContinue && guard < MAX_STEPS) {
      guard += 1;
      const rawText = this.story.Continue() ?? '';
      const text = rawText.trim();
      const rawTags = this.story.currentTags ? [...this.story.currentTags] : [];
      const parsedTags = parseLineTags(rawTags);

      if (parsedTags.passive) {
        const passiveMeta = evalPassive(parsedTags.passive);
        if (!passiveMeta.passed) {
          // 未通过被动检定：静默跳过该行与该行副作用，继续步进
          continue;
        }
        return {
          text,
          rawTags,
          parsedTags,
          passiveMeta,
        };
      }

      if (text.length === 0 && !hasSideEffectTags(parsedTags)) {
        continue;
      }

      return {
        text,
        rawTags,
        parsedTags,
      };
    }

    return null;
  }
}
