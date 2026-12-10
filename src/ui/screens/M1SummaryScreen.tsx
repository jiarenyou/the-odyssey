import { audioEngine } from '../../audio/AudioEngine';
import { SCENE_IMAGE_PATHS, SKILL_IDS } from '../../config/constants';
import { useGameStore } from '../../state/store';
import {
  computeAllEffectiveSkills,
  resolveAssetUrl,
  uiContentCatalog,
} from '../data/uiContentCatalog';

export function M1SummaryScreen() {
  const run = useGameStore((s) => s.run);
  const rollbackFromDetour = useGameStore((s) => s.rollbackFromDetour);
  const returnToTitle = useGameStore((s) => s.returnToTitle);
  const setActiveDrawer = useGameStore((s) => s.setActiveDrawer);

  const shoutedName = Boolean(run.storyFlags.shoutedName);
  const archetype = uiContentCatalog.archetypes.find(
    (a) => a.id === run.archetypeId,
  );
  const breakdowns = computeAllEffectiveSkills(run);
  const topSkills = [...SKILL_IDS]
    .sort((a, b) => breakdowns[b].effective - breakdowns[a].effective)
    .slice(0, 4);

  const unlockedThoughts = Object.values(run.thoughts)
    .map((progress) => ({
      progress,
      def: uiContentCatalog.thoughts[progress.thoughtId],
    }))
    .filter((entry) => Boolean(entry.def));

  const bgUrl = resolveAssetUrl(SCENE_IMAGE_PATHS.scene_02_cliff_deck);

  return (
    <div className="summary-screen">
      <img
        src={bgUrl}
        alt=""
        className="title-bg-image"
        style={{ opacity: 0.3 }}
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />
      <div className="title-bg-scrim" />

      <div className="summary-card">
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 12,
            letterSpacing: '0.26em',
            color: 'var(--bronze-bright)',
            marginBottom: 8,
          }}
        >
          CHAPTER I COMPLETE · M1 VERTICAL SLICE
        </div>
        <h1
          style={{
            margin: '0 0 8px',
            fontFamily: 'var(--font-serif)',
            fontSize: 32,
            color: 'var(--ink-bright)',
          }}
        >
          第一章终 · 黑海离岸与思维回响
        </h1>
        <p
          style={{
            margin: '0 0 20px',
            fontFamily: 'var(--font-serif)',
            fontSize: 15,
            lineHeight: 1.8,
            color: 'var(--ink-secondary)',
          }}
        >
          {shoutedName
            ? '你在暴风浪头上喊出了“拉厄耳忒斯之子、破城者奥德修斯”的真名。盲眼巨人的祈祷已沉入海底，波塞冬的浪墙正从远方升起。'
            : '你把屈辱与海盐一并咽回了腹中，没有把真名交给悬崖上的独眼巨人。夜海依旧漆黑，但今夜甲板上的弟兄们都还喘着气。'}
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 16,
            marginBottom: 22,
          }}
        >
          {/* 角色成长概览 */}
          <section
            style={{
              padding: 14,
              background: 'rgba(10, 10, 13, 0.72)',
              border: '1px solid var(--border-bronze)',
            }}
          >
            <div style={{ fontSize: 12, color: 'var(--bronze-bright)', marginBottom: 8 }}>
              航程画像 · {archetype?.name ?? '无名船长'}
            </div>
            <div className="check-tooltip-rows">
              <div className="check-tooltip-row">
                <span>累计经验 / 未用技能点</span>
                <strong>
                  {run.xp} XP · {run.skillPoints} 点
                </strong>
              </div>
              <div className="check-tooltip-row">
                <span>体格 / 定神</span>
                <strong>
                  {run.health} / {run.morale}
                </strong>
              </div>
              <div className="check-tooltip-row">
                <span>已探索场景热点</span>
                <strong>{run.visitedHotspots.length} 处</strong>
              </div>
              <div className="check-tooltip-row">
                <span>行囊器物</span>
                <strong>{run.inventory.length} 件</strong>
              </div>
            </div>

            <div
              style={{
                marginTop: 12,
                paddingTop: 10,
                borderTop: '1px solid var(--border-ink)',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 6,
              }}
            >
              {topSkills.map((skillId) => {
                const def = uiContentCatalog.skills[skillId];
                return (
                  <span
                    key={skillId}
                    className="skill-passive-badge"
                    style={{ borderColor: `${def.color}88`, color: def.color }}
                  >
                    {def.name} {breakdowns[skillId].effective}
                  </span>
                );
              })}
            </div>
          </section>

          {/* 思维阁收获 */}
          <section
            style={{
              padding: 14,
              background: 'rgba(10, 10, 13, 0.72)',
              border: '1px solid var(--border-bronze)',
            }}
          >
            <div style={{ fontSize: 12, color: 'var(--bronze-bright)', marginBottom: 8 }}>
              思维阁印记（{unlockedThoughts.length}）
            </div>
            {unlockedThoughts.length === 0 ? (
              <div style={{ fontSize: 13, color: 'var(--ink-read)', lineHeight: 1.65 }}>
                尚无凝结的念头。你可以返回甲板继续探索，或重选另一种开局人格体验截然不同的八声内战。
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {unlockedThoughts.map(({ progress, def }) => (
                  <div
                    key={progress.thoughtId}
                    style={{
                      padding: '7px 10px',
                      background: 'rgba(255,255,255,0.03)',
                      borderLeft: '2px solid var(--bronze-main)',
                    }}
                  >
                    <div
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: 14,
                        fontWeight: 700,
                        color: 'var(--ink-bright)',
                      }}
                    >
                      {def.name}{' '}
                      <span style={{ fontSize: 11, color: 'var(--bronze-bright)' }}>
                        [{progress.status === 'internalized' ? '已内在化' : progress.status === 'researching' ? '思索中' : '待思索'}]
                      </span>
                    </div>
                    {def.effectSummary && (
                      <div style={{ fontSize: 11.5, color: 'var(--ink-read)', marginTop: 2 }}>
                        {def.effectSummary}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 10,
            paddingTop: 14,
            borderTop: '1px solid var(--border-ink)',
          }}
        >
          <span style={{ fontSize: 12.5, color: 'var(--ink-read)' }}>
            下一站：第二章《喀耳刻之岛》（M2 里程碑敬请期待）
          </span>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="odyssey-btn"
              onClick={() => {
                audioEngine.playSfx('page_turn', 0.85);
                rollbackFromDetour();
                setActiveDrawer('save');
              }}
            >
              返回甲板整理存档
            </button>
            <button
              type="button"
              className="odyssey-btn odyssey-btn--primary"
              onClick={() => {
                audioEngine.playSfx('ui_click', 0.85);
                returnToTitle();
              }}
            >
              重选预设开启新周目
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
