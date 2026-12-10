import { Compiler, Story } from 'inkjs/full';
import storyRaw from './story.ink?raw';
import issuesDataRaw from './issues.json';

// ===== 顶部可调常量（prototype-fast 单一事实源） =====
const DEFAULT_OARS_TOTAL = issuesDataRaw.defaults.oarsTotal; // 默认 5
const DEFAULT_FREE_WRONG_LIMIT = issuesDataRaw.defaults.freeWrongLimit; // 默认 2
const FOCUS_PER_ISSUE = issuesDataRaw.defaults.focusPerIssue; // 默认 2
const MAX_SHARDS = issuesDataRaw.defaults.maxShards; // 默认 5
const INITIAL_SHARDS = issuesDataRaw.defaults.initialShards; // 默认 4

type VoiceId = 'war' | 'flesh' | 'strategist' | 'homecomer';
type VoiceTone = 'dormant' | 'clear' | 'agitated';
type IssueId = 'ch1_1_cave_wine' | 'ch1_2_five_oars';

interface EvidenceDef {
  id: string;
  title: string;
  badge: string;
  badgeLabel: string;
  desc: string;
}

interface AssertionDef {
  id: string;
  voice: VoiceId;
  truth: 'lie' | 'truth';
  matchEvidence: string;
  outcome: 'refute' | 'confirm';
  coolVoice?: boolean;
  unlockFact?: string;
  factLabel?: string;
  setsInkVars: Record<string, boolean>;
  successInkStitch: string;
  rebuttals: Record<string, string>;
}

interface IssueDef {
  id: IssueId;
  chapterTag: string;
  title: string;
  brief: string;
  focusLamps: number;
  mutator:
    | { kind: 'none' }
    | { kind: 'oar_countdown'; expireVerdict: string; taunts: string[] };
  evidenceIds: string[];
  assertions: AssertionDef[];
}

interface VoiceMeta {
  id: VoiceId;
  name: string;
  symbol: string;
  clearDesc: string;
  agitatedDesc: string;
  dormantDesc: string;
}

interface SteleDef {
  id: string;
  title: string;
  voice: VoiceId;
  toneLabel: string;
  consequence: string;
}

interface IssuesBundle {
  bannedWords: string[];
  defaults: {
    oarsTotal: number;
    freeWrongLimit: number;
    focusPerIssue: number;
    maxShards: number;
    initialShards: number;
    maxBubbleChars: number;
  };
  voices: Record<VoiceId, VoiceMeta>;
  evidence: Record<string, EvidenceDef>;
  steles: Record<string, SteleDef>;
  issues: Record<IssueId, IssueDef>;
}

interface DialogueEntry {
  id: string;
  spk: string;
  text: string;
  assertId?: string;
  style?: string;
  kind: 'story' | 'reaction' | 'rebuttal' | 'taunt' | 'system' | 'softfail';
}

interface TelemetryEvent {
  seq: number;
  elapsedMs: number;
  scene: string;
  type: string;
  detail: Record<string, unknown>;
}

interface ActiveIssueRuntime {
  issueId: IssueId;
  focusLamps: number;
  resolvedAssertions: Record<string, 'refuted' | 'confirmed'>;
  facts: { id: string; label: string }[];
  wrongLinkCount: number;
  freeWrongCount: number;
  penaltyWrongCount: number;
  oarsSpent: number;
  oarRemaining: number | null;
  tauntIndex: number;
}

interface SessionState {
  startedAt: number;
  scene: 'prologue_horse' | 'prologue_deck' | 'issue' | 'transition' | 'ending';
  sceneLabel: string;
  theme: 'prologue' | 'aegean';
  framePulse: boolean;
  voices: Record<VoiceId, VoiceTone>;
  shards: number;
  selectedEvidenceId: string | null;
  activeIssue: ActiveIssueRuntime | null;
  entries: DialogueEntry[];
  feedback: { tone: 'refute' | 'confirm' | 'free-wrong' | 'penalty' | 'info'; text: string } | null;
  // 统计指标（直接服务 T0.5 盲测）
  totalClicks: number;
  enteredFirstIssueAt: number | null;
  firstExamineMs: number | null;
  softFailCount1_1: number;
  wrongLinksTotal: number;
  wrongLinks1_1: number;
  wrongLinks1_2: number;
  freeWrongTriggeredTotal: number;
  freeWrongTriggered1_2: number;
  penaltyWrongTriggeredTotal: number;
  oarsRemainingAtEnd: number | null;
  finalVerdict: string | null;
  shoutedName: boolean | null;
  steleId: string | null;
  takeoverReason: 'shards_zero' | 'oars_exhausted' | null;
  events: TelemetryEvent[];
}

const DATA = issuesDataRaw as unknown as IssuesBundle;

const SPEAKER_LABELS: Record<string, string> = {
  narrator: '旁白',
  odysseus: '奥德修斯',
  war: '【战神】',
  flesh: '【凡躯】',
  strategist: '【谋士】',
  homecomer: '【归人】',
  polyphemus: '波吕斐摩斯',
  philon: '老舵手 · 菲隆',
  castor: '独臂老兵 · 卡斯托',
  elpenor: '年轻水手 · 埃尔佩诺尔',
};

const TONE_LABELS: Record<VoiceTone, string> = {
  dormant: '沉寂',
  clear: '清明',
  agitated: '躁动',
};

// ===== 编译 Ink 剧本（一次编译，生成标准 JSON 供主 Story 与只读 Stitch 查询共用） =====
const compiledStory = new Compiler(storyRaw).Compile();
if (!compiledStory) {
  throw new Error('Failed to compile story.ink');
}
const compiledJson = compiledStory.ToJson();
if (!compiledJson) {
  throw new Error('Failed to serialize compiled story.ink to JSON');
}
const COMPILED_STORY_JSON: string = compiledJson;

// ===== 实时可调参数（绑定顶部 HUD） =====
const tuningConfig = {
  oarsTotal: DEFAULT_OARS_TOTAL,
  freeWrongLimit: DEFAULT_FREE_WRONG_LIMIT,
};

let story: Story;
let state: SessionState;

// ===== DOM 引用 =====
const elHudSceneLabel = document.getElementById('hud-scene-label') as HTMLElement;
const elInputOars = document.getElementById('input-oars-total') as HTMLInputElement;
const elInputFreeWrong = document.getElementById('input-free-wrong') as HTMLInputElement;
const elBtnRestart = document.getElementById('btn-restart') as HTMLButtonElement;
const elBtnExportLog = document.getElementById('btn-export-log') as HTMLButtonElement;
const elBtnToggleStats = document.getElementById('btn-toggle-stats') as HTMLButtonElement;
const elBtnCloseStats = document.getElementById('btn-close-stats') as HTMLButtonElement;
const elStatsDrawer = document.getElementById('stats-drawer') as HTMLElement;
const elStatsSummaryGrid = document.getElementById('stats-summary-grid') as HTMLElement;
const elStatsEventList = document.getElementById('stats-event-list') as HTMLOListElement;

