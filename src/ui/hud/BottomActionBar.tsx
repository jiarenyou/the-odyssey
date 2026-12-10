import { audioEngine } from '../../audio/AudioEngine';
import type { DrawerTab, RunState } from '../../kernel/types';

interface BottomActionBarProps {
  run: RunState;
  activeDrawer: DrawerTab;
  tabHighlight: boolean;
  onToggleTabHighlight: () => void;
  onToggleDrawer: (drawer: DrawerTab) => void;
}

export function BottomActionBar({
  run,
  activeDrawer,
  tabHighlight,
  onToggleTabHighlight,
  onToggleDrawer,
}: BottomActionBarProps) {
  if (run.presentation.hudShatterLevel >= 4) {
    return null;
  }

  const unslottedThoughts = Object.values(run.thoughts).filter(
    (t) => t.status === 'discovered',
  ).length;

  const opacity = run.presentation.hudShatterLevel >= 3 ? 0.45 : 1;

  const handleDrawer = (drawer: DrawerTab) => {
    audioEngine.playSfx('ui_click', 0.8);
    onToggleDrawer(drawer);
  };

  return (
    <nav
      className="bottom-action-bar"
      style={{ opacity, transition: 'opacity 350ms ease' }}
      aria-label="快捷功能栏"
    >
      <button
        type="button"
        className={`action-bar-btn${tabHighlight ? ' action-bar-btn--active' : ''}`}
        onClick={() => {
          audioEngine.playSfx('tab_scan', 0.8);
          onToggleTabHighlight();
        }}
        title="高亮全场可交互人物与器物（长按或点击 Tab）"
      >
        <span>扫描现场</span>
        <span className="action-bar-kbd">TAB</span>
      </button>

      <button
        type="button"
        className={`action-bar-btn${activeDrawer === 'character' ? ' action-bar-btn--active' : ''}`}
        onClick={() => handleDrawer('character')}
      >
        <span>角色技能</span>
        <span className="action-bar-kbd">C</span>
        {run.skillPoints > 0 && (
          <span className="action-bar-dot">{run.skillPoints}</span>
        )}
      </button>

      <button
        type="button"
        className={`action-bar-btn${activeDrawer === 'inventory' ? ' action-bar-btn--active' : ''}`}
        onClick={() => handleDrawer('inventory')}
      >
        <span>随身器物</span>
        <span className="action-bar-kbd">I</span>
      </button>

      <button
        type="button"
        className={`action-bar-btn${activeDrawer === 'thoughts' ? ' action-bar-btn--active' : ''}`}
        onClick={() => handleDrawer('thoughts')}
      >
        <span>思维阁</span>
        <span className="action-bar-kbd">T</span>
        {unslottedThoughts > 0 && (
          <span className="action-bar-dot">{unslottedThoughts}</span>
        )}
      </button>

      <button
        type="button"
        className={`action-bar-btn${activeDrawer === 'save' ? ' action-bar-btn--active' : ''}`}
        onClick={() => handleDrawer('save')}
      >
        <span>存档 / 设置</span>
        <span className="action-bar-kbd">ESC</span>
      </button>
    </nav>
  );
}
