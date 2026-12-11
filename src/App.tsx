import { useEffect } from 'react';
import { audioEngine } from './audio/AudioEngine';
import { traumaShake } from './feel/traumaShake';
import { useGameStore } from './state/store';
import { CollapseDetourModal } from './ui/screens/CollapseDetourModal';
import { M1SummaryScreen, M2SummaryScreen } from './ui/screens/M1SummaryScreen';
import { TitleScreen } from './ui/screens/TitleScreen';
import { DiscoShell } from './ui/shell/DiscoShell';

export function App() {
  const screenMode = useGameStore((s) => s.ephemeral.screenMode);
  const settings = useGameStore((s) => s.meta.settings);

  // 初始化单 AudioContext 4 总线引擎
  useEffect(() => {
    audioEngine.init(settings);
    return () => {
      audioEngine.dispose();
    };
    // 仅在挂载/卸载时初始化与清理总线订阅
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 实时同步字号缩放、Calm Mode 与 4 路音量
  useEffect(() => {
    document.documentElement.dataset.fontScale = settings.fontScale;
    document.documentElement.dataset.calmMode = settings.calmMode
      ? 'true'
      : 'false';
    audioEngine.applySettings(settings);
    traumaShake.setCalmMode(settings.calmMode);
  }, [settings]);

  if (screenMode === 'title') {
    return <TitleScreen />;
  }

  if (screenMode === 'collapse_detour') {
    return <CollapseDetourModal />;
  }

  if (screenMode === 'm1_summary') {
    return <M1SummaryScreen />;
  }

  if (screenMode === 'm2_summary') {
    return <M2SummaryScreen />;
  }

  return <DiscoShell />;
}

export default App;
