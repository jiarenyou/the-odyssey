import { audioEngine } from '../../audio/AudioEngine';
import {
  M2_THOUGHT_IDS,
  SCENE_IMAGE_PATHS,
  SKILL_IDS,
} from '../../config/constants';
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

export function M2SummaryScreen() {
  const run = useGameStore((s) => s.run);
  const rollbackFromDetour = useGameStore((s) => s.rollbackFromDetour);
  const returnToTitle = useGameStore((s) => s.returnToTitle);
  const setActiveDrawer = useGameStore((s) => s.setActiveDrawer);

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

  const internalizedCount = unlockedThoughts.filter(
    (entry) => entry.progress.status === 'internalized',
  ).length;

  const circeStageFlag =
    typeof run.storyFlags.circe_stay_stage === 'number'
      ? run.storyFlags.circe_stay_stage
      : run.presentation.circeStayStage;
  const stayedLongAtCirce =
    Boolean(run.storyFlags.stayedLong) ||
    Boolean(run.storyFlags.circe_stayed_long) ||
    circeStageFlag >= 2;

  const embraceCount = run.presentation.motherEmbraceCount ?? 0;
  const watchedMotherDepart =
    Boolean(run.storyFlags.letMotherGo) ||
    Boolean(run.storyFlags.watched_mother_leave) ||
    Boolean(run.storyFlags.mother_watched) ||
    Boolean(run.storyFlags.let_mother_go) ||
    Boolean(run.thoughts[M2_THOUGHT_IDS.HALF_SWEATER]);
  const shatteredMother =
    Boolean(run.storyFlags.mother_shattered) ||
    embraceCount >= 4 ||
    Boolean(run.thoughts[M2_THOUGHT_IDS.UNGRASPABLE_ASH]);

  const circeDecisionLabel = stayedLongAtCirce
    ? '曾沉溺温水长宴（留宿过久，付出代价）'
    : '克制诱惑，及时起锚离岛';

  const motherDecisionLabel = watchedMotherDepart
    ? '垂下双手，听完旧事目送母亲离去'
    : shatteredMother
      ? '第四次强行抓取，目睹剪影碎作冷灰'
      : '三次扑空后怀着余寒离开冥岸';

  const bgUrl = resolveAssetUrl(SCENE_IMAGE_PATHS.scene_06_mother_mist);

  return (
    <div className="summary-screen">
      <img
        src={bgUrl}
        alt=""
        className="title-bg-image"
        style={{ opacity: 0.34 }}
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
            color: '#b8c4d6',
            marginBottom: 8,
          }}
        >
          CHAPTER II &amp; III COMPLETE · M2 MILESTONE
        </div>
        <h1
          style={{
            margin: '0 0 8px',
            fontFamily: 'var(--font-serif)',
            fontSize: 32,
            color: 'var(--ink-bright)',
          }}
        >
          第三章终 · 走出冥河冷雾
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
          {watchedMotherDepart
            ? '你穿过喀耳刻蜜糖般的炉火，又在铅灰冥岸停住了徒劳伸出的手。黑帆再次鼓起时，你带着母亲未织完的半截毛衣与先知的箴言，重新把船头对准了活人的海面。'
            : shatteredMother
              ? '从温水长厅到血坑冷雾，你一次次试图凭蛮力抓住正在流逝的一切。指缝间还留着母亲消散后的冷灰，但至少你不再对前路的残酷心存幻想。'
              : '喀耳刻的琥珀夜色与冥河的苍白寒雾都被甩在船尾。盲眼先知指出了归途最后的凶险海峡，而你的八个内心声部，正准备迎接塞壬的歌声。'}
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 16,
            marginBottom: 22,
          }}
        >
          {/* 角色成长与中段关键抉择 */}
          <section
            style={{
              padding: 14,
              background: 'rgba(10, 11, 15, 0.76)',
              border: '1px solid var(--border-bronze)',
            }}
          >
            <div style={{ fontSize: 12, color: 'var(--bronze-bright)', marginBottom: 8 }}>
              中段航程档案 · {archetype?.name ?? '无名船长'}
            </div>
            <div className="check-tooltip-rows">
              <div className="check-tooltip-row">
                <span>喀耳刻之岛抉择</span>
                <strong style={{ color: stayedLongAtCirce ? '#e3a857' : '#8bc4b8' }}>
                  {circeDecisionLabel}
                </strong>
              </div>
              <div className="check-tooltip-row">
                <span>亡母冷雾岸抉择</span>
                <strong style={{ color: watchedMotherDepart ? '#c8c4dc' : '#b599a0' }}>
                  {motherDecisionLabel}
                </strong>
              </div>
              <div className="check-tooltip-row">
                <span>累计经验 / 未用技能点</span>
                <strong>
                  {run.xp} XP · {run.skillPoints} 点
                </strong>
              </div>
              <div className="check-tooltip-row">
                <span>体格 / 定神 / 已内在化思维</span>
                <strong>
                  {run.health} / {run.morale} · {internalizedCount} 枚
                </strong>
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
              background: 'rgba(10, 11, 15, 0.76)',
              border: '1px solid var(--border-bronze)',
            }}
          >
            <div style={{ fontSize: 12, color: 'var(--bronze-bright)', marginBottom: 8 }}>
              思维阁印记（{unlockedThoughts.length}）
            </div>
            {unlockedThoughts.length === 0 ? (
              <div style={{ fontSize: 13, color: 'var(--ink-read)', lineHeight: 1.65 }}>
                尚无凝结的念头。你可以返回冥岸整理行囊与思维阁，或开启新周目重探喀耳刻与冥界的另一条岔路。
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {unlockedThoughts.map(({ progress, def }) => (
                  <div
                    key={progress.thoughtId}
                    style={{
                      padding: '7px 10px',
                      background: 'rgba(255,255,255,0.03)',
                      borderLeft:
                        progress.status === 'internalized'
                          ? '2px solid #9bb6c9'
                          : '2px solid var(--bronze-main)',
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
                        [
                        {progress.status === 'internalized'
                          ? '已内在化'
                          : progress.status === 'researching'
                            ? '思索中'
                            : '待思索'}
                        ]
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
            下一站：第四章《塞壬黑镜海与斯库拉海峡》（M3 里程碑敬请期待）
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
              返回岸边整理存档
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