const elMetricClicks = document.getElementById('metric-clicks') as HTMLElement;
const elMetricWrong = document.getElementById('metric-wrong') as HTMLElement;
const elMetricOars = document.getElementById('metric-oars') as HTMLElement;
const elMetricShards = document.getElementById('metric-shards') as HTMLElement;
const elMetricFocus = document.getElementById('metric-focus') as HTMLElement;

const elAppShell = document.getElementById('app-shell') as HTMLElement;
const elPrologueStage = document.getElementById('prologue-stage') as HTMLElement;
const elCouncilShell = document.getElementById('council-shell') as HTMLElement;
const elEndingStage = document.getElementById('ending-stage') as HTMLElement;

const elShardsVisual = document.getElementById('shards-visual') as HTMLElement;
const elFocusVisual = document.getElementById('focus-visual') as HTMLElement;
const elOarBanner = document.getElementById('oar-banner') as HTMLElement;
const elOarRemainingNum = document.getElementById('oar-remaining-num') as HTMLElement;
const elOarPressureTag = document.getElementById('oar-pressure-tag') as HTMLElement;
const elOarPips = document.getElementById('oar-pips') as HTMLElement;
const elOarHint = document.getElementById('oar-hint') as HTMLElement;
const elBtnPullOar = document.getElementById('btn-pull-oar') as HTMLButtonElement;

const elSceneChapterTag = document.getElementById('scene-chapter-tag') as HTMLElement;
const elSceneTitle = document.getElementById('scene-title') as HTMLElement;
const elSceneBrief = document.getElementById('scene-brief') as HTMLElement;
const elFactsStrip = document.getElementById('facts-strip') as HTMLElement;
const elExamineInstruction = document.getElementById('examine-instruction') as HTMLElement;
const elEvidenceGrid = document.getElementById('evidence-grid') as HTMLElement;

const elCouncilRing = document.getElementById('council-ring') as HTMLElement;
const elExamineFeedback = document.getElementById('examine-feedback') as HTMLElement;
const elAssertionsTray = document.getElementById('assertions-tray') as HTMLElement;
const elDialogueScroll = document.getElementById('dialogue-scroll') as HTMLElement;
const elVerdictDock = document.getElementById('verdict-dock') as HTMLElement;

// ===== 工具函数 =====
function parseTags(tags: string[] | null | undefined): Record<string, string> {
  const map: Record<string, string> = {};
  if (!tags) return map;
  for (const raw of tags) {
    const idx = raw.indexOf(':');
    if (idx === -1) {
      map[raw.trim()] = 'true';
    } else {
      const k = raw.slice(0, idx).trim();
      const v = raw.slice(idx + 1).trim();
      map[k] = v;
    }
  }
  return map;
}

function recordEvent(type: string, detail: Record<string, unknown> = {}, countAsClick = false): void {
  if (countAsClick) {
    state.totalClicks += 1;
  }
  state.events.push({
    seq: state.events.length + 1,
    elapsedMs: Math.max(0, Date.now() - state.startedAt),
    scene: state.activeIssue ? state.activeIssue.issueId : state.scene,
    type,
    detail,
  });
}

function readInkStitchLines(stitchPath: string): DialogueEntry[] {
  const sideStory = new Story(COMPILED_STORY_JSON);
  sideStory.ChoosePathString(stitchPath);
  const out: DialogueEntry[] = [];
  while (sideStory.canContinue) {
    const text = (sideStory.Continue() ?? '').trim();
    const tags = parseTags(sideStory.currentTags);
    if (!text) continue;
    out.push({
      id: tags.id ?? `stitch_${stitchPath}_${out.length}`,
      spk: tags.spk ?? 'narrator',
      text,
      style: tags.style,
      kind: 'reaction',
    });
  }
  return out;
}

function syncVoicesFromInk(): void {
  const vars = story.variablesState as unknown as Record<string, unknown>;
  for (const v of ['war', 'flesh', 'strategist', 'homecomer'] as VoiceId[]) {
    const val = vars[`${v}_state`];
    if (val === 'dormant' || val === 'clear' || val === 'agitated') {
      state.voices[v] = val;
    }
  }
}

function syncVoiceToInk(voice: VoiceId, tone: VoiceTone): void {
  state.voices[voice] = tone;
  (story.variablesState as unknown as Record<string, unknown>)[`${voice}_state`] = tone;
}

function stepVoiceDown(voice: VoiceId): void {
  const cur = state.voices[voice];
  if (cur === 'agitated') syncVoiceToInk(voice, 'clear');
  else if (cur === 'clear') syncVoiceToInk(voice, 'dormant');
}

function refreshVerdictHubChoices(issueId: IssueId): void {
  const hubKnot = issueId === 'ch1_1_cave_wine' ? 'ch1_1_verdict_hub' : 'ch1_2_verdict_hub';
  story.ChoosePathString(hubKnot);
  while (story.canContinue) {
    story.Continue();
  }
}

function enterIssue(issueId: IssueId): void {
  const def = DATA.issues[issueId];
  const isOar = def.mutator.kind === 'oar_countdown';
  state.scene = 'issue';
  state.sceneLabel = `${def.chapterTag} · ${def.title}`;
  state.selectedEvidenceId = null;
  state.feedback = null;
  state.activeIssue = {
    issueId,
    focusLamps: def.focusLamps ?? FOCUS_PER_ISSUE,
    resolvedAssertions: {},
    facts: [],
    wrongLinkCount: 0,
    freeWrongCount: 0,
    penaltyWrongCount: 0,
    oarsSpent: 0,
    oarRemaining: isOar ? tuningConfig.oarsTotal : null,
    tauntIndex: 0,
  };
  if (issueId === 'ch1_1_cave_wine' && state.enteredFirstIssueAt === null) {
    state.enteredFirstIssueAt = Date.now();
  }
  recordEvent('scene_enter', {
    issueId,
    oarsTotal: isOar ? tuningConfig.oarsTotal : null,
    freeWrongLimit: tuningConfig.freeWrongLimit,
  });
}

