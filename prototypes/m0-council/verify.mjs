import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Compiler, Story } from 'inkjs/full';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const storyPath = path.join(__dirname, 'story.ink');
const issuesPath = path.join(__dirname, 'issues.json');

const storyRaw = fs.readFileSync(storyPath, 'utf8');
const issuesData = JSON.parse(fs.readFileSync(issuesPath, 'utf8'));

const errors = [];
const MAX_BUBBLE_CHARS = issuesData.defaults.maxBubbleChars ?? 45;
const BANNED_WORDS = issuesData.bannedWords ?? [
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
];

function fail(msg) {
  errors.push(msg);
}

function parseTags(tags) {
  const map = {};
  for (const raw of tags || []) {
    const idx = raw.indexOf(':');
    if (idx === -1) map[raw.trim()] = 'true';
    else map[raw.slice(0, idx).trim()] = raw.slice(idx + 1).trim();
  }
  return map;
}

// 1. 使用 inkjs/compiler 编译 story.ink，断言 0 错误
console.log('[1/4] Compiling story.ink via inkjs/full Compiler...');
const compilerErrors = [];
const compiler = new Compiler(storyRaw, {
  errorHandler: (message, errorType) => {
    compilerErrors.push(`[type=${errorType}] ${message}`);
  },
});
const compiled = compiler.Compile();
if (!compiled || compilerErrors.length > 0) {
  fail(`Ink compile failed: ${compilerErrors.join('; ')}`);
} else {
  console.log('  OK: story.ink compiled with 0 errors.');
}

const storyJson = compiled ? compiled.ToJson() : null;

// 2. 扫描 story.ink 与 issues.json：单气泡 ≤45 字、零东方禁词、证物与断言 ID 100% 匹配
console.log('[2/4] Scanning bubbles (<=45 chars), banned words (0 hits), and ID integrity...');
let maxCharsObserved = 0;
let maxCharsSample = '';
let bannedHits = 0;
const inkAssertIds = new Set();

function checkText(text, source) {
  const clean = text.trim();
  if (!clean) return;
  const len = [...clean].length;
  if (len > maxCharsObserved) {
    maxCharsObserved = len;
    maxCharsSample = `${source} (${len}字): ${clean}`;
  }
  if (len > MAX_BUBBLE_CHARS) {
    fail(`Bubble exceeds ${MAX_BUBBLE_CHARS} chars at ${source} (${len}): ${clean}`);
  }
  for (const w of BANNED_WORDS) {
    if (clean.includes(w)) {
      bannedHits += 1;
      fail(`Banned word "${w}" found at ${source}: ${clean}`);
    }
  }
}

