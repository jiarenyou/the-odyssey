import { useEffect, useRef } from 'react';
import { audioEngine } from '../../audio/AudioEngine';
import { useGameStore } from '../../state/store';
import {
  isEditableKeyboardTarget,
  useDialogFocusTrap,
} from '../data/keyboardA11y';

interface DetourCopy {
  eyebrow: string;
  title: string;
  body: string;
  footnote: string;
}

const DETOUR_COPY_MAP: Record<string, DetourCopy> = {
  vital_health_collapse: {
    eyebrow: 'DETOUR · 体格崩溃',
    title: '晕厥于暗礁',
    body: '海盐、淤血与十年征战积攒的疲惫同时压垮了你的双膝。你听见菲隆在远处撕裂喉咙呼喊你的名字，视野却像浸透黑墨的帆布缓缓合拢。',
    footnote: '好在荷马还没有翻过这一页。深吸一口气，回到本幕最近的检查点重新站起。',
  },
  collapse_health: {
    eyebrow: 'DETOUR · 体格崩溃',
    title: '晕厥于暗礁',
    body: '海盐、淤血与十年征战积攒的疲惫同时压垮了你的双膝。你听见菲隆在远处撕裂喉咙呼喊你的名字，视野却像浸透黑墨的帆布缓缓合拢。',
    footnote: '好在荷马还没有翻过这一页。深吸一口气，回到本幕最近的检查点重新站起。',
  },
  vital_morale_collapse: {
    eyebrow: 'DETOUR · 心神溃散',
    title: '无名者的失语',
    body: '脑海里八个声音同时安静下来——不是和解，而是彻底放弃了争辩。你忽然记不起伊塔卡石阶的触感，也记不起自己为何还要挥桨。',
    footnote: '归途允许短暂的迷失，却不允许永久沉没。回溯至最近检查点，拾回你的定神。',
  },
  collapse_morale: {
    eyebrow: 'DETOUR · 心神溃散',
    title: '无名者的失语',
    body: '脑海里八个声音同时安静下来——不是和解，而是彻底放弃了争辩。你忽然记不起伊塔卡石阶的触感，也记不起自己为何还要挥桨。',
    footnote: '归途允许短暂的迷失，却不允许永久沉没。回溯至最近检查点，拾回你的定神。',
  },
  turned_to_pig: {
    eyebrow: 'DETOUR · 中途岔路',
    title: '变猪的王',
    body: '蜜酒滑入喉咙的瞬间，青铜护腕松脱滚落。你趴在温暖的泥地里，忽然觉得不用再背负特洛伊的债，也不必再去见任何人的眼睛。',
    footnote: '这是一条绝妙却不属于奥德修斯的岔路。点击下方回到举杯之前的检查点。',
  },
  happy_pig: {
    eyebrow: 'DETOUR · 中途岔路',
    title: '快乐的猪',
    body: '三百六十五个温暖的黄昏过去，窗外铁锚早已生满厚厚的藤壶。你把归乡二字忘了干干净净。',
    footnote: '在蜜糖彻底吞没记忆之前，回溯至最近的检查点吧。',
  },
  white_bone_reef: {
    eyebrow: 'DETOUR · 第 4 章塞壬海岔路',
    title: '白骨礁上的听众',
    body: '麻绳终于被你扯断。你跃过船舷扑向那面黑铜镜般的海水——歌声把你二十年来所有未竟的悔恨都唱成了温柔的摇篮曲，直到白骨礁冰冷的暗齿轻轻吻住你的额头。',
    footnote: '塞壬从不撒谎，她们只是用真相让人停下船桨。回溯至桅杆立誓检查点，重新攥紧缰绳。',
  },
  all_knowing_hubris: {
    eyebrow: 'DETOUR · 第 4 章海峡岔路',
    title: '全能的傲慢',
    body: '你拒绝承认骰骨已碎、拒绝承认凡人的算计也有尽头，猛扳舵柄硬闯左舷卡律布狄斯大漩涡。黑水合拢的一瞬，整艘海船连同你关于“全员生还”的执念一起沉入海底深渊。',
    footnote: '此处本就无解，你不是神。回溯至海峡指挥台检查点，以凡人之身直面那道残酷的取舍。',
  },
};

export function CollapseDetourModal() {
  const run = useGameStore((s) => s.run);
  const rollbackFromDetour = useGameStore((s) => s.rollbackFromDetour);
  const returnToTitle = useGameStore((s) => s.returnToTitle);
  const cardRef = useRef<HTMLDivElement | null>(null);
  useDialogFocusTrap(cardRef, true);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat || isEditableKeyboardTarget(e.target)) {
        return;
      }
      if (e.target instanceof HTMLButtonElement) {
        return;
      }
      e.preventDefault();
      audioEngine.playSfx('page_turn', 0.9);
      rollbackFromDetour();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [rollbackFromDetour]);

  const detourId = run.presentation.activeDetourId ?? (
    run.health <= 0 ? 'vital_health_collapse' : 'vital_morale_collapse'
  );

  const copy: DetourCopy = DETOUR_COPY_MAP[detourId] ?? {
    eyebrow: 'DETOUR · 航线偏离',
    title: '潮水吞没了这一瞬',
    body: '你在这段风浪中耗尽了最后的筹码，船身在黑浪里打横倾覆。但海神的故事还留着一次回溯的余地。',
    footnote: '回溯至本幕最近检查点，带上你已看清的教训继续前行。',
  };

  return (
    <div className="summary-screen" role="dialog" aria-modal="true" aria-label={copy.title}>
      <div
        ref={cardRef}
        tabIndex={-1}
        className="summary-card"
        style={{ maxWidth: 620 }}
      >
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 12,
            letterSpacing: '0.24em',
            color: 'var(--attr-ares)',
            marginBottom: 10,
          }}
        >
          {copy.eyebrow}
        </div>
        <h1
          style={{
            margin: '0 0 16px',
            fontFamily: 'var(--font-serif)',
            fontSize: 32,
            color: 'var(--ink-bright)',
          }}
        >
          {copy.title}
        </h1>
        <p
          style={{
            margin: '0 0 16px',
            fontFamily: 'var(--font-serif)',
            fontSize: 16,
            lineHeight: 1.85,
            color: 'var(--ink-primary)',
          }}
        >
          {copy.body}
        </p>
        <p
          style={{
            margin: '0 0 26px',
            paddingLeft: 12,
            borderLeft: '2px solid var(--bronze-dim)',
            fontFamily: 'var(--font-serif)',
            fontSize: 13.5,
            lineHeight: 1.7,
            color: 'var(--ink-read)',
          }}
        >
          {copy.footnote}
        </p>

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <button
            type="button"
            className="odyssey-btn odyssey-btn--ghost"
            onClick={() => {
              audioEngine.playSfx('ui_click', 0.8);
              returnToTitle();
            }}
          >
            返回标题屏
          </button>
          <button
            type="button"
            className="odyssey-btn odyssey-btn--primary"
            style={{ padding: '10px 22px', fontSize: 14 }}
            onClick={() => {
              audioEngine.playSfx('page_turn', 0.9);
              rollbackFromDetour();
            }}
          >
            回溯至本幕最近检查点 ↺ (Enter)
          </button>
        </div>
      </div>
    </div>
  );
}
