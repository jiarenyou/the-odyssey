import { useEffect, useState } from 'react';
import { DIFFICULTY_TIERS } from '../../config/constants';
import { getDiceOutcomePresentation } from '../../feel/diceAnimator';
import type { DialogueEntryData, GameSettings, SkillId } from '../../kernel/types';
import {
  resolveSpeakerPortrait,
  uiContentCatalog,
} from '../data/uiContentCatalog';

interface DialogueEntryProps {
  entry: DialogueEntryData;
  isLatest: boolean;
  typewriterSpeed: GameSettings['typewriterSpeed'];
  calmMode: boolean;
}

const CHARS_PER_SEC: Record<GameSettings['typewriterSpeed'], number> = {
  instant: 0,
  fast: 110,
  normal: 56,
};

function TypewriterText({
  text,
  active,
  speed,
  calmMode,
}: {
  text: string;
  active: boolean;
  speed: GameSettings['typewriterSpeed'];
  calmMode: boolean;
}) {
  const cps = calmMode || !active ? 0 : CHARS_PER_SEC[speed];
  const [visibleCount, setVisibleCount] = useState<number>(() =>
    cps === 0 ? text.length : 0,
  );

  useEffect(() => {
    if (cps === 0) {
      setVisibleCount(text.length);
      return;
    }
    setVisibleCount(0);
    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsedSec = (now - startTime) / 1000;
      const count = Math.min(text.length, Math.floor(elapsedSec * cps) + 1);
      setVisibleCount(count);
      if (count < text.length) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [text, cps]);

  if (visibleCount >= text.length) {
    return <p className="dialogue-text">{text}</p>;
  }

  // 遵循 visual-novel Pattern 1：整段排版一次决定，剩余文字占位不可见，绝不换行跳动
  return (
    <p
      className="dialogue-text"
      onClick={() => setVisibleCount(text.length)}
      title="点击立即显示全文"
    >
      <span>{text.slice(0, visibleCount)}</span>
      <span style={{ visibility: 'hidden' }}>{text.slice(visibleCount)}</span>
    </p>
  );
}

export function DialogueEntry({
  entry,
  isLatest,
  typewriterSpeed,
  calmMode,
}: DialogueEntryProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const portraitUrl = resolveSpeakerPortrait(
    entry.speakerKind,
    entry.speakerId,
    entry.portrait,
  );

  const isRead = Boolean(entry.isRead) && !isLatest;
  const readClass = isRead ? ' dialogue-entry--read' : '';

  // 1. 系统提示段落
  if (entry.speakerKind === 'system') {
    return (
      <article className={`dialogue-entry dialogue-entry--system${readClass}`}>
        <div>{entry.text}</div>
        {entry.diceResult && <InlineRollSummary entry={entry} />}
      </article>
    );
  }

  // 2. 旁白段落
  if (entry.speakerKind === 'narrator') {
    return (
      <article className={`dialogue-entry dialogue-entry--narrator${readClass}`}>
        <TypewriterText
          text={entry.text}
          active={isLatest}
          speed={typewriterSpeed}
          calmMode={calmMode}
        />
        {entry.diceResult && <InlineRollSummary entry={entry} />}
      </article>
    );
  }

  // 3. 8 大技能人格【被动检定插嘴卡】（《极乐迪斯科》灵魂表现）
  if (entry.speakerKind === 'skill') {
    const skillId = (entry.passive?.skill ?? entry.speakerId) as SkillId;
    const skillDef = uiContentCatalog.skills[skillId];
    const accent = entry.accentColor ?? skillDef?.color ?? '#c99a49';
    const isInverse = Boolean(entry.passive?.isInverse);
    const tierMeta = entry.passive ? DIFFICULTY_TIERS[entry.passive.tier] : null;
    const badgeText = entry.passive
      ? `${skillDef?.name ?? entry.speakerName} · ${tierMeta?.label ?? entry.passive.tier} - ${
          isInverse ? '冲动插嘴' : entry.passive.passed ? '成功' : '低语'
        }`
      : `${skillDef?.name ?? entry.speakerName} · 内心声部`;

    return (
      <article
        className={`dialogue-entry dialogue-entry--skill${
          isInverse ? ' dialogue-entry--skill-inverse' : ''
        }${readClass}`}
        style={{ ['--skill-accent' as string]: accent }}
      >
        <div className="skill-interjection-portrait">
          {!imgFailed && portraitUrl ? (
            <img
              src={portraitUrl}
              alt={`${skillDef?.name ?? entry.speakerName} 人格肖像`}
              decoding="async"
              loading={isLatest ? 'eager' : 'lazy'}
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div
              className="dialogue-portrait-mini-fallback"
              style={{
                background: `radial-gradient(circle at 35% 30%, ${accent}66, #111115 80%)`,
                color: accent,
              }}
            >
              {(skillDef?.name ?? entry.speakerName).slice(0, 2)}
            </div>
          )}
        </div>

        <div className="dialogue-body">
          <div className="skill-interjection-header">
            <span className="skill-interjection-name">
              {(skillDef?.name ?? entry.speakerName).toUpperCase()}
            </span>
            <span
              className={`skill-passive-badge${
                isInverse ? ' skill-passive-badge--inverse' : ''
              }`}
            >
              [{badgeText}]
            </span>
          </div>
          <TypewriterText
            text={entry.text}
            active={isLatest}
            speed={typewriterSpeed}
            calmMode={calmMode}
          />
          {entry.diceResult && <InlineRollSummary entry={entry} />}
        </div>
      </article>
    );
  }

  // 4. 主角奥德修斯 / NPC 角色对话段落
  const accent =
    entry.accentColor ??
    (entry.speakerKind === 'odysseus' ? '#e3a857' : '#c9b79c');

  return (
    <article className={`dialogue-entry dialogue-entry--character${readClass}`}>
      <div
        className="dialogue-portrait-mini"
        style={{ borderColor: `${accent}88` }}
      >
        {!imgFailed && portraitUrl ? (
          <img
            src={portraitUrl}
            alt={`${entry.speakerName} 肖像`}
            decoding="async"
            loading={isLatest ? 'eager' : 'lazy'}
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div
            className="dialogue-portrait-mini-fallback"
            style={{
              background: `linear-gradient(160deg, ${accent}44, #141317)`,
              color: accent,
            }}
          >
            {entry.speakerName.slice(0, 1)}
          </div>
        )}
      </div>

      <div className="dialogue-body">
        <div className="dialogue-speaker-name" style={{ color: accent }}>
          {entry.speakerName}
        </div>
        <TypewriterText
          text={entry.text}
          active={isLatest}
          speed={typewriterSpeed}
          calmMode={calmMode}
        />
        {entry.diceResult && <InlineRollSummary entry={entry} />}
      </div>
    </article>
  );
}

function InlineRollSummary({ entry }: { entry: DialogueEntryData }) {
  if (!entry.diceResult) return null;
  const r = entry.diceResult;
  const outcome = getDiceOutcomePresentation(r.outcome);
  const skillName = uiContentCatalog.skills[r.skill]?.name ?? r.skill;
  const modSum = r.modifiers.reduce((s, m) => s + m.delta, 0);
  const modText = modSum === 0 ? '' : modSum > 0 ? ` + ${modSum}` : ` - ${Math.abs(modSum)}`;

  return (
    <div className="dialogue-inline-roll">
      <span>
        {r.kind === 'red' ? '红骰' : '白骰'} · {skillName}：
        {r.outcome === 'shattered'
          ? '碎裂'
          : `${r.die1}+${r.die2}${r.skillLevel >= 0 ? `+${r.skillLevel}` : `-${Math.abs(r.skillLevel)}`}${modText} = ${r.total} (DC ${r.dc})`}
      </span>
      <span
        className="dialogue-inline-roll-outcome"
        style={{ color: outcome.color }}
      >
        {outcome.label}
      </span>
    </div>
  );
}
