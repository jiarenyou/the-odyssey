/**
 * 《奥德赛：无名之舟》v4.0 禁词表与文本扫描器（GDD v4.0 §5.2）
 *
 * 严禁东方佛学、禅宗、仙侠修真与古装官场词汇渗入古希腊神话游戏文本与 UI。
 * 供 scripts/lint-content.ts 与单元测试调用。
 */

export const BANNED_WORD_GROUPS = {
  buddhismAndZen: [
    '佛',
    '禅',
    '我执',
    '业力',
    '修行',
    '觉悟',
    '调伏',
    '转识成智',
    '天道',
    '因果',
    '定力',
    '轮回',
    '涅槃',
    '顿悟',
    '菩提',
    '法喜',
    '功德',
    '贪嗔痴',
    '阿赖耶',
    '慈悲为怀',
    '施主',
    '贫僧',
    '老衲',
  ],
  xianxia: [
    '修仙',
    '渡劫',
    '飞升',
    '灵气',
    '金丹',
    '元婴',
    '心魔',
    '道心',
    '仙尊',
    '法宝',
    '真气',
    '内力',
  ],
  ancientCourtAndWuxia: [
    '本官',
    '下官',
    '微臣',
    '臣妾',
    '奴才',
    '朕',
    '圣旨',
    '朝廷',
    '江湖',
    '侠客',
  ],
} as const;

export const BANNED_WORDS: readonly string[] = Array.from(
  new Set([
    ...BANNED_WORD_GROUPS.buddhismAndZen,
    ...BANNED_WORD_GROUPS.xianxia,
    ...BANNED_WORD_GROUPS.ancientCourtAndWuxia,
  ]),
);

/**
 * 扫描文本中命中的禁用词汇（去重，按词表定义顺序返回）。
 */
export function findBannedWords(text: string): string[] {
  if (!text) {
    return [];
  }
  const matched: string[] = [];
  for (const word of BANNED_WORDS) {
    if (text.includes(word)) {
      matched.push(word);
    }
  }
  return matched;
}