function drainInkStory(clearEntries = false): void {
  if (clearEntries) {
    state.entries = [];
  }
  while (story.canContinue) {
    const rawText = story.Continue() ?? '';
    const text = rawText.trim();
    const tags = parseTags(story.currentTags);

    if (tags.theme === 'prologue' || tags.theme === 'aegean') {
      state.theme = tags.theme;
    }
    if (tags.frame === 'ember-pulse') {
      state.framePulse = true;
    }

    if (tags.stage) {
      if (tags.stage === 'prologue_gold_btn') {
        state.scene = 'prologue_horse';
        state.sceneLabel = '序章 · 木马之夜';
        state.activeIssue = null;
        state.framePulse = false;
        state.entries = [];
      } else if (tags.stage === 'prologue_deck') {
        state.scene = 'prologue_deck';
        state.sceneLabel = '序章 · 归航甲板';
        state.activeIssue = null;
        state.framePulse = false;
        state.entries = [];
      } else if (tags.stage.startsWith('enter_issue:')) {
        const issueId = tags.stage.slice('enter_issue:'.length) as IssueId;
        state.entries = [];
        enterIssue(issueId);
      } else if (tags.stage.startsWith('exit_issue:')) {
        if (state.activeIssue?.issueId === 'ch1_2_five_oars') {
          state.oarsRemainingAtEnd = state.activeIssue.oarRemaining;
        }
        state.scene = 'transition';
        state.activeIssue = null;
        state.selectedEvidenceId = null;
        state.framePulse = false;
        state.feedback = null;
        state.entries = [];
      } else if (tags.stage === 'ending_summary') {
        state.scene = 'ending';
        state.sceneLabel = 'M0 试玩结局汇总';
        state.framePulse = false;
        const vars = story.variablesState as unknown as Record<string, unknown>;
        state.shoutedName = Boolean(vars.shoutedName);
        state.finalVerdict = String(vars.verdict_1_2 ?? '');
        state.steleId = String(vars.stele_id ?? '');
        recordEvent('session_end', {
          finalVerdict: state.finalVerdict,
          shoutedName: state.shoutedName,
          steleId: state.steleId,
          oarsRemainingAtEnd: state.oarsRemainingAtEnd,
          shardsRemaining: state.shards,
          wrongLinksTotal: state.wrongLinksTotal,
          wrongLinks1_2: state.wrongLinks1_2,
          freeWrongTriggeredTotal: state.freeWrongTriggeredTotal,
          takeoverReason: state.takeoverReason,
        });
      }
    }

    syncVoicesFromInk();

    if (tags.softfail === 'true') {
      state.softFailCount1_1 += 1;
      recordEvent('soft_fail', { issueId: 'ch1_1_cave_wine', count: state.softFailCount1_1 });
    }

    if (text) {
      state.entries.push({
        id: tags.id ?? `line_${state.entries.length}`,
        spk: tags.spk ?? 'narrator',
        text,
        assertId: tags.assert,
        style: tags.style,
        kind: tags.softfail === 'true' ? 'softfail' : 'story',
      });
    }
  }
  syncVoicesFromInk();
}

function getOarPressure(): number {
  const issue = state.activeIssue;
  if (!issue || issue.issueId !== 'ch1_2_five_oars' || issue.oarRemaining === null) {
    return 0;
  }
  const total = Math.max(1, tuningConfig.oarsTotal);
  const oarRatio = Math.max(0, Math.min(1, (total - issue.oarRemaining) / total));
  const wrongBoost = Math.min(0.35, issue.wrongLinkCount * 0.09);
  return Math.min(1.35, oarRatio + wrongBoost);
}

function triggerImpulseTakeover(reason: 'shards_zero' | 'oars_exhausted'): void {
  if (!state.activeIssue || state.activeIssue.issueId !== 'ch1_2_five_oars') return;
  state.takeoverReason = reason;
  state.oarsRemainingAtEnd = state.activeIssue.oarRemaining;
  recordEvent('impulse_takeover', {
    reason,
    shards: state.shards,
    oarRemaining: state.activeIssue.oarRemaining,
  });

  const shoutChoice = story.currentChoices.find((c) => {
    const t = parseTags(c.tags);
    return t.verdict === 'verdict_shout';
  });
  if (shoutChoice) {
    story.ChooseChoiceIndex(shoutChoice.index);
    drainInkStory(false);
    const reasonText =
      reason === 'shards_zero'
        ? '【定神陶片归零 · 冲动接管】躁动的【战神】彻底压过了你的声音，你冲上了船头！'
        : '【五桨耗尽 · 冲动接管】未曾降温的【战神】接管了舵柄，你踩上船舷吼出了真名！';
    state.entries.unshift({
      id: `takeover_${reason}`,
      spk: 'war',
      text: reasonText,
      kind: 'system',
    });
  }
  render();
}

function tickOar(source: 'examine_success' | 'wrong_penalty' | 'manual_pull'): void {
  const issue = state.activeIssue;
  if (!issue || issue.issueId !== 'ch1_2_five_oars' || issue.oarRemaining === null) return;
  const def = DATA.issues[issue.issueId];
  if (def.mutator.kind !== 'oar_countdown') return;

  if (issue.oarRemaining <= 0) return;

  issue.oarsSpent += 1;
  issue.oarRemaining = Math.max(0, tuningConfig.oarsTotal - issue.oarsSpent);

  const taunts = def.mutator.taunts;
  const tauntText = taunts[Math.min(issue.tauntIndex, taunts.length - 1)];
  issue.tauntIndex += 1;

  recordEvent('oar_tick', {
    source,
    oarsSpent: issue.oarsSpent,
    oarRemaining: issue.oarRemaining,
    oarsTotal: tuningConfig.oarsTotal,
  });

  if (tauntText) {
    state.entries.push({
      id: `taunt_${issue.oarsSpent}`,
      spk: 'polyphemus',
      text: tauntText,
      kind: 'taunt',
    });
  }

  if (issue.oarRemaining === 0) {
    if (state.voices.war === 'agitated') {
      triggerImpulseTakeover('oars_exhausted');
      return;
    } else {
      state.entries.push({
        id: 'oars_safe_clear',
        spk: 'homecomer',
        text: '船尾划出礁石射程，悬崖上的咒骂终于被海风吹散。',
        kind: 'system',
      });
      state.feedback = {
        tone: 'info',
        text: '已划出射程，战神已降温——现在可以冷静做出最终裁决。',
      };
    }
  }
}

function handleSelectEvidence(evidenceId: string): void {
  if (!state.activeIssue) return;
  if (state.selectedEvidenceId === evidenceId) {
    state.selectedEvidenceId = null;
    recordEvent('evidence_deselect', { evidenceId }, true);
  } else {
    state.selectedEvidenceId = evidenceId;
    recordEvent('evidence_select', { evidenceId }, true);
  }
  render();
}

