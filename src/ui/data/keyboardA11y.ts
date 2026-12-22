import { useEffect, type RefObject } from 'react';

const FOCUSABLE_SELECTOR = [
  'button:not([disabled]):not([tabindex="-1"])',
  'a[href]:not([tabindex="-1"])',
  'input:not([disabled]):not([tabindex="-1"])',
  'select:not([disabled]):not([tabindex="-1"])',
  'textarea:not([disabled]):not([tabindex="-1"])',
  '[tabindex]:not([tabindex="-1"]):not([disabled])',
].join(', ');

/**
 * 在环形列表中按 delta (+1 / -1) 推进键盘索引：
 * - 当当前无焦点（currentIndex < 0）时，正向选首项 (0)，反向选末项 (length - 1)；
 * - 列表为空返回 -1。
 */
export function getNextCircularIndex(
  currentIndex: number,
  length: number,
  delta: 1 | -1,
): number {
  if (length <= 0) {
    return -1;
  }
  if (currentIndex < 0 || currentIndex >= length) {
    return delta === 1 ? 0 : length - 1;
  }
  return (currentIndex + delta + length) % length;
}

/**
 * 判断事件目标是否为文本/表单输入控件，避免全局快捷键干扰输入。
 */
export function isEditableKeyboardTarget(target: EventTarget | null): boolean {
  if (typeof HTMLElement === 'undefined' || !(target instanceof HTMLElement)) {
    return false;
  }
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

/**
 * 获取弹窗/抽屉内所有可见且可聚焦的交互控件（按 DOM 顺序）。
 */
export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const candidates = Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  );
  return candidates.filter((el) => {
    if (el.getAttribute('aria-hidden') === 'true') return false;
    const style =
      typeof window !== 'undefined' ? window.getComputedStyle(el) : null;
    if (style && (style.display === 'none' || style.visibility === 'hidden')) {
      return false;
    }
    return true;
  });
}

/**
 * 模态抽屉 / 弹窗焦点陷阱与自动归位 Hook：
 * - 打开时将焦点平滑移入弹窗首个可聚焦控件（或面板自身）；
 * - 允许 Tab / Shift+Tab 在弹窗内循环切换按钮与滑块，绝不逃逸到背景舞台或地址栏；
 * - 关闭时将焦点归还给打开前触发的按钮。
 */
export function useDialogFocusTrap(
  containerRef: RefObject<HTMLElement | null>,
  active = true,
): void {
  useEffect(() => {
    if (!active) {
      return undefined;
    }
    const container = containerRef.current;
    if (!container) {
      return undefined;
    }

    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const focusables = getFocusableElements(container);
    if (focusables.length > 0) {
      focusables[0].focus({ preventScroll: true });
    } else {
      container.focus({ preventScroll: true });
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') {
        return;
      }
      const items = getFocusableElements(container);
      if (items.length === 0) {
        e.preventDefault();
        container.focus({ preventScroll: true });
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const activeEl = document.activeElement as HTMLElement | null;

      if (e.shiftKey) {
        if (!activeEl || activeEl === first || !container.contains(activeEl)) {
          e.preventDefault();
          last.focus();
        }
      } else if (!activeEl || activeEl === last || !container.contains(activeEl)) {
        e.preventDefault();
        first.focus();
      }
    };

    container.addEventListener('keydown', onKeyDown);
    return () => {
      container.removeEventListener('keydown', onKeyDown);
      if (previousFocus && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [containerRef, active]);
}