// 扫描 story.ink 可见文本行（去除注释、指令与 #tag）
const inkLines = storyRaw.split(/\r?\n/);
inkLines.forEach((line, idx) => {
  const trimmed = line.trim();
  if (
    !trimmed ||
    trimmed.startsWith('//') ||
    trimmed.startsWith('VAR ') ||
    trimmed.startsWith('===') ||
    trimmed.startsWith('=') ||
    trimmed.startsWith('->') ||
    trimmed.startsWith('~') ||
    trimmed.startsWith('#')
  ) {
    return;
  }

  // 提取 #assert:<id>
  const assertMatches = trimmed.matchAll(/#assert:([a-zA-Z0-9_]+)/g);
  for (const m of assertMatches) {
    inkAssertIds.add(m[1]);
  }

  // 处理选项行 (* / +)，标签位于 [...] 内
  const choiceMatch = trimmed.match(/^[*+]\s*(?:\{[^}]+\}\s*)?\[([^\]]+)\]/);
  if (choiceMatch) {
    const visibleChoice = choiceMatch[1].replace(/#.*$/, '').trim();
    checkText(visibleChoice, `story.ink:${idx + 1} (choice)`);
  } else {
    const withoutTags = trimmed.replace(/#.*$/, '').trim();
    checkText(withoutTags, `story.ink:${idx + 1}`);
  }
});

// 扫描 issues.json 全部面向玩家可见文本 & 检查证物/断言/Stitch ID 匹配
for (const [evId, ev] of Object.entries(issuesData.evidence)) {
  if (ev.id !== evId) fail(`Evidence key mismatch: ${evId} vs ${ev.id}`);
  checkText(ev.title, `issues.json:evidence.${evId}.title`);
  checkText(ev.desc, `issues.json:evidence.${evId}.desc`);
}
for (const [stId, st] of Object.entries(issuesData.steles)) {
  checkText(st.title, `issues.json:steles.${stId}.title`);
  checkText(st.consequence, `issues.json:steles.${stId}.consequence`);
}

const jsonAssertIds = new Set();
for (const [issueId, issue] of Object.entries(issuesData.issues)) {
  checkText(issue.title, `issues.json:issues.${issueId}.title`);
  checkText(issue.brief, `issues.json:issues.${issueId}.brief`);
  if (issue.mutator?.taunts) {
    issue.mutator.taunts.forEach((t, i) => checkText(t, `issues.json:${issueId}.taunts[${i}]`));
  }
  for (const evId of issue.evidenceIds) {
    if (!issuesData.evidence[evId]) {
      fail(`Issue ${issueId} references unknown evidenceId "${evId}"`);
    }
  }
  for (const assertion of issue.assertions) {
    jsonAssertIds.add(assertion.id);
    if (!issue.evidenceIds.includes(assertion.matchEvidence)) {
      fail(`Assertion ${assertion.id} matchEvidence "${assertion.matchEvidence}" not in ${issueId}.evidenceIds`);
    }
    if (!issuesData.evidence[assertion.matchEvidence]) {
      fail(`Assertion ${assertion.id} matchEvidence "${assertion.matchEvidence}" not in evidence table`);
    }
    for (const [rk, rv] of Object.entries(assertion.rebuttals)) {
      if (rk !== 'default' && !issue.evidenceIds.includes(rk)) {
        fail(`Assertion ${assertion.id} rebuttal key "${rk}" not in ${issueId}.evidenceIds`);
      }
      checkText(rv, `issues.json:${issueId}.${assertion.id}.rebuttals.${rk}`);
    }
    if (assertion.factLabel) {
      checkText(assertion.factLabel, `issues.json:${issueId}.${assertion.id}.factLabel`);
    }
    // 验证 successInkStitch 在编译后的 Ink 中真实可达
    if (storyJson) {
      try {
        const probe = new Story(storyJson);
        probe.ChoosePathString(assertion.successInkStitch);
        let lineCount = 0;
        while (probe.canContinue) {
          const line = (probe.Continue() ?? '').trim();
          if (line) {
            lineCount += 1;
            checkText(line, `stitch:${assertion.successInkStitch}#${lineCount}`);
          }
        }
        if (lineCount === 0) {
          fail(`Stitch "${assertion.successInkStitch}" produced 0 lines`);
        }
      } catch (err) {
        fail(`Stitch "${assertion.successInkStitch}" unreachable: ${err.message}`);
      }
    }
  }
}

// 断言 ID 双向 100% 匹配
for (const id of inkAssertIds) {
  if (!jsonAssertIds.has(id)) fail(`story.ink #assert:${id} missing in issues.json`);
}
for (const id of jsonAssertIds) {
  if (!inkAssertIds.has(id)) fail(`issues.json assertion "${id}" missing #assert:${id} in story.ink`);
}

console.log(`  OK: max bubble length = ${maxCharsObserved}/${MAX_BUBBLE_CHARS} (${maxCharsSample})`);
console.log(`  OK: banned word hits = ${bannedHits}`);
console.log(`  OK: assertions matched 100% (${jsonAssertIds.size} assertions, ${Object.keys(issuesData.evidence).length} evidence cards).`);

// 3. 检查 1.2 配置项数量（3 断言、4 证物）
const issue12 = issuesData.issues.ch1_2_five_oars;
if (issue12.assertions.length !== 3) fail(`Expected 3 assertions in 1.2, got ${issue12.assertions.length}`);
if (issue12.evidenceIds.length !== 4) fail(`Expected 4 evidence cards in 1.2, got ${issue12.evidenceIds.length}`);

// 4. Node 无头 inkjs 全路径可达性与 0 死锁验证
console.log('[3/4] Running headless inkjs playthroughs across all branches...');
function drain(story) {
  const lines = [];
  while (story.canContinue) {
    const text = (story.Continue() ?? '').trim();
    const tags = parseTags(story.currentTags);
    if (text) lines.push({ text, tags });
  }
  return lines;
}

function runPlaythrough(name, steps) {
  const s = new Story(storyJson);
  let out = drain(s);
  for (const step of steps) {
    if (step.setVars) {
      for (const [k, v] of Object.entries(step.setVars)) {
        s.variablesState[k] = v;
      }
      if (step.refreshKnot) {
        s.ChoosePathString(step.refreshKnot);
        drain(s);
      }
    }
    if (step.pickByTag) {
      const [tk, tv] = step.pickByTag;
      const choice = s.currentChoices.find((c) => parseTags(c.tags)[tk] === tv);
      if (!choice) {
        fail(`[${name}] Could not find choice with #${tk}:${tv}. Available: ${s.currentChoices.map((c) => c.text).join(' | ')}`);
        return null;
      }
      s.ChooseChoiceIndex(choice.index);
      out = out.concat(drain(s));
    }
  }
  if (s.canContinue || s.currentChoices.length > 0) {
    fail(`[${name}] Playthrough did not cleanly reach END (remaining choices: ${s.currentChoices.length})`);
  }
  return { story: s, lines: out };
}

if (storyJson) {
  // 路线 1：序章 → 1.1 双软失败 → 照见解锁假名 → 1.2 喊真名 (verdict_shout)
  const r1 = runPlaythrough('Route A (1.1 soft fails -> 1.2 shout)', [
    { pickByTag: ['action', 'open_hatch'] },
    { pickByTag: ['action', 'enter_ch1_1'] },
    { pickByTag: ['verdict', 'c11_shout'] }, // 软失败 1
    { pickByTag: ['verdict', 'c11_beg'] }, // 软失败 2
    { setVars: { ch1_1_probed: true }, refreshKnot: 'ch1_1_verdict_hub', pickByTag: ['verdict', 'c11_outis'] },
    { pickByTag: ['action', 'enter_ch1_2'] },
    { pickByTag: ['verdict', 'verdict_shout'] },
  ]);
  if (r1) {
    if (r1.story.variablesState['shoutedName'] !== true) fail('[Route A] shoutedName should be true');
    if (r1.story.variablesState['stele_id'] !== 'stele_true_name') fail('[Route A] stele_id should be stele_true_name');
    console.log('  OK: Route A (Prologue -> 1.1 x2 soft-fail -> 1.1 escape -> 1.2 shout, shoutedName=true)');
  }

  // 路线 2：序章 → 1.1 照见脱身 → 1.2 沉默划桨 (verdict_silent)
  const r2 = runPlaythrough('Route B (1.2 silent)', [
    { pickByTag: ['action', 'open_hatch'] },
    { pickByTag: ['action', 'enter_ch1_1'] },
    { setVars: { ch1_1_probed: true, fact_cave_trap: true }, refreshKnot: 'ch1_1_verdict_hub', pickByTag: ['verdict', 'c11_outis'] },
    { pickByTag: ['action', 'enter_ch1_2'] },
    { pickByTag: ['verdict', 'verdict_silent'] },
  ]);
  if (r2) {
    if (r2.story.variablesState['shoutedName'] !== false) fail('[Route B] shoutedName should be false');
    if (r2.story.variablesState['stele_id'] !== 'stele_outis') fail('[Route B] stele_id should be stele_outis');
    console.log('  OK: Route B (Prologue -> 1.1 probe -> 1.2 silent, shoutedName=false)');
  }

  // 路线 3：序章 → 1.1 照见脱身 → 1.2 认下凡躯真话解锁第三条路号子 (verdict_chant)
  const r3 = runPlaythrough('Route C (1.2 confirm fact -> chant)', [
    { pickByTag: ['action', 'open_hatch'] },
    { pickByTag: ['action', 'enter_ch1_1'] },
    { setVars: { ch1_1_probed: true }, refreshKnot: 'ch1_1_verdict_hub', pickByTag: ['verdict', 'c11_outis'] },
    { pickByTag: ['action', 'enter_ch1_2'] },
    { setVars: { fact_wave_cover: true }, refreshKnot: 'ch1_2_verdict_hub', pickByTag: ['verdict', 'verdict_chant'] },
  ]);
  if (r3) {
    if (r3.story.variablesState['shoutedName'] !== false) fail('[Route C] shoutedName should be false');
    if (r3.story.variablesState['stele_id'] !== 'stele_chant') fail('[Route C] stele_id should be stele_chant');
    if (r3.story.variablesState['flesh_state'] !== 'agitated') fail('[Route C] flesh_state should become agitated');
    console.log('  OK: Route C (Prologue -> 1.1 probe -> 1.2 confirm fact -> 1.2 chant, shoutedName=false)');
  }
}

console.log('[4/4] Summary');
if (errors.length > 0) {
  console.error(`FAILED with ${errors.length} error(s):`);
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}
console.log('ALL M0 VERIFICATION GATES PASSED (0 errors, 0 deadlocks, 0 banned words, max bubble <= 45 chars).');