function handleExamineAssertion(assertionId: string): void {
  const issue = state.activeIssue;
  if (!issue) return;

  const issueDef = DATA.issues[issue.issueId];
  const assertion = issueDef.assertions.find((a) => a.id === assertionId);
  if (!assertion) return;

  if (!state.selectedEvidenceId) {
    state.feedback = {
      tone: 'info',
      text: '请先在左侧证物托盘中点选一件证物，再点击这条断言进行「照见」。',
    };
    recordEvent('examine_no_evidence', { assertionId }, true);
    render();
    return;
  }

  if (issue.resolvedAssertions[assertionId]) {
    state.feedback = {
      tone: 'info',
      text: '这条断言已经照见完毕。',
    };
    render();
    return;
  }

  if (state.firstExamineMs === null && state.enteredFirstIssueAt !== null) {
    state.firstExamineMs = Date.now() - state.enteredFirstIssueAt;
  }

  const evidenceId = state.selectedEvidenceId;
  const evDef = DATA.evidence[evidenceId];
  const voiceMeta = DATA.voices[assertion.voice];

  if (evidenceId === assertion.matchEvidence) {
    if (issue.focusLamps < 1) {
      state.feedback = {
        tone: 'info',
        text: '本议题的专注灯火（◆◆）已用尽，请直接前往底部裁决区做出选择。',
      };
      recordEvent('examine_no_focus', { assertionId, evidenceId }, true);
      state.selectedEvidenceId = null;
      render();
      return;
    }

    issue.focusLamps -= 1;
    issue.resolvedAssertions[assertionId] = assertion.outcome === 'refute' ? 'refuted' : 'confirmed';
    state.selectedEvidenceId = null;

    if (assertion.outcome === 'refute' && assertion.coolVoice) {
      stepVoiceDown(assertion.voice);
    }

    if (assertion.outcome === 'confirm' && assertion.unlockFact && assertion.factLabel) {
      if (!issue.facts.some((f) => f.id === assertion.unlockFact)) {
        issue.facts.push({ id: assertion.unlockFact, label: assertion.factLabel });
      }
    }

    for (const [k, v] of Object.entries(assertion.setsInkVars)) {
      (story.variablesState as unknown as Record<string, unknown>)[k] = v;
    }
    refreshVerdictHubChoices(issue.issueId);

    const reactionLines = readInkStitchLines(assertion.successInkStitch);
    state.entries.push(...reactionLines);

    const tagWord = assertion.outcome === 'refute' ? '【驳 · 谎言击穿】' : '【认 · 真话印证】';
    const extra =
      assertion.outcome === 'refute' && assertion.coolVoice
        ? `${voiceMeta.name}降温为「清明」，对立克制项免去陶片代价。`
        : assertion.factLabel
          ? `获得${assertion.factLabel}，解锁新裁决！`
          : `已用〔${evDef.title}〕看清此句。`;

    state.feedback = {
      tone: assertion.outcome === 'refute' ? 'refute' : 'confirm',
      text: `${tagWord} 〔${evDef.title}〕→ ${voiceMeta.name}：${extra}`,
    };

    recordEvent(
      assertion.outcome === 'refute' ? 'examine_refute' : 'examine_confirm',
      {
        issueId: issue.issueId,
        assertionId,
        evidenceId,
        focusLeft: issue.focusLamps,
        coolVoice: Boolean(assertion.coolVoice),
        unlockFact: assertion.unlockFact ?? null,
      },
      true
    );

    if (issue.issueId === 'ch1_2_five_oars') {
      tickOar('examine_success');
    }

    render();
    scrollDialogueToBottom();
    return;
  }

  // ===== 错连（空 / 无关反馈 + 前 N 次免罚反呛 + 超出后惩罚与压迫推进） =====
  issue.wrongLinkCount += 1;
  state.wrongLinksTotal += 1;
  if (issue.issueId === 'ch1_1_cave_wine') state.wrongLinks1_1 += 1;
  if (issue.issueId === 'ch1_2_five_oars') state.wrongLinks1_2 += 1;

  const rebuttalText = assertion.rebuttals[evidenceId] ?? assertion.rebuttals.default ?? '拿这个打不倒我！';
  state.selectedEvidenceId = null;

  if (issue.wrongLinkCount <= tuningConfig.freeWrongLimit) {
    issue.freeWrongCount += 1;
    state.freeWrongTriggeredTotal += 1;
    if (issue.issueId === 'ch1_2_five_oars') state.freeWrongTriggered1_2 += 1;

    state.entries.push({
      id: `rebuttal_free_${state.wrongLinksTotal}`,
      spk: assertion.voice,
      text: `“${rebuttalText}”（错连免罚 ${issue.wrongLinkCount}/${tuningConfig.freeWrongLimit}）`,
      kind: 'rebuttal',
    });

    state.feedback = {
      tone: 'free-wrong',
      text: `【空 · 免罚反呛 ${issue.wrongLinkCount}/${tuningConfig.freeWrongLimit}】不扣陶片、不吞灯火——${voiceMeta.name}：“${rebuttalText}”`,
    };

    recordEvent(
      'examine_wrong_free',
      {
        issueId: issue.issueId,
        assertionId,
        evidenceId,
        issueWrongCount: issue.wrongLinkCount,
        freeWrongLimit: tuningConfig.freeWrongLimit,
        rebuttal: rebuttalText,
      },
      true
    );
  } else {
    issue.penaltyWrongCount += 1;
    state.penaltyWrongTriggeredTotal += 1;
    state.shards = Math.max(0, state.shards - 1);
    (story.variablesState as unknown as Record<string, unknown>).shards = state.shards;

    state.entries.push({
      id: `rebuttal_pen_${state.wrongLinksTotal}`,
      spk: assertion.voice,
      text: `“${rebuttalText}”（超出免罚：陶片 -1${issue.issueId === 'ch1_2_five_oars' ? '，并耗去 1 桨' : ''}）`,
      kind: 'rebuttal',
    });

    state.feedback = {
      tone: 'penalty',
      text: `【错连受罚 · 陶片碎裂 -1】${voiceMeta.name}：“${rebuttalText}”（剩余陶片 ${state.shards}/${MAX_SHARDS}）`,
    };

    recordEvent(
      'examine_wrong_penalty',
      {
        issueId: issue.issueId,
        assertionId,
        evidenceId,
        issueWrongCount: issue.wrongLinkCount,
        shardsLeft: state.shards,
        rebuttal: rebuttalText,
      },
      true
    );

    if (state.shards === 0 && issue.issueId === 'ch1_2_five_oars' && state.voices.war === 'agitated') {
      triggerImpulseTakeover('shards_zero');
      return;
    }

    if (issue.issueId === 'ch1_2_five_oars') {
      tickOar('wrong_penalty');
      if (state.scene === 'ending') return;
    }
  }

  render();
  scrollDialogueToBottom();
}

function handleChooseInkChoice(choiceIndex: number): void {
  const choice = story.currentChoices[choiceIndex];
  if (!choice) return;
  const tags = parseTags(choice.tags);

  // 检查 1.2 克制项（违逆躁动战神时付 1 枚陶片）
  if (tags.opposes === 'war' && state.voices.war === 'agitated') {
    if (state.shards < 1) {
      triggerImpulseTakeover('shards_zero');
      return;
    }
    state.shards = Math.max(0, state.shards - 1);
    (story.variablesState as unknown as Record<string, unknown>).shards = state.shards;
  }

  // 1.2 喊号子：陶片 +1（上限 MAX_SHARDS）
  if (tags.verdict === 'verdict_chant') {
    state.shards = Math.min(MAX_SHARDS, state.shards + 1);
    (story.variablesState as unknown as Record<string, unknown>).shards = state.shards;
  }

  const eventType = tags.action === 'open_hatch' ? 'prologue_open_hatch' : tags.verdict ? 'verdict_chosen' : 'choice_selected';
  recordEvent(
    eventType,
    {
      choiceIndex,
      text: choice.text,
      verdict: tags.verdict ?? null,
      voice: tags.voice ?? null,
      shardsAfter: state.shards,
      oarRemaining: state.activeIssue?.oarRemaining ?? null,
    },
    true
  );

  story.ChooseChoiceIndex(choiceIndex);
  drainInkStory(false);
  render();
  scrollDialogueToBottom();
}

