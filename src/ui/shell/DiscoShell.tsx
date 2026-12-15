import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { audioEngine } from '../../audio/AudioEngine';
import { ENDING_IDS, M1_SCENE_IDS, M3_SCENE_IDS } from '../../config/constants';
import type { HotspotDef } from '../../kernel/types';
import { useGameStore } from '../../state/store';
import { uiContentCatalog } from '../data/uiContentCatalog';
import { BottomActionBar } from '../hud/BottomActionBar';
import { CharacterDrawer } from '../hud/CharacterDrawer';
import { InventoryDrawer } from '../hud/InventoryDrawer';
import { ProtagonistHud } from '../hud/ProtagonistHud';
import { ThoughtCabinetDrawer } from '../hud/ThoughtCabinetDrawer';
import { EndingScreen } from '../screens/EndingScreen';
import { PauseSaveModal } from '../screens/PauseSaveModal';
import { filterVisibleHotspots } from '../stage/HotspotOverlay';
import { SceneStage } from '../stage/SceneStage';
import { SceneTransition } from '../stage/SceneTransition';
import { DiceRollBanner } from '../tape/DiceRollBanner';
import { NarrativeTape } from '../tape/NarrativeTape';

export function DiscoShell() {
  const run = useGameStore((s) => s.run);
  const meta = useGameStore((s) => s.meta);
  const settings = meta.settings;
  const ephemeral = useGameStore((s) => s.ephemeral);

  const continueStory = useGameStore((s) => s.continueStory);
  const selectChoice = useGameStore((s) => s.selectChoice);
  const interactHotspot = useGameStore((s) => s.interactHotspot);
  const exitHotspotFocus = useGameStore((s) => s.exitHotspotFocus);
  const setTabHighlight = useGameStore((s) => s.setTabHighlight);
  const setHoveredHotspot = useGameStore((s) => s.setHoveredHotspot);
  const setActiveDrawer = useGameStore((s) => s.setActiveDrawer);
  const upgradeSkill = useGameStore((s) => s.upgradeSkill);
  const equipItem = useGameStore((s) => s.equipItem);
  const unequipSlot = useGameStore((s) => s.unequipSlot);
  const startThoughtResearch = useGameStore((s) => s.startThoughtResearch);
  const forgetThought = useGameStore((s) => s.forgetThought);
  const useEmergencySupply = useGameStore((s) => s.useEmergencySupply);
  const resolveVitalCollapse = useGameStore((s) => s.resolveVitalCollapse);
  const saveGame = useGameStore((s) => s.saveGame);
  const loadGame = useGameStore((s) => s.loadGame);
  const deleteSave = useGameStore((s) => s.deleteSave);
  const listSaves = useGameStore((s) => s.listSaves);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const returnToTitle = useGameStore((s) => s.returnToTitle);
  const dismissDiceOverlay = useGameStore((s) => s.dismissDiceOverlay);
  const clearSystemNotice = useGameStore((s) => s.clearSystemNotice);

  const [keyboardFocusId, setKeyboardFocusId] = useState<string | null>(null);
  const [homecomerUnloaded, setHomecomerUnloaded] = useState(false);
  const tabPinnedRef = useRef(false);

  const isEndingMode = ephemeral.screenMode === 'ending';
  const activeEndingId = run.presentation.activeEndingId ?? null;
  const isHomecomerFade =
    isEndingMode && activeEndingId === ENDING_IDS.HOMECOMER;
  const hudShatterLevel = Math.max(
    0,
    Math.min(4, Math.trunc(run.presentation.hudShatterLevel ?? 0)),
  );

  // 《归人》终局 2.5s 淡出完成后彻底卸载深色 UI 面板（无条件重建定时器，100% 兼容 StrictMode）
  useEffect(() => {
    if (!isHomecomerFade) {
      setHomecomerUnloaded(false);
      return undefined;
    }
    setHomecomerUnloaded(false);
    const delayMs = settings.calmMode ? 220 : 2500;
    const timer = window.setTimeout(() => {
      setHomecomerUnloaded(true);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [isHomecomerFade, settings.calmMode]);

  // 九日漂流 HUD 剥落时自动收起被剥落的抽屉（底层数据零丢失）
  useEffect(() => {
    if (
      (hudShatterLevel >= 1 && ephemeral.activeDrawer === 'inventory') ||
      (hudShatterLevel >= 2 &&
        (ephemeral.activeDrawer === 'character' ||
          ephemeral.activeDrawer === 'thoughts'))
    ) {
      setActiveDrawer(null);
    }
  }, [hudShatterLevel, ephemeral.activeDrawer, setActiveDrawer]);

  const scene = useMemo(() => {
    if (isHomecomerFade) {
      const dawnScene = uiContentCatalog.scenes[M3_SCENE_IDS.OLIVE_BED_DAWN];
      if (dawnScene) {
        return dawnScene;
      }
    }
    return (
      uiContentCatalog.scenes[run.sceneId] ??
      uiContentCatalog.scenes[M1_SCENE_IDS.TROJAN_HORSE] ??
      Object.values(uiContentCatalog.scenes)[0]
    );
  }, [run.sceneId, isHomecomerFade]);

  const visibleHotspots = useMemo(
    () => filterVisibleHotspots(scene.hotspots, run.storyFlags),
    [scene.hotspots, run.storyFlags],
  );

  const activeHotspotLabel = useMemo(() => {
    if (!run.activeHotspotId) return null;
    return (
      scene.hotspots.find((h) => h.id === run.activeHotspotId)?.label ?? null
    );
  }, [scene.hotspots, run.activeHotspotId]);

  // 场景切换时清理键盘焦点并同步环境音
  useEffect(() => {
    setKeyboardFocusId(null);
    audioEngine.setAmbience(
      run.presentation.ambienceId || scene.ambience || 'amb_horse_creak',
      900,
    );
  }, [scene.id, scene.ambience, run.presentation.ambienceId]);

  // Toast / System Notice 自动淡出（无条件重建定时器，100% 兼容 React 18 StrictMode）
  const activeNoticeText = ephemeral.systemNotice ?? ephemeral.toastMessage;
  useEffect(() => {
    if (!activeNoticeText) {
      return undefined;
    }
    const timer = window.setTimeout(() => {
      clearSystemNotice();
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [activeNoticeText, clearSystemNotice]);

  const handleSelectHotspot = useCallback(
    (hs: HotspotDef) => {
      setKeyboardFocusId(hs.id);
      interactHotspot(hs.id);
    },
    [interactHotspot],
  );

  // 全局桌面快捷键与无障碍导航（Tab / ←→ / Enter / Esc / Space / 1~9 / C / I / T）
  useEffect(() => {
    const isEditable = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target.isContentEditable
      );
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditable(e.target)) return;

      // 终局模式下屏蔽玩法快捷键，仅保留 Esc 关闭弹窗
      if (isEndingMode) {
        if (e.key === 'Escape' && ephemeral.activeDrawer !== null) {
          e.preventDefault();
          setActiveDrawer(null);
        }
        return;
      }

      // Tab：全场热点高亮扫描（阻止焦点逃逸出画布）
      if (e.key === 'Tab') {
        if (ephemeral.activeDrawer !== null) return;
        e.preventDefault();
        if (!e.repeat) {
          audioEngine.playSfx('tab_scan', 0.75);
          setTabHighlight(true);
        }
        return;
      }

      // Esc：分层栈式退出（抽屉 -> 掷骰浮层 -> 热点推镜 -> 暂停菜单）
      if (e.key === 'Escape') {
        e.preventDefault();
        if (ephemeral.activeDrawer !== null) {
          setActiveDrawer(null);
        } else if (ephemeral.activeDiceRoll !== null) {
          dismissDiceOverlay();
        } else if (run.activeHotspotId !== null) {
          setKeyboardFocusId(null);
          exitHotspotFocus();
        } else {
          setActiveDrawer('save');
        }
        return;
      }

      // 抽屉打开时屏蔽其余场景/选项热键
      if (ephemeral.activeDrawer !== null) {
        return;
      }

      // 方向键 ←/→ 切换可见热点焦点
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        if (visibleHotspots.length === 0) return;
        e.preventDefault();
        const idx = visibleHotspots.findIndex((h) => h.id === keyboardFocusId);
        const delta = e.key === 'ArrowRight' ? 1 : -1;
        const nextIdx =
          idx === -1
            ? 0
            : (idx + delta + visibleHotspots.length) % visibleHotspots.length;
        const nextHs = visibleHotspots[nextIdx];
        setKeyboardFocusId(nextHs.id);
        setHoveredHotspot(nextHs.id);
        return;
      }

      // Enter 激活当前键盘聚焦的热点
      if (
        e.key === 'Enter' &&
        keyboardFocusId &&
        !(document.activeElement instanceof HTMLButtonElement)
      ) {
        const hs = visibleHotspots.find((h) => h.id === keyboardFocusId);
        if (hs) {
          e.preventDefault();
          audioEngine.playSfx('hotspot_click', 0.9);
          handleSelectHotspot(hs);
        }
        return;
      }

      // Space 推进对话
      if (e.code === 'Space' && run.canContinue && !ephemeral.isRollingDice) {
        e.preventDefault();
        audioEngine.playSfx('dialogue_advance', 0.75);
        continueStory();
        return;
      }

      // 数字键 1~9 选择对话分支
      if (
        /^[1-9]$/.test(e.key) &&
        !run.canContinue &&
        !ephemeral.isRollingDice &&
        run.currentChoices.length > 0
      ) {
        const choice = run.currentChoices[Number(e.key) - 1];
        if (choice && !choice.disabled && !choice.check?.isLocked) {
          e.preventDefault();
          audioEngine.playSfx(choice.check ? 'dice_roll' : 'page_turn', 0.85);
          selectChoice(choice.index);
        }
        return;
      }

      // 抽屉快捷键 C / I / T（受第 4 章九日漂流 HUD 剥落阶段约束）
      const lower = e.key.toLowerCase();
      if (lower === 'c' && !e.metaKey && !e.ctrlKey && hudShatterLevel < 2) {
        e.preventDefault();
        setActiveDrawer('character');
      } else if (lower === 'i' && !e.metaKey && !e.ctrlKey && hudShatterLevel < 1) {
        e.preventDefault();
        setActiveDrawer('inventory');
      } else if (lower === 't' && !e.metaKey && !e.ctrlKey && hudShatterLevel < 2) {
        e.preventDefault();
        setActiveDrawer('thoughts');
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Tab' && !tabPinnedRef.current) {
        setTabHighlight(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    isEndingMode,
    hudShatterLevel,
    ephemeral.activeDrawer,
    ephemeral.activeDiceRoll,
    ephemeral.isRollingDice,
    run.activeHotspotId,
    run.canContinue,
    run.currentChoices,
    visibleHotspots,
    keyboardFocusId,
    setTabHighlight,
    setActiveDrawer,
    dismissDiceOverlay,
    exitHotspotFocus,
    setHoveredHotspot,
    handleSelectHotspot,
    continueStory,
    selectChoice,
  ]);

  const objectiveText =
    run.presentation.corruptedObjectiveText || run.presentation.objectiveText;
  const isCorruptedObjective = Boolean(run.presentation.corruptedObjectiveText);
  const circeStage = Math.max(
    0,
    Math.min(5, Math.trunc(run.presentation.circeStayStage ?? 0)),
  );
  const isCorruptedAmberGlow = isCorruptedObjective && circeStage >= 2;
  const circeOpacity = Math.min(0.88, circeStage * 0.175);
  const nonHomecomerEndingClass =
    isEndingMode && !isHomecomerFade && activeEndingId
      ? ` disco-shell--ending-${activeEndingId}`
      : '';

  const handleToggleTabButton = () => {
    const next = !ephemeral.tabHighlight;
    tabPinnedRef.current = next;
    setTabHighlight(next);
  };

  return (
    <main
      className={`disco-shell${
        isHomecomerFade ? ' disco-shell--ending-fade' : ''
      }${homecomerUnloaded ? ' disco-shell--ending-unloaded' : ''}${nonHomecomerEndingClass}`}
    >
      {/* 左侧 72%：2.5D 油画剧场主舞台 + 任务志 + 左下角 HUD（《归人》终局平滑扩展为 100% 全屏） */}
      <section className="disco-stage-column" aria-label="故事画面主舞台">
        <SceneStage
          scene={scene}
          run={run}
          tabHighlight={isEndingMode ? false : ephemeral.tabHighlight}
          hoveredHotspotId={isEndingMode ? null : ephemeral.hoveredHotspotId}
          keyboardFocusId={isEndingMode ? null : keyboardFocusId}
          calmMode={settings.calmMode}
          onSelectHotspot={isEndingMode ? () => {} : handleSelectHotspot}
          onHoverHotspot={isEndingMode ? () => {} : setHoveredHotspot}
          onBackgroundClick={() => {
            if (!isEndingMode && run.activeHotspotId) {
              setKeyboardFocusId(null);
              exitHotspotFocus();
            }
          }}
        />

        {/* 第 2 章喀耳刻温水留宿琥珀滤镜（常驻平滑过渡，0 时透明消退） */}
        <div
          className="disco-circe-amber-overlay"
          style={{
            opacity: circeOpacity,
            ['--circe-warmth' as string]: (circeStage / 5).toFixed(2),
          }}
          aria-hidden="true"
        />

        {/* 濒危抢救边缘心跳警示 */}
        {ephemeral.vitalDanger && !isHomecomerFade && (
          <div
            className={`disco-vital-danger-vignette disco-vital-danger-vignette--${ephemeral.vitalDanger.kind}`}
            aria-hidden="true"
          />
        )}

        {/* 左上悬浮任务志胶囊（《归人》2.5s 淡出卸载后彻底移出） */}
        {!homecomerUnloaded && (
          <div className="stage-top-bar">
            <div
              className={`objective-capsule${
                isCorruptedObjective ? ' objective-capsule--corrupted' : ''
              }${isCorruptedAmberGlow ? ' objective-capsule--corrupted-glow' : ''}${
                hudShatterLevel >= 3 ? ' objective-capsule--shattered' : ''
              }`}
            >
              <div className="objective-meta-row">
                <span className="objective-chapter">
                  {scene.chapterLabel ?? `第 ${scene.chapter} 章`}
                </span>
                <span className="objective-sep">·</span>
                <span className="objective-scene-title">{scene.title}</span>
              </div>
              <p className="objective-text">{objectiveText}</p>
            </div>

            {run.activeHotspotId && !isEndingMode && (
              <button
                type="button"
                className="stage-focus-return-btn"
                onClick={() => {
                  audioEngine.playSfx('ui_click', 0.75);
                  setKeyboardFocusId(null);
                  exitHotspotFocus();
                }}
              >
                <span>拉回全景</span>
                <span className="action-bar-kbd">ESC</span>
              </button>
            )}
          </div>
        )}

        {/* 左下角主角肖像 HUD + 底部动作栏（《归人》2.5s 淡出卸载后彻底移出） */}
        {!homecomerUnloaded && (
          <div className="stage-bottom-hud">
            <ProtagonistHud
              run={run}
              vitalDanger={ephemeral.vitalDanger}
              onOpenCharacter={() => setActiveDrawer('character')}
              onUseEmergencySupply={useEmergencySupply}
              onResolveVitalCollapse={resolveVitalCollapse}
            />

            <BottomActionBar
              run={run}
              activeDrawer={ephemeral.activeDrawer}
              tabHighlight={ephemeral.tabHighlight}
              onToggleTabHighlight={handleToggleTabButton}
              onToggleDrawer={setActiveDrawer}
            />
          </div>
        )}

        <SceneTransition
          scene={scene}
          isTransitioning={ephemeral.isSceneTransitioning}
          banner={isHomecomerFade ? null : run.presentation.transitionBanner}
          calmMode={settings.calmMode}
        />

        {/* 四大并列终局演出层（《归人》全屏晨光卸载 / 其余 3 终局保留 72/28 极乐铭碑） */}
        {isEndingMode && (
          <EndingScreen
            run={run}
            meta={meta}
            calmMode={settings.calmMode}
            onOpenSaveModal={() => setActiveDrawer('save')}
            onReturnToTitle={returnToTitle}
          />
        )}
      </section>

      {/* 右侧 28%：深色油墨竖向叙事胶卷栏（《归人》2.5s 淡出后卸载） */}
      {!homecomerUnloaded && (
        <NarrativeTape
          scene={scene}
          dialogueLog={run.dialogueLog}
          currentChoices={isEndingMode ? [] : run.currentChoices}
          canContinue={isEndingMode ? false : run.canContinue}
          isRollingDice={ephemeral.isRollingDice}
          activeHotspotLabel={activeHotspotLabel}
          settings={settings}
          onContinue={continueStory}
          onSelectChoice={selectChoice}
        />
      )}

      {/* 2d6 双骰抛掷演出横幅 */}
      <DiceRollBanner
        activeDiceRoll={ephemeral.activeDiceRoll}
        calmMode={settings.calmMode}
        onDismiss={dismissDiceOverlay}
      />

      {/* Toast / System Notice 提示条 */}
      {(ephemeral.toastMessage || ephemeral.systemNotice) && (
        <div
          className="odyssey-toast"
          role="status"
          onClick={clearSystemNotice}
        >
          {ephemeral.systemNotice ?? ephemeral.toastMessage}
        </div>
      )}

      {/* 三大 CRPG 抽屉与存读档/设置模态框 */}
      {ephemeral.activeDrawer === 'character' && (
        <CharacterDrawer
          run={run}
          onUpgradeSkill={upgradeSkill}
          onClose={() => setActiveDrawer(null)}
        />
      )}

      {ephemeral.activeDrawer === 'inventory' && (
        <InventoryDrawer
          run={run}
          onEquipItem={equipItem}
          onUnequipSlot={unequipSlot}
          onClose={() => setActiveDrawer(null)}
        />
      )}

      {ephemeral.activeDrawer === 'thoughts' && (
        <ThoughtCabinetDrawer
          run={run}
          onStartResearch={startThoughtResearch}
          onForgetThought={forgetThought}
          onClose={() => setActiveDrawer(null)}
        />
      )}

      {ephemeral.activeDrawer === 'save' && (
        <PauseSaveModal
          settings={settings}
          listSaves={listSaves}
          onSaveGame={saveGame}
          onLoadGame={loadGame}
          onDeleteSave={deleteSave}
          onUpdateSettings={updateSettings}
          onReturnToTitle={returnToTitle}
          onClose={() => setActiveDrawer(null)}
        />
      )}
    </main>
  );
}