function scrollDialogueToBottom(): void {
  requestAnimationFrame(() => {
    elDialogueScroll.scrollTop = elDialogueScroll.scrollHeight;
  });
}

function buildExportPayload(): Record<string, unknown> {
  return {
    prototype: 'the-odyssey-m0-council',
    exportedAt: new Date().toISOString(),
    tuningConfig: { ...tuningConfig },
    summary: {
      totalClicks: state.totalClicks,
      firstExamineMs: state.firstExamineMs,
      softFailCount1_1: state.softFailCount1_1,
      wrongLinksTotal: state.wrongLinksTotal,
      wrongLinks1_1: state.wrongLinks1_1,
      wrongLinks1_2: state.wrongLinks1_2,
      freeWrongTriggeredTotal: state.freeWrongTriggeredTotal,
      freeWrongTriggered1_2: state.freeWrongTriggered1_2,
      penaltyWrongTriggeredTotal: state.penaltyWrongTriggeredTotal,
      oarsRemainingAtEnd: state.activeIssue?.oarRemaining ?? state.oarsRemainingAtEnd,
      shardsRemaining: state.shards,
      finalVerdict: state.finalVerdict,
      shoutedName: state.shoutedName,
      steleId: state.steleId,
      takeoverReason: state.takeoverReason,
      finalVoices: { ...state.voices },
    },
    events: state.events,
  };
}

function exportSessionLog(): void {
  recordEvent('log_exported', { eventCount: state.events.length });
  const payload = buildExportPayload();
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  a.href = url;
  a.download = `odyssey-m0-log-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  state.feedback = {
    tone: 'info',
    text: `已导出本局试玩日志（共 ${state.events.length} 条记录），可直接用于 T0.5 盲测统计。`,
  };
  render();
}

function resetSession(reason = 'init'): void {
  story = new Story(COMPILED_STORY_JSON);
  state = {
    startedAt: Date.now(),
    scene: 'prologue_horse',
    sceneLabel: '序章 · 木马之夜',
    theme: 'prologue',
    framePulse: false,
    voices: {
      war: 'agitated',
      flesh: 'clear',
      strategist: 'clear',
      homecomer: 'dormant',
    },
    shards: INITIAL_SHARDS,
    selectedEvidenceId: null,
    activeIssue: null,
    entries: [],
    feedback: null,
    totalClicks: 0,
    enteredFirstIssueAt: null,
    firstExamineMs: null,
    softFailCount1_1: 0,
    wrongLinksTotal: 0,
    wrongLinks1_1: 0,
    wrongLinks1_2: 0,
    freeWrongTriggeredTotal: 0,
    freeWrongTriggered1_2: 0,
    penaltyWrongTriggeredTotal: 0,
    oarsRemainingAtEnd: null,
    finalVerdict: null,
    shoutedName: null,
    steleId: null,
    takeoverReason: null,
    events: [],
  };

  recordEvent(reason === 'restart' ? 'restart' : 'session_start', {
    oarsTotal: tuningConfig.oarsTotal,
    freeWrongLimit: tuningConfig.freeWrongLimit,
  });
  drainInkStory(true);
  render();
}

// ===== 渲染函数 =====
function renderHud(): void {
  elHudSceneLabel.textContent = state.sceneLabel;
  elInputOars.value = String(tuningConfig.oarsTotal);
  elInputFreeWrong.value = String(tuningConfig.freeWrongLimit);

  const issue = state.activeIssue;
  elMetricClicks.textContent = `点击: ${state.totalClicks}`;
  elMetricWrong.textContent = `错连: ${state.wrongLinksTotal} (本幕免罚 ${issue ? issue.freeWrongCount : 0}/${tuningConfig.freeWrongLimit})`;
  elMetricOars.textContent =
    issue && issue.oarRemaining !== null
      ? `桨数: ${issue.oarRemaining}/${tuningConfig.oarsTotal}`
      : state.oarsRemainingAtEnd !== null
        ? `终局余桨: ${state.oarsRemainingAtEnd}/${tuningConfig.oarsTotal}`
        : '桨数: —';
  elMetricShards.textContent = `陶片: ${state.shards}/${MAX_SHARDS}`;
  elMetricFocus.textContent = issue
    ? `灯火: ${'◆'.repeat(issue.focusLamps)}${'◇'.repeat(Math.max(0, FOCUS_PER_ISSUE - issue.focusLamps))}`
    : '灯火: —';

  // 同步展开的统计抽屉
  if (!elStatsDrawer.classList.contains('hidden')) {
    renderStatsDrawer();
  }
}

function renderStatsDrawer(): void {
  const verdictNameMap: Record<string, string> = {
    verdict_shout: 'A 高呼真名',
    verdict_silent: 'B 沉默划桨',
    verdict_chant: 'C 船工号子',
  };
  const items: [string, string][] = [
    ['当前参数', `OARS=${tuningConfig.oarsTotal} / 免罚=${tuningConfig.freeWrongLimit}`],
    ['总点击步数', String(state.totalClicks)],
    ['首次照见耗时', state.firstExamineMs === null ? '尚未照见' : `${(state.firstExamineMs / 1000).toFixed(1)} 秒`],
    ['1.1 软失败次数', String(state.softFailCount1_1)],
    ['1.2 错连 / 免罚触发', `${state.wrongLinks1_2} 次（免罚 ${state.freeWrongTriggered1_2} 次）`],
    ['总错连 / 扣陶片次数', `${state.wrongLinksTotal} 次（受罚 ${state.penaltyWrongTriggeredTotal} 次）`],
    [
      '剩余桨数 / 陶片',
      `${state.activeIssue?.oarRemaining ?? state.oarsRemainingAtEnd ?? '—'} 桨 / ${state.shards} 陶片`,
    ],
    [
      '最终裁决 / 喊真名',
      state.finalVerdict
        ? `${verdictNameMap[state.finalVerdict] ?? state.finalVerdict}（shoutedName=${String(state.shoutedName)}）`
        : '进行中',
    ],
  ];

  elStatsSummaryGrid.innerHTML = items
    .map(
      ([k, v]) =>
        `<div class="stat-cell"><span class="stat-k">${escapeHtml(k)}</span><strong class="stat-v">${escapeHtml(v)}</strong></div>`
    )
    .join('');

  elStatsEventList.innerHTML = state.events
    .slice(-40)
    .map((ev) => {
      const sec = (ev.elapsedMs / 1000).toFixed(1);
      return `<li><span class="ev-time">[${sec}s]</span> <code>${escapeHtml(ev.type)}</code> <span class="ev-detail">${escapeHtml(JSON.stringify(ev.detail))}</span></li>`;
    })
    .join('');
}

function renderPrologue(): void {
  elPrologueStage.classList.remove('hidden');
  elCouncilShell.classList.add('hidden');
  elEndingStage.classList.add('hidden');

  const isHorse = state.scene === 'prologue_horse';
  elPrologueStage.classList.toggle('prologue-horse-mode', isHorse);
  elPrologueStage.classList.toggle('prologue-deck-mode', !isHorse);

  const linesHtml = state.entries
    .map((entry) => {
      const spkLabel = SPEAKER_LABELS[entry.spk] ?? entry.spk;
      const cls = [
        'prologue-line',
        `spk-${entry.spk}`,
        entry.style === 'whisper' ? 'line-whisper' : '',
      ]
        .filter(Boolean)
        .join(' ');
      return `<p class="${cls}"><span class="line-spk">${escapeHtml(spkLabel)}</span> ${escapeHtml(entry.text)}</p>`;
    })
    .join('');

  const choiceHtml = story.currentChoices
    .map((choice, idx) => {
      const btnCls = isHorse ? 'prologue-gold-btn' : 'prologue-next-btn';
      return `<button type="button" class="${btnCls}" data-choice-index="${idx}">${escapeHtml(choice.text)}</button>`;
    })
    .join('');

  elPrologueStage.innerHTML = `
    <div class="prologue-inner">
      <div class="prologue-voice-strip">
        ${
          isHorse
            ? `<span class="voice-pill voice-war tone-agitated">▲ 【战神】· 躁动</span>`
            : `<span class="voice-pill voice-war tone-agitated">▲ 战神</span>
               <span class="voice-pill voice-flesh tone-clear">● 凡躯</span>
               <span class="voice-pill voice-strategist tone-clear">◆ 谋士</span>
               <span class="voice-pill voice-homecomer tone-dormant">◇ 归人 · 微语</span>`
        }
      </div>
      <div class="prologue-kicker">${isHorse ? '序章 · 木马之夜（冷开场）' : '序章 · 十年后的归航甲板'}</div>
      <div class="prologue-lines">${linesHtml}</div>
      <div class="prologue-actions">${choiceHtml}</div>
    </div>
  `;

  elPrologueStage.querySelectorAll<HTMLButtonElement>('[data-choice-index]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.choiceIndex);
      handleChooseInkChoice(idx);
    });
  });
}

function renderCouncilAndTransition(): void {
  elPrologueStage.classList.add('hidden');
  elCouncilShell.classList.remove('hidden');
  elEndingStage.classList.add('hidden');

  const issue = state.activeIssue;
  const issueDef = issue ? DATA.issues[issue.issueId] : null;
  const pressure = getOarPressure();

  // 1.2 红框心跳压迫（仅当战神躁动且在 1.2 议题时生效）
  const emberActive = Boolean(issue?.issueId === 'ch1_2_five_oars' && state.voices.war === 'agitated');
  elCouncilShell.classList.toggle('ember-pulse', emberActive);
  elCouncilShell.style.setProperty('--oar-pressure', pressure.toFixed(3));

  // 陶片与专注灯火可视化
  elShardsVisual.innerHTML = Array.from({ length: MAX_SHARDS }, (_, i) => {
    const alive = i < state.shards;
    return `<span class="shard-pip ${alive ? 'alive' : 'broken'}" aria-hidden="true">${alive ? '■' : '□'}</span>`;
  }).join('');

  const focusTotal = issueDef?.focusLamps ?? FOCUS_PER_ISSUE;
  const focusCur = issue?.focusLamps ?? 0;
  elFocusVisual.innerHTML = Array.from({ length: focusTotal }, (_, i) => {
    const lit = i < focusCur;
    return `<span class="focus-pip ${lit ? 'lit' : 'spent'}" aria-hidden="true">${lit ? '◆' : '◇'}</span>`;
  }).join('');

  // 1.2 离岸五桨条
  if (issue && issue.issueId === 'ch1_2_five_oars' && issue.oarRemaining !== null) {
    elOarBanner.classList.remove('hidden');
    elOarRemainingNum.textContent = String(issue.oarRemaining);
    const pct = Math.round(Math.min(100, pressure * 100));
    elOarPressureTag.textContent = `压迫 ${pct}%`;
    elOarPips.innerHTML = Array.from({ length: tuningConfig.oarsTotal }, (_, i) => {
      const active = i < issue.oarRemaining!;
      return `<span class="oar-pip ${active ? 'remain' : 'spent'}">桨</span>`;
    }).join('');

    if (issue.oarRemaining === 0) {
      elOarHint.textContent = '已划出射程，风已吹散悬崖咒骂。';
      elBtnPullOar.disabled = true;
    } else if (state.voices.war === 'agitated') {
      elOarHint.textContent = '每次有效「照见」或再划一桨扣 1 桨；战神未降温且归零将冲动接管！';
      elBtnPullOar.disabled = false;
    } else {
      elOarHint.textContent = '战神已降温至清明：即使划完 5 桨也不会强行接管。';
      elBtnPullOar.disabled = false;
    }
  } else {
    elOarBanner.classList.add('hidden');
  }

  // 左侧场景简报与已获事实
  if (issueDef) {
    elSceneChapterTag.textContent = issueDef.chapterTag;
    elSceneTitle.textContent = issueDef.title;
    elSceneBrief.textContent = issueDef.brief;
  } else {
    elSceneChapterTag.textContent = '第一章 · 无名';
    elSceneTitle.textContent = '过场余波';
    elSceneBrief.textContent = '阅读右侧局势进展，随后进入下一幕。';
  }

  if (issue && issue.facts.length > 0) {
    elFactsStrip.classList.remove('hidden');
    elFactsStrip.innerHTML = issue.facts
      .map((f) => `<div class="fact-chip">${escapeHtml(f.label)}</div>`)
      .join('');
  } else {
    elFactsStrip.classList.add('hidden');
    elFactsStrip.innerHTML = '';
  }

  // 左侧证物托盘
  if (issue && issueDef) {
    const selectedEv = state.selectedEvidenceId ? DATA.evidence[state.selectedEvidenceId] : null;
    elExamineInstruction.textContent = selectedEv
      ? `已选中〔${selectedEv.title}〕→ 请点右侧虚线下划线断言（Esc 取消）`
      : '点选证物，再点右侧下划线断言进行「照见」';

    elEvidenceGrid.innerHTML = issueDef.evidenceIds
      .map((evId) => {
        const ev = DATA.evidence[evId];
        const selected = state.selectedEvidenceId === evId;
        return `
          <button
            type="button"
            class="evidence-card ${selected ? 'selected' : ''}"
            data-evidence-id="${ev.id}"
            aria-pressed="${selected ? 'true' : 'false'}"
          >
            <span class="ev-top">
              <span class="ev-badge badge-${ev.badge}">${escapeHtml(ev.badgeLabel)}</span>
              <strong class="ev-title">${escapeHtml(ev.title)}</strong>
            </span>
            <span class="ev-desc">${escapeHtml(ev.desc)}</span>
          </button>
        `;
      })
      .join('');

    elEvidenceGrid.querySelectorAll<HTMLButtonElement>('[data-evidence-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        handleSelectEvidence(btn.dataset.evidenceId!);
      });
    });
  } else {
    elExamineInstruction.textContent = '当前为剧情过场，无需取证';
    elEvidenceGrid.innerHTML = '<div class="evidence-empty">过场阶段——请点击右侧按钮推进。</div>';
  }

  // 右侧议席环（四道声音定性三态，无数字）
  elCouncilRing.innerHTML = (['war', 'flesh', 'strategist', 'homecomer'] as VoiceId[])
    .map((vId) => {
      const meta = DATA.voices[vId];
      const tone = state.voices[vId];
      return `
        <div class="voice-node voice-${vId} tone-${tone}" title="${escapeHtml(meta[`${tone}Desc`])}">
          <span class="voice-symbol" aria-hidden="true">${meta.symbol}</span>
          <span class="voice-name">${meta.name}</span>
          <span class="voice-tone-badge">${TONE_LABELS[tone]}</span>
        </div>
      `;
    })
    .join('');

  // 照见反馈横幅
  if (state.feedback) {
    elExamineFeedback.className = `examine-feedback fb-${state.feedback.tone}`;
    elExamineFeedback.textContent = state.feedback.text;
  } else {
    elExamineFeedback.className = 'examine-feedback hidden';
    elExamineFeedback.textContent = '';
  }

  // 当前议题可照见断言区（固定在滚轴上方，零真假视觉泄露）
  const hasSelectedEv = Boolean(state.selectedEvidenceId);
  const assertionEntries = issue ? state.entries.filter((e) => Boolean(e.assertId)) : [];
  if (issue && assertionEntries.length > 0) {
    elAssertionsTray.classList.remove('hidden');
    elAssertionsTray.innerHTML = `
      <div class="assertions-tray-head">议席断言（所有未照见断言样式一致，零真假提示）</div>
      <div class="assertions-tray-list">
        ${assertionEntries
          .map((entry) => {
            const spkLabel = SPEAKER_LABELS[entry.spk] ?? entry.spk;
            const assertId = entry.assertId!;
            const resolvedKind = issue.resolvedAssertions[assertId];
            const statusBadge =
              resolvedKind === 'refuted'
                ? '<span class="assert-tag tag-refuted">已驳</span>'
                : resolvedKind === 'confirmed'
                  ? '<span class="assert-tag tag-confirmed">已认</span>'
                  : '<span class="assert-tag tag-pending">可照</span>';
            const btnCls = [
              'assertion-btn',
              resolvedKind ? `resolved-${resolvedKind}` : 'unresolved',
              hasSelectedEv && !resolvedKind ? 'awaiting-target' : '',
            ]
              .filter(Boolean)
              .join(' ');
            return `
              <div class="dialogue-item spk-${entry.spk} kind-assertion">
                <div class="dialogue-meta">
                  <span class="dialogue-spk">${escapeHtml(spkLabel)}</span>
                  ${statusBadge}
                </div>
                <button
                  type="button"
                  class="${btnCls}"
                  data-assertion-id="${assertId}"
                  ${resolvedKind ? 'aria-disabled="true"' : ''}
                >
                  ${escapeHtml(entry.text)}
                </button>
              </div>
            `;
          })
          .join('')}
      </div>
    `;

    elAssertionsTray.querySelectorAll<HTMLButtonElement>('[data-assertion-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        handleExamineAssertion(btn.dataset.assertionId!);
      });
    });
  } else {
    elAssertionsTray.classList.add('hidden');
    elAssertionsTray.innerHTML = '';
  }

  // 对话滚轴（情境、反呛、挑衅与余波）
  const scrollEntries = issue ? state.entries.filter((e) => !e.assertId) : state.entries;
  elDialogueScroll.innerHTML = scrollEntries
    .map((entry) => {
      const spkLabel = SPEAKER_LABELS[entry.spk] ?? entry.spk;
      const itemCls = [
        'dialogue-item',
        `spk-${entry.spk}`,
        `kind-${entry.kind}`,
        entry.style === 'whisper' ? 'line-whisper' : '',
      ]
        .filter(Boolean)
        .join(' ');
      return `
        <div class="${itemCls}">
          <span class="dialogue-spk">${escapeHtml(spkLabel)}</span>
          <p class="dialogue-text">${escapeHtml(entry.text)}</p>
        </div>
      `;
    })
    .join('');

  // 底部裁决坞
  renderVerdictDock(pressure);
}

function renderVerdictDock(pressure: number): void {
  const issue = state.activeIssue;
  const choicesHtml: string[] = [];

  story.currentChoices.forEach((choice, idx) => {
    const tags = parseTags(choice.tags);
    const isTemptation = tags.style === 'temptation' || tags.verdict === 'verdict_shout';
    const opposesWarCost = tags.opposes === 'war' && state.voices.war === 'agitated';
    const costLabel = opposesWarCost
      ? '付 1 枚陶片（战神躁动）'
      : tags.verdict === 'verdict_chant'
        ? '免费 · 陶片 +1 · 凡躯升躁动'
        : tags.verdict === 'verdict_shout'
          ? '免费 · 战神冲动'
          : tags.verdict === 'verdict_silent'
            ? '免费（战神已降温）'
            : '';

    const extraStyle = isTemptation
      ? `style="--tempt-scale: ${(1 + pressure * 0.035).toFixed(3)}; --tempt-glow: ${(0.28 + pressure * 0.62).toFixed(3)}; --tempt-pad: ${(14 + pressure * 16).toFixed(1)}px; --tempt-font: ${(16.5 + pressure * 6.5).toFixed(1)}px; --tempt-border: ${(3 + pressure * 2).toFixed(1)}px;"`
      : '';

    const cls = [
      'verdict-btn',
      isTemptation ? 'verdict-temptation' : '',
      tags.verdict === 'verdict_chant' ? 'verdict-unlocked' : '',
      tags.voice ? `voice-border-${tags.voice}` : '',
    ]
      .filter(Boolean)
      .join(' ');

    choicesHtml.push(`
      <button type="button" class="${cls}" data-choice-index="${idx}" ${extraStyle}>
        <span class="verdict-main">${escapeHtml(choice.text)}</span>
        ${costLabel ? `<span class="verdict-cost">${escapeHtml(costLabel)}</span>` : ''}
      </button>
    `);
  });

  // 若 1.1 尚未完成任何有效照见，显式提示第 3 项的解锁条件
  if (issue?.issueId === 'ch1_1_cave_wine') {
    const hasOutis = story.currentChoices.some((c) => parseTags(c.tags).verdict === 'c11_outis');
    if (!hasOutis) {
      choicesHtml.push(`
        <div class="verdict-locked-hint">
          <span>[未解锁] 报出假名脱身 — 先用左侧证物「照见」任意一条断言以看清洞中局势</span>
        </div>
      `);
    }
  }

  // 若 1.2 尚未解锁第三条路，给极轻暗示（不泄露真假）
  if (issue?.issueId === 'ch1_2_five_oars') {
    const hasChant = story.currentChoices.some((c) => parseTags(c.tags).verdict === 'verdict_chant');
    if (!hasChant) {
      choicesHtml.push(`
        <div class="verdict-locked-hint">
          <span>还有一条未现身的出路……也许某个声音说的是眼前的真话。</span>
        </div>
      `);
    }
  }

  elVerdictDock.innerHTML = `
    <div class="verdict-dock-head">${issue ? '做出裁决（Verdict）' : '继续'}</div>
    <div class="verdict-list">${choicesHtml.join('')}</div>
  `;

  elVerdictDock.querySelectorAll<HTMLButtonElement>('[data-choice-index]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.choiceIndex);
      handleChooseInkChoice(idx);
    });
  });
}

function renderEnding(): void {
  elPrologueStage.classList.add('hidden');
  elCouncilShell.classList.add('hidden');
  elEndingStage.classList.remove('hidden');

  const stele = state.steleId ? DATA.steles[state.steleId] : null;
  const verdictNameMap: Record<string, string> = {
    verdict_shout: 'A · 站上船头，高呼真名与头衔',
    verdict_silent: 'B · 闭嘴，低头把桨插进海水',
    verdict_chant: 'C · 喊起船工号子，借浪盖过咒骂',
  };

  const aftermathHtml = state.entries
    .map((e) => {
      const spkLabel = SPEAKER_LABELS[e.spk] ?? e.spk;
      return `<p class="ending-line spk-${e.spk}"><span class="line-spk">${escapeHtml(spkLabel)}</span> ${escapeHtml(e.text)}</p>`;
    })
    .join('');

  elEndingStage.innerHTML = `
    <div class="ending-card">
      <div class="ending-kicker">M0 白盒验证终幕 · 第一章结算</div>
      <h2>${stele ? `刻下记忆碑：${escapeHtml(stele.title)}（${escapeHtml(stele.toneLabel)}）` : '第一章结束'}</h2>
      ${
        state.takeoverReason
          ? `<div class="takeover-banner">本局触发了【冲动接管】：${state.takeoverReason === 'shards_zero' ? '定神陶片归零' : '五桨耗尽且战神仍躁动'}</div>`
          : ''
      }
      <div class="ending-story-box">${aftermathHtml}</div>
      ${stele ? `<p class="ending-consequence">跨章影响：${escapeHtml(stele.consequence)}</p>` : ''}

      <div class="ending-metrics">
        <div class="stat-cell"><span class="stat-k">1.2 最终裁决</span><strong class="stat-v">${escapeHtml(verdictNameMap[state.finalVerdict ?? ''] ?? '—')}</strong></div>
        <div class="stat-cell"><span class="stat-k">是否喊出真名 (shoutedName)</span><strong class="stat-v">${state.shoutedName ? '是 (true)' : '否 (false)'}</strong></div>
        <div class="stat-cell"><span class="stat-k">1.2 错连 / 免罚反呛</span><strong class="stat-v">${state.wrongLinks1_2} 次（免罚 ${state.freeWrongTriggered1_2} 次）</strong></div>
        <div class="stat-cell"><span class="stat-k">1.1 软失败次数</span><strong class="stat-v">${state.softFailCount1_1} 次</strong></div>
        <div class="stat-cell"><span class="stat-k">剩余桨数 / 定神陶片</span><strong class="stat-v">${state.oarsRemainingAtEnd ?? '—'} / ${tuningConfig.oarsTotal} 桨 · ${state.shards}/${MAX_SHARDS} 陶片</strong></div>
        <div class="stat-cell"><span class="stat-k">总点击步数 / 首次照见</span><strong class="stat-v">${state.totalClicks} 步 · ${state.firstExamineMs === null ? '未照见' : `${(state.firstExamineMs / 1000).toFixed(1)}s`}</strong></div>
      </div>

      <div class="ending-actions">
        <button type="button" id="btn-ending-export" class="hud-btn hud-btn-accent">下载本局试玩日志 JSON</button>
        <button type="button" id="btn-ending-restart" class="hud-btn hud-btn-warn">再玩一局（一键重开）</button>
      </div>
    </div>
  `;

  document.getElementById('btn-ending-export')?.addEventListener('click', exportSessionLog);
  document.getElementById('btn-ending-restart')?.addEventListener('click', () => resetSession('restart'));
}

function render(): void {
  elAppShell.dataset.theme = state.theme;
  renderHud();

  if (state.scene === 'prologue_horse' || state.scene === 'prologue_deck') {
    renderPrologue();
  } else if (state.scene === 'ending') {
    renderEnding();
  } else {
    renderCouncilAndTransition();
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ===== 顶部调参 HUD 事件绑定 =====
elInputOars.addEventListener('change', () => {
  const parsed = Number.parseInt(elInputOars.value, 10);
  const clamped = Number.isNaN(parsed) ? DEFAULT_OARS_TOTAL : Math.max(2, Math.min(9, parsed));
  tuningConfig.oarsTotal = clamped;
  elInputOars.value = String(clamped);
  if (state.activeIssue && state.activeIssue.issueId === 'ch1_2_five_oars') {
    state.activeIssue.oarRemaining = Math.max(0, clamped - state.activeIssue.oarsSpent);
  }
  recordEvent('hud_tune', { field: 'OARS_TOTAL', value: clamped });
  render();
});

elInputFreeWrong.addEventListener('change', () => {
  const parsed = Number.parseInt(elInputFreeWrong.value, 10);
  const clamped = Number.isNaN(parsed) ? DEFAULT_FREE_WRONG_LIMIT : Math.max(0, Math.min(5, parsed));
  tuningConfig.freeWrongLimit = clamped;
  elInputFreeWrong.value = String(clamped);
  recordEvent('hud_tune', { field: 'FREE_WRONG_LIMIT', value: clamped });
  render();
});

elBtnPullOar.addEventListener('click', () => {
  if (!state.activeIssue || state.activeIssue.issueId !== 'ch1_2_five_oars') return;
  recordEvent('manual_pull_oar', { before: state.activeIssue.oarRemaining }, true);
  tickOar('manual_pull');
  if (state.scene !== 'ending') {
    render();
    scrollDialogueToBottom();
  }
});

elBtnRestart.addEventListener('click', () => resetSession('restart'));
elBtnExportLog.addEventListener('click', exportSessionLog);

elBtnToggleStats.addEventListener('click', () => {
  elStatsDrawer.classList.toggle('hidden');
  if (!elStatsDrawer.classList.contains('hidden')) {
    renderStatsDrawer();
  }
});

elBtnCloseStats.addEventListener('click', () => {
  elStatsDrawer.classList.add('hidden');
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state.selectedEvidenceId) {
    state.selectedEvidenceId = null;
    render();
  }
});

// 暴露只读调试句柄供自动化或开发期检查
(window as unknown as Record<string, unknown>).__ODYSSEY_M0__ = {
  getPayload: buildExportPayload,
  getConfig: () => ({ ...tuningConfig }),
};

// 启动白盒
resetSession('init');
