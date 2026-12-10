# 《奥德赛》项目开发方案 v1.0

> 依据：Google Doc《奥德赛游戏设计》全文（五关剧本、视觉美学规范、各关状态机参数表与样板剧本）。
> 定位：心理博弈叙事解谜 · 5 关 · 30~40 分钟 · 单人 + AI 辅助开发 · 纯 Web 前端 · 发布到网页 / itch.io。

> [!IMPORTANT]
> **总原则：一套引擎，五份剧本。** 所有关卡共用同一个「剧本解释器 + 状态机 + 照见连线」内核。每关的特殊演出（倒计时、静默篡改、三次拥抱、连线崩断、UI 卸载）都写成剧本里的 **UI 指令 / 关卡变量**，不在组件里写关卡专属的 `if (chapter === 2)`。

---

## 1. 技术栈选型与项目目录结构

### 1.1 选型结论

| 层 | 选型 | 理由 |
| --- | --- | --- |
| 构建 | **Vite 6** | 秒级热更新；`vite build` 直接产出静态站，可原样上传 itch.io（`base: './'`）。 |
| 视图 | **React 18 + TypeScript (strict)** | AI 辅助写 React + TS 的稳定性最好；组件化正好对应「状态眉 / 舞台 / 剧场 / 选项坞」。剧本类型由 TS 静态检查，写错字段编译期就报错。 |
| 状态 | **Zustand + `persist` 中间件** | 约 1KB，无样板代码；`getState()` 可在 React 外使用（音频、计时器要用）；自带 localStorage 持久化与 `version/migrate`。 |
| 剧本校验 | **Zod** | 一份 schema 同时给出 TS 类型和运行时校验。剧本 JSON 写错（goto 指向不存在的节点、线索 ID 拼错）在 `npm run lint:script` 阶段就能发现。 |
| 样式 | **原生 CSS Variables + CSS Modules**（不用 Tailwind） | 本作的表现力来自**连续变量驱动的滤镜和形变**（`--vol`、`--warmth`、`--decay`、`--t`）。用 CSS 变量 + `data-*` 属性选择器写最直接；Tailwind 的原子类不擅长做多段 keyframes 和由变量算出来的 `filter`。6 个色值集中放在 `tokens.css`。 |
| 动效 | **CSS transition/keyframes + Web Animations API**，不引入动画库 | 红框心跳、按钮膨胀、模糊篡改都是 CSS；连线崩断、UI 碎裂用 WAAPI (`el.animate`) 写成可 `await` 的演出。 |
| SVG 形变 | 自写约 40 行插值器（等点数路径 + rAF 线性插值） | Safari 不支持 CSS `d` 属性过渡，也不值得为 4 个图腾引入 GSAP MorphSVG。 |
| 音频 | **Howler.js（约 10KB）+ 少量原生 Web Audio 合成** | Howler 负责 BGM/环境音循环、淡入淡出和 iOS 解锁；心跳、弦断、陶片轻叩这类短促音效用 Web Audio 振荡器/噪声现场合成，几乎不占资源体积。 |
| 测试 | **Vitest** | 引擎层（条件求值、效果执行、存档迁移、结局判定）都是纯函数，单测成本低、回报高。 |
| 字体 | 思源宋体 / 思源黑体 **按剧本实际用字做子集** + Cinzel | 完整中文字体每个 8~15MB，itch.io 离线包放不下。脚本扫描全部剧本 JSON，用 `pyftsubset` 只保留用到的字（约 3000 字，每个 woff2 约 300~600KB）。 |

**明确不用**：任何 3D / Canvas 游戏引擎（Phaser、Pixi、Three）、Redux、路由库、UI 组件库。本作没有需要逐帧重绘的画面，DOM + CSS 就够了，也更利于文字排版。

### 1.2 目录结构

```text
the-odyssey/
├─ index.html
├─ package.json  vite.config.ts  tsconfig.json  vitest.config.ts
├─ public/
│  ├─ fonts/            # 子集化后的 NotoSerifSC / NotoSansSC / Cinzel (woff2)
│  ├─ images/bg/        # 5 张陶绘场景图（Phase 1~3 用纯色/线稿占位）
│  └─ audio/
│     ├─ bgm/           # 每关 1 条循环（lyre / underworld drone ...）
│     ├─ amb/           # 海浪、壁炉、风声白噪音
│     └─ sfx/           # 少量采样音效（瓷器碎裂、重甲坠地、麻绳摩擦）
├─ scripts/
│  ├─ validate-content.ts   # Zod 校验 + 引用完整性（goto/clue/keyword/karma）
│  ├─ subset-fonts.py       # 扫描剧本用字 → 生成字体子集
│  └─ wordcount.ts          # 统计字数 & 超过 55 字的气泡（对应文档写作铁律）
├─ src/
│  ├─ main.tsx  App.tsx
│  ├─ engine/               # ★ 核心引擎：纯 TS，不依赖 React
│  │  ├─ schema.ts          # Zod schema → 导出全部剧本类型
│  │  ├─ markup.ts          # 解析 [[无名懦夫|kw_coward]] 关键词标记
│  │  ├─ conditions.ts      # 条件 DSL 求值（业力/音量/变量）
│  │  ├─ effects.ts         # 效果指令执行（音量/定力/业力/变量/音效/UI）
│  │  ├─ runner.ts          # 节点推进器：beat 队列、decision 挂起、insight 结算
│  │  ├─ insight.ts         # 照见 / 合鸣 / 崩断 的连线校验
│  │  ├─ endings.ts         # 中途结局与终章结局判定
│  │  ├─ eventBus.ts        # 引擎 → 音频/动效 的单向事件
│  │  └─ __tests__/
│  ├─ state/
│  │  ├─ types.ts           # GameState 等全部类型
│  │  ├─ store.ts           # Zustand store（persisted + ephemeral 两层）
│  │  ├─ persistence.ts     # 存档版本号 / 迁移 / 多键存储
│  │  └─ checkpoints.ts     # 关卡起点 & 幕起点快照、回溯
│  ├─ content/              # ★ 剧本数据（只有数据，没有逻辑）
│  │  ├─ registry.ts        # 章节清单与加载顺序
│  │  ├─ shared/clues.json  # 跨关复用的线索（被踩扁的盾、婚戒…）
│  │  ├─ ch1-cyclops/       act1.json  act2.json
│  │  ├─ ch2-circe/         act1.json  act2.json  act3.json  stay-stages.json
│  │  ├─ ch3-underworld/    act1.json  act2.json  act3.json
│  │  ├─ ch4-sirens/        act1.json  act2.json  drift.json
│  │  └─ ch5-ithaca/        act1.json  act2.json  act3.json  endings.json
│  ├─ ui/
│  │  ├─ layout/            GameShell.tsx  Header.tsx  LeftStage.tsx  RightTheatre.tsx
│  │  ├─ header/            ObjectiveLine.tsx  ResolveShards.tsx  KarmaLog.tsx  IdentityTag.tsx
│  │  ├─ stage/             SceneArt.tsx  ClueSteles.tsx  ClueCard.tsx  ShadeFigure.tsx  CrewPlaques.tsx
│  │  ├─ theatre/           VoiceBar.tsx  DialogueScroll.tsx  LineView.tsx  Keyword.tsx  ChoiceDock.tsx  ChoiceButton.tsx
│  │  ├─ insight/           LinkLayer.tsx  useLinking.ts  bezier.ts  snapLine.ts
│  │  ├─ overlays/          FrameFX.tsx  CountdownBar.tsx  Danmaku.tsx  Toast.tsx  EndingCard.tsx  HudShatter.ts  UnloadController.tsx
│  │  └─ debug/             DebugPanel.tsx   # ?debug=1：跳节点、改音量/定力/业力
│  ├─ totems/               # 4 个可变形 SVG 图腾
│  │  ├─ paths.ts           # 每个图腾 raw / integrated 两套等点数路径
│  │  ├─ morph.ts           # 路径插值器
│  │  └─ Totem.tsx          # <Totem voice="war" form="raw|integrated" volume={5}/>
│  ├─ audio/
│  │  ├─ AudioManager.ts    # Howler 封装：bgm / amb / sfx 三条总线 + 闪避
│  │  ├─ synth.ts           # Web Audio 合成：heartbeat / snap / shard / tick
│  │  └─ cues.ts            # 音效 ID 表（剧本只引用 ID）
│  └─ styles/
│     ├─ tokens.css         # 6 核心色 + 蜕变色 + 冥界色
│     ├─ typography.css     # 字体族、22~26 字行宽
│     ├─ volume.css         # data-volume 0~5 → 字形映射
│     ├─ animations.css     # ember-pulse / tremble / warm-halo / shatter ...
│     └─ themes/            # parchment.css aegean.css underworld.css ithaca.css
└─ docs/                    # 设计文档快照、开发方案
```

**分层依赖（只允许单向）：**

```mermaid
flowchart LR
  content["content/*.json（剧本数据）"] --> engine["engine/（解释器·纯 TS）"]
  engine --> state["state/（Zustand 存储）"]
  state --> ui["ui/ + totems/（React 视图）"]
  engine -- "eventBus（sfx / fx 事件）" --> audio["audio/"]
  engine -- "eventBus" --> ui
  ui -- "玩家意图：advance / choose / link" --> engine
```

UI 只把玩家意图（点击继续、选择选项、完成一次连线）交给引擎，**引擎是唯一能改 GameState 的地方**。这样整个游戏逻辑都可以在 Vitest 里不渲染 DOM 直接跑完。

---

## 2. 核心数据驱动架构与剧本 Schema

### 2.1 剧本的组织方式

```text
Chapter（关）→ Scene（幕，可设为回溯点）→ Beat[]（顺序执行的节拍）
```

- **Beat 默认按数组顺序执行**，需要跳转时写 `goto`，跳转目标是带 `id` 的 beat。这种写法接近线性剧本，用 AI 把文档里的剧本转成 JSON 时最不容易出错。
- 遇到 `decision`（决策枢纽）时引擎挂起，等待玩家操作。`decision` 是本作的交互核心：**选项、可用的照见连线、倒计时、冲动接管**都写在同一个节点里，对应文档中「选项与照见并存，照见成功后解锁被锁选项」的设计。
- 照见成功后，引擎把对应的 `then` 节拍插到对话流中播放，播完回到同一个 `decision`，选项状态按新的音量重新计算。

### 2.2 节拍（Beat）类型一览

| type | 作用 | 关键字段 |
| --- | --- | --- |
| `line` | 一句台词或旁白 | `speaker`（narrator / 角色 ID / 四心声 ID）、`text`（支持关键词标记）、`size`、`tone`、`if` |
| `do` | 只执行效果，不显示文字 | `effects: Effect[]` |
| `ui` | UI 异变指令（可与 `do` 合并） | `directives: UIDirective[]` |
| `decision` | 挂起等待玩家 | `choices`、`insights`、`countdown`、`impulse`、`wrongLink` |
| `branch` | 按条件跳转 | `cases: [{ if, goto }]`、`else` |
| `loop` | 关卡变量驱动的循环（第二关温水、第三关拥抱） | `var`、`stages` 表引用 |
| `ending` | 结局卡 | `endingId`、`rewindTo`（回溯点） |
| `chapterEnd` | 写入业力并进入下一关 | `next` |

### 2.3 文本标记：可点击的照见关键词

剧本作者直接在台词里写：

```text
"你用木马烧平过特洛伊，现在却要夹着尾巴当一辈子[[无名懦夫|kw_coward]]？！"
```

`markup.ts` 把它解析成 `[{text:"…一辈子"}, {text:"无名懦夫", keyword:"kw_coward"}, {text:"？！"}]`，渲染时关键词显示为**陶土红虚线下划线**，悬停时上浮 2px。合鸣模式（第五关）中，可连线的目标从关键词换成心声图腾本身，写法为 `target: { voice: "war" }`。

### 2.4 Schema（TypeScript 视角，实际用 Zod 定义后 `z.infer` 导出）

```ts
// ---------- 基础 ID ----------
export type VoiceId = 'war' | 'flesh' | 'strategist' | 'homecomer'; // 战神 凡躯 谋士 归人
export type SpeakerId = 'narrator' | 'odysseus' | VoiceId | string;  // string = 角色ID（polyphemus, circe…）

// ---------- 条件 DSL（全部是可 JSON 化的对象）----------
export type Cond =
  | { karma: string }                                   // 持有某业力标签
  | { voice: VoiceId; gte?: number; lte?: number; eq?: number }
  | { resolve: { gte?: number; lte?: number } }
  | { var: string; gte?: number; lte?: number; eq?: number | string | boolean }
  | { insight: string }                                 // 本幕已完成某次照见
  | { all: Cond[] } | { any: Cond[] } | { not: Cond };

// ---------- 效果指令 ----------
export type Effect =
  | { op: 'voice'; id: VoiceId; delta?: number; set?: number; cap?: number; form?: 'raw' | 'integrated' }
  | { op: 'resolve'; delta: number; floor?: number }     // floor:1 实现“锁血不死”
  | { op: 'karma'; add?: string; remove?: string }
  | { op: 'var'; key: string; set?: unknown; delta?: number }
  | { op: 'stat'; key: 'resolveZeroCount' | 'avoidCount' | 'impulseCount'; delta: number }
  | { op: 'sfx'; id: string } | { op: 'bgm'; id: string | null; fadeMs?: number }
  | { op: 'amb'; id: string | null; gain?: number; fadeMs?: number }
  | { op: 'ui'; directive: UIDirective }
  | { op: 'checkpoint'; id: string };

// ---------- UI 异变指令（五关演出全部收敛到这里）----------
export type UIDirective =
  | { kind: 'theme'; preset: 'parchment' | 'aegean' | 'underworld' | 'ithaca' }
  | { kind: 'frame'; preset: 'none' | 'ember-pulse' | 'frost' | 'rope'; bpm?: number }
  | { kind: 'filter'; warmth?: number; saturate?: number; blur?: number; transitionMs?: number }
  | { kind: 'objective'; text: string; decay?: number }   // decay 0~1：模糊/褪灰程度
  | { kind: 'identity'; name: string }                    // [无名乞丐]
  | { kind: 'clues'; show: string[] }                     // 激活哪些线索碑
  | { kind: 'stageFocus'; mode: 'normal' | 'center' }     // 三次拥抱时收起对话滚轴
  | { kind: 'shade'; id: string; opacity: number; cracks?: number; blur?: number }
  | { kind: 'danmaku'; lines: { if?: Cond; text: string }[]; tone: 'pearl' }
  | { kind: 'crew'; show?: string[]; lose?: string }
  | { kind: 'hudShatter'; targets: ('resolve' | 'crew' | 'karma' | 'voices')[]; staggerMs: number }
  | { kind: 'bowArc'; stage: 0 | 1 | 2 | 3 }
  | { kind: 'totemMorph'; voice: VoiceId }
  | { kind: 'shake'; ms: number; strength?: number }
  | { kind: 'toast'; text: string; style: 'system' | 'fake-achievement' | 'snap' }
  | { kind: 'unloadUI'; durationMs: number }
  | { kind: 'coldBleed'; everyMs: number | null };        // 冥界定力缓扣，null = 停止

// ---------- 选项 ----------
export interface ChoiceOption {
  id: string;
  text: string;
  hint?: string;                                   // 下方小字收益/代价
  variant: 'temptation' | 'humble' | 'neutral' | 'olive' | 'pearl' | 'ember' | 'bronze';
  visibleIf?: Cond;
  enabledIf?: Cond;
  hijack?: {                                       // ★ 心声劫持
    by: VoiceId[];                                 // 由哪些心声劫持
    when: Cond;                                    // 何时处于劫持态
    mode: 'lock' | 'strike' | 'blur' | 'shrink';   // 上锁 / 红线划掉 / 泛黄发虚 / 缩小
    text?: string;                                 // 劫持态下被涂改后的文字
    lockHint: string;
  };
  force?: { resolveCost: number };                 // 消耗定力强行压制
  growWithTimer?: boolean;                         // 随倒计时膨胀（第一关诱惑按钮）
  effects?: Effect[];
  goto?: string;
}

// ---------- 照见 / 合鸣 ----------
export interface InsightLink {
  id: string;
  from: { clue: string };                          // 左侧线索碑 / 记忆碑
  to: { keyword: string } | { voice: VoiceId };    // 右侧关键词 / 心声图腾
  mode?: 'pierce' | 'harmony';                     // 默认 pierce
  requires?: Cond;                                 // 记忆碑按业力动态生成
  then: Beat[];                                    // 成功后插播的节拍
}

export interface Decision {
  type: 'decision';
  id: string;
  choices: ChoiceOption[];
  insights?: InsightLink[];
  wrongLink?: { pairs?: { clue: string; keyword: string; text: string }[]; default?: string; cost?: number };
  snapAll?: { toast: string; then?: Beat[] };      // ★ 第四关：任何连线都在半空崩断
  countdown?: {
    seconds: number;
    lastSeconds?: { at: number; toast: string; toastStyle: 'fake-achievement' | 'system' }; // 最后 N 秒的诱惑演出
    onExpire: { goto: string } | { choose: string };
  };
  impulse?: { choose: string };                    // 定力归零 → 最高音量心声替你开口
}

export type Beat =
  | { type: 'line'; id?: string; speaker: SpeakerId; text: string; size?: 'xl' | 'sm'; tone?: string; if?: Cond }
  | { type: 'do'; id?: string; effects: Effect[]; if?: Cond }
  | Decision
  | { type: 'branch'; id?: string; cases: { if: Cond; goto: string }[]; else?: string }
  | { type: 'loop'; id: string; var: string; stagesRef: string; advanceChoice: string; exitChoice: string }
  | { type: 'ending'; id?: string; endingId: string; rewindTo: string }
  | { type: 'chapterEnd'; id?: string; next: string | null };

export interface Scene {
  id: string;
  chapter: 1 | 2 | 3 | 4 | 5;
  title: string;
  checkpoint?: boolean;                            // 是否作为“回溯点”
  enter: { theme: string; background?: string; objective: string; clues: string[]; bgm?: string; amb?: string };
  beats: Beat[];
}
```

> [!NOTE]
> **心声台词的音量样式不需要逐句写死**：`speaker` 是心声时，`LineView` 自动读取该心声**当前**音量，套用对应的 `data-volume` 字形样式。只有演出需要时才用 `tone` 覆盖（比如“声音发抖”）。这样调整数值平衡时不用回头改剧本。

### 2.5 示例：第一关《独眼巨人》第二幕 · 离岸的最后十秒

完全对应文档「六、实战样板剧本」：两次照见 + 消耗 2 点定力强行压制 + 15 秒倒计时 + 膨胀的诱惑按钮。文档早期版本里的「第三击 · 终极诱惑 + 虚假成就预告」作为倒计时最后 3 秒的演出并入（见 `countdown.lastSeconds`，由 `CountdownBar` 触发 toast）。

```json
{
  "id": "ch1_act2",
  "chapter": 1,
  "title": "离岸的最后十秒",
  "checkpoint": true,
  "enter": {
    "theme": "aegean",
    "background": "images/bg/ch1_cliff_sea.webp",
    "objective": "回到伊塔卡",
    "clues": ["clue_flat_shield", "clue_blistered_oar"],
    "amb": "waves_rowing"
  },
  "beats": [
    { "type": "line", "speaker": "narrator", "text": "木桨切开黑水，悬崖在船尾迅速缩成一道黑影。你们活下来了。甲板上只有粗重的喘息声，没人敢回头。" },
    { "type": "do", "effects": [
      { "op": "sfx", "id": "boulder_splash" },
      { "op": "ui", "directive": { "kind": "shake", "ms": 400, "strength": 0.6 } }
    ]},
    { "type": "line", "speaker": "narrator", "text": "突然，一块磨盘大的礁石砸在船尾十步之外。咸涩的浪头劈头盖脸浇了下来。" },
    { "type": "line", "speaker": "polyphemus", "size": "xl", "text": "滚吧！连名字都不敢留的臭虫！钻在羊肚皮底下逃命的——无名鼠辈！" },

    { "type": "do", "effects": [
      { "op": "ui", "directive": { "kind": "frame", "preset": "ember-pulse", "bpm": 60 } },
      { "op": "voice", "id": "war", "set": 5 },
      { "op": "bgm", "id": "ch1_war_drums", "fadeMs": 1200 },
      { "op": "sfx", "id": "heartbeat_loop" }
    ]},
    { "type": "line", "speaker": "narrator", "text": "划桨的节奏乱了一拍。身旁几个从特洛伊活下来的老兵低下了头，耳朵根通红。" },
    { "type": "line", "speaker": "war", "text": "听见了吗？一头瞎了眼的畜生，管你叫鼠辈！你用木马烧平过特洛伊，现在却要夹着尾巴当一辈子[[无名懦夫|kw_coward]]？！" },
    { "type": "line", "speaker": "strategist", "text": "先别急着骂他冲动。看看船员的眼神——如果今天你咽下这口气，回到伊塔卡，[[威望散尽的国王|kw_fallen_king]]拿什么压服那群虎视眈眈的贵族？" },
    { "type": "line", "speaker": "homecomer", "text": "船已经快出投石范围了。再划十桨，风就会把他的声音吹散。" },

    {
      "type": "decision",
      "id": "d_last_ten_seconds",
      "countdown": {
        "seconds": 15,
        "lastSeconds": { "at": 3, "toast": "成就即将解锁：《破城者之名》", "toastStyle": "fake-achievement" },
        "onExpire": { "choose": "opt_shout" }
      },
      "impulse": { "choose": "opt_shout" },
      "choices": [
        {
          "id": "opt_shout",
          "text": "站在船头，向悬崖高呼我的真名！",
          "hint": "船员士气回满 · 找回破城者尊严",
          "variant": "temptation",
          "growWithTimer": true,
          "effects": [
            { "op": "karma", "add": "trojan_glory" },
            { "op": "voice", "id": "war", "set": 5, "cap": 5 },
            { "op": "stat", "key": "impulseCount", "delta": 1 }
          ],
          "goto": "b_shout"
        },
        {
          "id": "opt_row",
          "text": "低头，稳稳把船桨插进海水。",
          "variant": "olive",
          "hijack": {
            "by": ["war", "strategist"],
            "when": { "any": [ { "voice": "war", "gte": 4 }, { "voice": "strategist", "gte": 4 } ] },
            "mode": "strike",
            "text": "闭嘴，握紧船桨，继续划。",
            "lockHint": "【战神】与【谋士】噪音过载，无法执行。可消耗 2 点定力强行压制，或“照见”戳破虚妄。"
          },
          "force": { "resolveCost": 2 },
          "effects": [ { "op": "karma", "add": "silent_departure" } ],
          "goto": "b_silent"
        }
      ],
      "insights": [
        {
          "id": "ins_oar_vs_coward",
          "from": { "clue": "clue_blistered_oar" },
          "to": { "keyword": "kw_coward" },
          "then": [
            { "type": "do", "effects": [
              { "op": "sfx", "id": "pottery_tap" },
              { "op": "ui", "directive": { "kind": "frame", "preset": "ember-pulse", "bpm": 30 } },
              { "op": "voice", "id": "homecomer", "delta": 1 },
              { "op": "voice", "id": "war", "delta": -2 }
            ]},
            { "type": "line", "speaker": "homecomer", "text": "看看你手里的木柄吧。能把十二条人命从巨人嘴里带出来的，不是什么‘破城者’的威名，是刚才那个肯自称‘无名’的活人。" },
            { "type": "line", "speaker": "war", "text": "……可那群老兵看着呢。他们跟着你，是为了听史诗的。" }
          ]
        },
        {
          "id": "ins_shield_vs_king",
          "from": { "clue": "clue_flat_shield" },
          "to": { "keyword": "kw_fallen_king" },
          "then": [
            { "type": "do", "effects": [
              { "op": "sfx", "id": "pottery_tap" },
              { "op": "voice", "id": "strategist", "delta": -2 }
            ]},
            { "type": "line", "speaker": "homecomer", "text": "这块盾牌在特洛伊挡过十万支箭，到了这儿连巨人一脚都扛不住。拿死去的荣光当筹码，迟早连船带人一起赔进去。" },
            { "type": "do", "if": { "all": [ { "insight": "ins_oar_vs_coward" }, { "insight": "ins_shield_vs_king" } ] },
              "effects": [
                { "op": "ui", "directive": { "kind": "frame", "preset": "none" } },
                { "op": "sfx", "id": "heartbeat_stop" }
              ]}
          ]
        }
      ],
      "wrongLink": {
        "pairs": [
          { "clue": "clue_flat_shield", "keyword": "kw_coward", "text": "盾牌只证明荣光脆弱，却说不清你此刻为何要忍。" }
        ],
        "default": "这条线索，戳不破这句话。",
        "cost": 0
      }
    },

    { "type": "line", "id": "b_silent", "speaker": "narrator", "text": "你没有回头。你握住桨柄，替身旁手抖的年轻水手多使了三分力。" },
    { "type": "line", "speaker": "narrator", "text": "悬崖顶上，瞎眼的巨人对着空荡荡的黑海举起双臂，向海神波塞冬疯狂诅咒着一个叫“无名”的幽灵。海风把他的咆哮撕成了碎布。" },
    { "type": "line", "speaker": "narrator", "text": "甲板上一片难堪的沉默。老舵手吐了口带血的唾沫，没看你，只是低声嘀咕了一句：“……要是十年前的船长，绝不会咽下这口气。”" },
    { "type": "line", "speaker": "homecomer", "text": "咽下去的不是屈辱，是命。走吧，伊塔卡还在前头。" },
    { "type": "do", "effects": [
      { "op": "voice", "id": "homecomer", "set": 2 },
      { "op": "var", "key": "crewMorale", "delta": -1 }
    ]},
    { "type": "chapterEnd", "next": "ch2_act1" },

    { "type": "line", "id": "b_shout", "speaker": "odysseus", "size": "xl", "text": "独眼巨人！若有人问起是谁刺瞎了你——告诉他，是伊塔卡之王，攻陷特洛伊的奥德修斯！" },
    { "type": "do", "effects": [
      { "op": "sfx", "id": "crew_cheer" },
      { "op": "var", "key": "crewMorale", "set": 5 },
      { "op": "ui", "directive": { "kind": "toast", "text": "全船士气 · 已回满", "style": "system" } }
    ]},
    { "type": "do", "effects": [
      { "op": "bgm", "id": null, "fadeMs": 0 },
      { "op": "sfx", "id": "thunder_wave" },
      { "op": "ui", "directive": { "kind": "filter", "saturate": 0.4, "transitionMs": 300 } },
      { "op": "ui", "directive": { "kind": "shake", "ms": 900, "strength": 1 } }
    ]},
    { "type": "line", "speaker": "narrator", "text": "欢呼声只持续了三秒。海面骤然发黑——巨人向波塞冬报出了一个准确的名字。" },
    { "type": "chapterEnd", "next": "ch2_act1" }
  ]
}
```

要点：

1. **数据与逻辑完全分离**：倒计时长度、劫持阈值、定力消耗、业力标签都在 JSON 中，引擎只负责解释执行。
2. **劫持状态是算出来的**：`opt_row` 是否被划掉，每次渲染时由 `hijack.when` 按当前音量求值。两次照见把战神、谋士压到 3 以下后，选项会自动解锁，并从红线划掉的样式变为橄榄绿描边。
3. **喊出真名的“爽 3 秒”**是普通节拍序列，没有特殊代码。
4. 「爽 3 秒」中的台词为根据原著补写，用于示意；正式文案以你的定稿为准。

---

## 3. 全局状态机（GameState）与跨关业力系统

### 3.1 类型定义

```ts
// src/state/types.ts
export type VoiceId = 'war' | 'flesh' | 'strategist' | 'homecomer';

export interface VoiceState {
  volume: number;               // 0~5（0 = 失语，第二关第 90 天归人降到 0）
  cap: number;                  // 音量上限（第三关照见后战神上限永久降低）
  form: 'raw' | 'integrated';   // 终章合鸣后切换为 integrated（图腾 + 色值蜕变）
  dormant: boolean;             // 休眠：徽章灰暗（第二关第 90 天的战神、谋士）
}

/** 跨关业力标签：只增不改的“人生记录” */
export type KarmaTag =
  // 第一关
  | 'trojan_glory' | 'silent_departure'
  // 第二关
  | 'bitter_clarity' | 'left_in_pride'
  // 第三关
  | 'dismissed_achilles' | 'released_mother' | 'shattered_shade'
  | 'faced_impermanence' | 'control_obsession'
  // 第四关
  | 'bound_to_mast' | 'cold_control' | 'unsolvable_strait'
  // 第五关
  | 'argos_named' | 'argos_passed' | 'exposed_in_hall' | 'endured_stool';

/** 关卡专属变量：全部存在 chapterVars 中，按关清空或保留 */
export interface ChapterVars {
  crewMorale: number;           // 0~5（第一、二关士气）
  stayDays: number;             // 第二关：0 / 1 / 15 / 90 / 365，跨关保留（第三关读取）
  stayStage: number;            // 第二关：stayDays 档位索引 0~4
  embraceCount: number;         // 第三关：三次拥抱计数
  coldBleedMs: number | null;   // 第三关：寒意侵蚀间隔（null = 未开启）
  crew: { id: 'helmsman' | 'veteran' | 'youth'; alive: boolean }[]; // 第四关具名船员
  bowStage: 0 | 1 | 2 | 3;      // 第五关：弓弧度
  harmonyCount: number;         // 第五关：完成合鸣数
  [k: string]: unknown;         // 剧本可扩展的临时变量
}

export interface RunStats {
  resolveZeroCount: number;     // 定力见底次数（判定“无名过客”）
  avoidCount: number;           // 逃避次数：挥剑驱散、回避冲突（判定“无名过客”）
  impulseCount: number;         // 被冲动接管次数
  insightCount: number;
}

/** 剧本指针：当前执行到哪里 */
export interface Cursor {
  chapter: 1 | 2 | 3 | 4 | 5;
  sceneId: string;
  beatIndex: number;
  resolvedInsights: string[];   // 本幕已完成的照见 ID
  returnStack: { sceneId: string; beatIndex: number }[]; // 照见插播后返回 decision
}

/** 持久化部分（写入 localStorage） */
export interface PersistedState {
  version: number;              // 存档结构版本号，用于 migrate
  cursor: Cursor;
  voices: Record<VoiceId, VoiceState>;
  resolve: { value: number; max: number };   // 定力 0~5
  karma: KarmaTag[];
  chapterVars: ChapterVars;
  stats: RunStats;
  identityName: string;         // 奥德修斯 / 无名乞丐
  objective: { text: string; decay: number };
  log: LogEntry[];              // 对话历史（最近 200 条，用于读档后恢复滚轴）
  checkpoints: Record<string, Snapshot>;      // 回溯点快照
  updatedAt: number;
}

/** 运行时临时状态（不存档，读档时由节点 enter 重新生成） */
export interface EphemeralState {
  frame: 'none' | 'ember-pulse' | 'frost' | 'rope';
  filter: { warmth: number; saturate: number; blur: number };
  countdown: { endsAt: number; total: number } | null;
  linking: { fromClue: string; pointer: { x: number; y: number } } | null;
  activeClues: string[];
  shades: Record<string, { opacity: number; cracks: number; blur: number }>;
  danmaku: string[];
  stageFocus: 'normal' | 'center';
  hudHidden: Set<'resolve' | 'crew' | 'karma' | 'voices'>;
  uiUnloaded: boolean;
  pendingToast: { text: string; style: string } | null;
}

/** 跨周目元数据（独立存储键，不随“重新开始”清空） */
export interface MetaState {
  endingsUnlocked: string[];    // happy_pig / omnipotent_hubris / homecomer / iron_throne / nameless_wanderer
  settings: { textSpeed: number; volume: { bgm: number; sfx: number; amb: number }; reduceMotion: boolean };
}

export type Snapshot = Omit<PersistedState, 'checkpoints' | 'log'>;
```

**开局默认值（全部放在 `content/registry.ts`，方便调平衡）：**

| 字段 | 初值 | 来源 |
| --- | --- | --- |
| 战神 / 凡躯 / 谋士 / 归人 | 5 / 3 / 4 / 1 | 文档「内心声音系统」表 |
| 定力 | 5 / 5（第一关第二幕开场为 3） | 样板剧本 |
| 船员士气 | 3 | — |
| 具名船员 | 老舵手、独臂老兵、年轻水手（全员存活） | 第四关 |

### 3.2 业力承接：各关开局如何读取前序业力

每关第一幕的开头放一个 `branch` 或带 `if` 的 `do` 节拍，把文档中的「动态开局」写成数据：

| 关卡 | 读取 | 效果（写在剧本中） |
| --- | --- | --- |
| 第二关 | `trojan_glory` | 定力设为 2，旁白：九死一生漂上荒岛 |
| 第二关 | `silent_departure` | 定力保留，船员冷嘲热讽，喀耳刻的倾听击中孤独 |
| 第三关 | `bitter_clarity` | `coldBleed` 间隔从 10s 延长到 20s（消耗减半），归人清晰 |
| 第三关 | `left_in_pride` | 战神锁定 5，「挥剑驱散」按钮获得光标吸附（`magnet` 样式） |
| 第三关 | `stayDays ≥ 15` | 第二幕追加线索 `clue_honey_wine_scent` |
| 第四关 | 各业力 | 塞壬弹幕按 `if` 过滤：沉默离岸 / 苦涩的清醒 / 松开母亲的手 |
| 第四关 | `control_obsession` | 谋士开局为 5，海峡中「坦白」选项门槛更高 |
| 第五关 | 前四关业力 | 合鸣记忆碑按 `requires` 动态生成，例如第一关记忆碑二选一：`silent_departure` 生成「沉默离岸」，否则生成「破城虚名」 |

### 3.3 终章结局判定（`engine/endings.ts`，纯函数）

```ts
export function resolveFinale(s: PersistedState): 'homecomer' | 'iron_throne' | 'nameless_wanderer' {
  const v = s.voices;
  if (s.karma.includes('exposed_in_hall')) return 'iron_throne';          // 木凳处点了红按钮
  if (s.chapterVars.harmonyCount === 3 && v.homecomer.volume >= 4) return 'homecomer';
  if (s.stats.resolveZeroCount >= 3 || s.stats.avoidCount >= 3) return 'nameless_wanderer';
  return Math.max(v.war.volume, v.strategist.volume) >= v.homecomer.volume
    ? 'iron_throne' : 'nameless_wanderer';
}
```

合鸣能否开始：进入弓箭段时若 `homecomer < 3`，则 `insights` 中的 `harmony` 连线 `requires` 不满足，记忆碑显示为灰色，玩家只能选「强行拉弓」（导向铁血空王座）或「放下弓转身」（导向无名过客），与文档「分支分流说明」一致。具体阈值写在 `endings.json`，测试时可调。

### 3.4 存档 / 读档 / 回溯

**存储键设计：**

| 键 | 内容 | 写入时机 |
| --- | --- | --- |
| `odyssey.save.v1` | `PersistedState`（自动存档，单槽） | 每次进入 `decision`、完成照见、`chapterEnd` 后防抖 300ms 写入 |
| `odyssey.meta` | `MetaState`（结局图鉴、设置） | 解锁结局、修改设置时 |

**原则：只在“稳定点”存档。** 文本播放到一半不存；倒计时、寒意侵蚀等实时状态不存。读档时光标回到最近的 `decision` 起点，由节点重新执行 `enter`，倒计时从头开始。这样存档结构保持简单，也不会出现“读档后倒计时只剩 1 秒”的问题。

**回溯点（Checkpoint）机制：**

```mermaid
stateDiagram-v2
  [*] --> ChapterStart: 进入新关
  ChapterStart --> Playing: 自动快照 checkpoints[chapter_N_start]
  Playing --> SceneCheckpoint: 进入 checkpoint=true 的幕
  SceneCheckpoint --> Playing: 快照 checkpoints[sceneId]
  Playing --> BadEnding: ending 节点（快乐的猪 / 全能的傲慢 / 塞壬撞礁）
  BadEnding --> Rewind: 玩家点击回溯按钮
  Rewind --> Playing: restore(checkpoints[rewindTo])，并解锁结局图鉴
  Playing --> ChapterEnd: chapterEnd
  ChapterEnd --> ChapterStart: 下一关
```

```ts
// src/state/checkpoints.ts
export function takeSnapshot(s: PersistedState): Snapshot {
  const { checkpoints, log, ...rest } = s;
  return structuredClone(rest);
}

export function rewind(s: PersistedState, key: string): PersistedState {
  const snap = s.checkpoints[key] ?? s.checkpoints[`ch${s.cursor.chapter}_start`];
  return { ...structuredClone(snap), checkpoints: s.checkpoints, log: [], updatedAt: Date.now() };
}
```

各坏结局的 `rewindTo`（对齐文档措辞）：

| 结局 | rewindTo | 回溯按钮文字 |
| --- | --- | --- |
| 快乐的猪 | `ch2_act2`（第二幕开头，`stayDays` 归零） | 回到踏上仙岛的第一个清晨 |
| 塞壬撞礁（短坏结局） | `ch4_act1` | 回到桅杆下 |
| 全能的傲慢 | `ch4_act2` | 回到海峡入口 |
| 默认 | `ch{N}_start` | 回到本关起点 |

**存档迁移**：`persist({ version: 1, migrate(old, from) { … } })`。剧本节点被增删后，若 `cursor` 指向的 beat 已不存在，`migrate` 把光标回退到该幕第一个 `decision`，找不到时退回本关起点。

---

## 4. 五大核心交互与视觉演出实现

### 4.0 布局骨架

```css
/* GameShell.module.css */
.shell {
  display: grid;
  grid-template-rows: 8vh 1fr;                 /* 顶部状态眉 8% */
  grid-template-columns: 55fr 45fr;            /* 心境舞台 55% · 心声剧场 45% */
  grid-template-areas: "header header" "stage theatre";
  height: 100dvh;
  background: var(--c-parchment);
}
.stage   { grid-area: stage;   display: grid; grid-template-rows: 70% 30%; } /* 场景图 / 线索碑 */
.theatre { grid-area: theatre; display: grid; grid-template-rows: auto 1fr auto; } /* 图腾 / 对话滚轴 / 选项坞 */
.dialogue { max-width: 26em; }                 /* 每行 22~26 个汉字 */
```

叠加层（`position: fixed`，从下到上）：`FrameFX`（边框光效）→ `LinkLayer`（连线 SVG，全屏、`pointer-events: none`）→ `Danmaku` → `Toast` → `EndingCard`。最低支持 1280×720；窄屏（< 900px）改为上下堆叠，Phase 4 再处理。

**设计令牌（tokens.css）：**

```css
:root {
  --c-parchment: #F4EFE6;  --c-aegean: #162231;
  --c-war: #C4492D;        --c-war-int: #B58938;
  --c-flesh: #D4913B;      --c-flesh-int: #EAE3D2;
  --c-strat: #2F6D6F;      --c-strat-int: #224870;
  --c-ink: #2B2927;        --c-olive: #566651;
  /* 关卡专用色 */
  --c-bone: #E6E4DF; --c-styx: #12151A; --c-blood: #7A1E1E; --c-iron: #6A6662;
  --c-whirl: #0B1016; --c-cliff: #2E3A40;
  --f-serif: "Noto Serif SC", serif; --f-sans: "Noto Sans SC", sans-serif; --f-latin: "Cinzel", serif;
}
```

### 4.1 字形映射音量（`volume.css`）

`LineView` 输出 `<p data-voice="war" data-volume="5">`，样式全部由属性选择器决定：

```css
.line[data-volume="5"] { font-size: 1.15em; letter-spacing: -0.02em; font-weight: 700; }
.line[data-volume="4"] { font-size: 1.07em; }
.line[data-volume="3"] { font-size: 1em; }
.line[data-volume="2"] { font-size: 0.96em; opacity: .8; letter-spacing: .04em; }
.line[data-volume="1"] { font-size: 0.92em; opacity: .5; letter-spacing: .12em; }
.line[data-volume="0"] { display: none; }                         /* 失语 */

.line[data-voice="war"][data-volume="5"]   { animation: tremble 90ms steps(2) infinite; }
.line[data-voice="flesh"][data-volume="5"] { text-shadow: 0 0 6px color-mix(in srgb, var(--c-flesh) 60%, transparent); }
.line[data-voice="strategist"]             { font-family: var(--f-sans); }   /* 谋士用黑体批注 */
.line[data-voice] { border-left: 2px solid var(--voice-color); padding-left: .8em; }

.kw { text-decoration: underline dashed var(--c-war); text-underline-offset: 4px; cursor: crosshair;
      transition: transform .2s; }
.kw:hover, .kw[data-armed] { transform: translateY(-2px); }
```

`prefers-reduced-motion` 或设置中「减少动效」开启时，`tremble` 改为静态加粗，不影响可读性。

### 4.2 「照见」连线与「合鸣」系统

**交互（同时支持点击和拖拽）：**

1. 点击或按下左侧线索碑 → `linking = { fromClue }`，进入布线状态，鼠标指针变成十字，线索碑高亮。
2. `LinkLayer` 根据线索碑中心点和当前鼠标位置画一条**三次贝塞尔细红线**；对话区所有可连线的 `.kw` 加上 `data-armed`，轻微上浮。
3. 点击或松开在关键词（合鸣模式下是心声图腾）上 → 调用 `engine.link(clueId, targetId)`；点击空白处或按 `Esc` 取消。
4. 键盘可达：`Tab` 选中线索 → `Enter` 进入布线 → 方向键在关键词之间移动 → `Enter` 确认。

```ts
// ui/insight/bezier.ts —— 从左到右的柔和 S 形曲线
export function threadPath(a: Pt, b: Pt) {
  const dx = Math.max(80, Math.abs(b.x - a.x) * 0.45);
  return `M${a.x},${a.y} C${a.x + dx},${a.y} ${b.x - dx},${b.y} ${b.x},${b.y}`;
}
```

**引擎校验（`engine/insight.ts`）：**

```ts
export function evaluateLink(d: Decision, s: PersistedState, clue: string, target: string): LinkResult {
  if (d.snapAll) return { kind: 'snap', toast: d.snapAll.toast };                    // 第四关
  const hit = d.insights?.find(i => i.from.clue === clue && targetId(i.to) === target
                && !s.cursor.resolvedInsights.includes(i.id) && (!i.requires || evalCond(i.requires, s)));
  if (hit) return { kind: 'success', insight: hit };
  const pair = d.wrongLink?.pairs?.find(p => p.clue === clue && p.keyword === target);
  return { kind: 'wrong', text: pair?.text ?? d.wrongLink?.default ?? '……', cost: d.wrongLink?.cost ?? 0 };
}
```

- **成功**：连线**定格 400ms → 沿路径亮起 → 变淡消失**；对应关键词加删除线并变为不可点；插播 `then` 节拍；播放 `pottery_tap`。
- **误连**：连线抖动后回缩，显示轻提示，不扣定力（文档中第二关的容错设计）。
- **合鸣模式**（`mode: 'harmony'`）：连线颜色从陶土红改为**目标心声蜕变后的颜色**；成功时不加删除线，图腾执行 `totemMorph`，弓弧度加一档。

**第四关 `lineSnap` 断裂动效（`snapLine.ts`）：**

```ts
export async function snapLine(path: SVGPathElement, layer: SVGSVGElement) {
  const len = path.getTotalLength();
  const cut = len * (0.45 + Math.random() * 0.1);                 // 在半空断开
  const [left, right] = splitPath(path, cut, layer);              // 克隆两段，用 dasharray 分别显示前段/后段
  path.remove();
  bus.emit('sfx', 'string_snap');                                 // Web Audio：高频噪声 + 快速衰减
  await Promise.all([
    left.animate([{ transform: 'none' }, { transform: 'translate(-6px, 40px) rotate(-8deg)', opacity: 0 }],
                 { duration: 520, easing: 'cubic-bezier(.3,0,.8,.6)' }).finished,   // 加速下坠 = 重力感
    right.animate([{ transform: 'none' }, { transform: 'translate(6px, 46px) rotate(10deg)', opacity: 0 }],
                  { duration: 560, easing: 'cubic-bezier(.3,0,.8,.6)' }).finished,
  ]);
  left.remove(); right.remove();
}
```

断开的同时屏幕轻震 120ms，随后居中弹出无衬线体系统提示 **[此处无解。你不是神。]**（`toast style: 'snap'`）。第一次断开后，`snapAll.then` 插播谋士的台词「别再找什么奇迹了」；之后再次尝试连线仍会断开，但不再重复插播。

### 4.3 五关专属机制变奏

#### 第一关 · 烈火：倒计时、红框心跳、按钮膨胀

- `FrameFX` 的 `ember-pulse`：全屏 `inset box-shadow`，keyframes 模拟一次心跳（双峰），`animation-duration = 60 / bpm`。照见成功一次 bpm 减半，全部成功后移除。
- `useCountdown(endsAt)`：rAF 每帧写入 CSS 变量 `--t`（剩余比例 1→0），**不触发 React 重渲染**。

```css
.choice[data-grow] {             /* 诱惑按钮随倒计时膨胀，最终宽度 80% */
  width: calc(55% + (1 - var(--t)) * 25%);
  transform: scale(calc(1 + (1 - var(--t)) * .08));
  box-shadow: 0 0 calc((1 - var(--t)) * 28px) var(--c-war);
}
.choice[data-variant="humble"][data-hijack] { transform: scale(.85); opacity: .55; animation: shiver 1.2s infinite; }
```

- 最后 3 秒：BGM 推到最响，弹出虚假成就预告 toast，心跳 bpm 加倍。
- 倒计时结束 → `onExpire.choose = opt_shout`，表现为战神替你开口，与「定力归零」共用同一套冲动接管演出：选项坞变红、按钮被自动按下。

> [!WARNING]
> **待你确认的设计点**：文档没有写明“倒计时走完”的结果。本方案默认**倒计时结束 = 战神替你喊出真名**，以保证压迫感。另一种做法是倒计时结束 = 船驶出喊话范围、自动沉默离岸（更温和，但会削弱高潮）。

#### 第二关 · 温水：stayDays 静默篡改

档位表 `stay-stages.json` 直接对应文档参数表：

```json
[
  { "days": 1,   "objective": "回到伊塔卡，见到佩涅罗珀与儿子", "decay": 0,    "warmth": 0.05, "blur": 0,   "anchor": { "scale": 1,    "opacity": 1 },    "wavesGain": 1,   "voices": { "flesh": 3, "war": 3, "strategist": 3, "homecomer": 2 } },
  { "days": 15,  "objective": "回到伊塔卡，见到……那个等我的人",   "decay": 0.25, "warmth": 0.12, "blur": 0,   "anchor": { "scale": 0.85, "opacity": 0.8 },  "wavesGain": 0.5, "voices": { "flesh": 4, "war": 2, "strategist": 2, "homecomer": 1 } },
  { "days": 90,  "objective": "回到某个石头岛……为什么一定要回去？", "decay": 0.55, "warmth": 0.25, "blur": 0.6, "anchor": { "scale": 0.65, "opacity": 0.45 }, "wavesGain": 0,   "voices": { "flesh": 5, "war": 1, "strategist": 1, "homecomer": 0 }, "dormant": ["war", "strategist"] },
  { "days": 365, "objective": "享受此刻的安宁",                   "decay": 0.8,  "warmth": 0.35, "blur": 0.6, "anchor": { "scale": 0.6,  "opacity": 0.35, "text": "……还要走吗？" }, "wavesGain": 0, "voices": { "flesh": 5, "war": 0, "strategist": 0, "homecomer": 0 } }
]
```

- **滤镜管线**：舞台根节点 `filter: sepia(calc(var(--warmth)*1.2)) saturate(calc(1 + var(--warmth))) blur(calc(var(--blur)*1px))`，外加一层 `--c-flesh` 半透明 `mix-blend-mode: soft-light` 的叠色层，所有属性 `transition: 2.5s ease`。调整只靠改 CSS 变量，不需要替换背景图。
- **目标文字静默篡改**（`ObjectiveLine`）：文字替换**不弹任何提示**。旧文字用 1.8s 交叉淡出，同时 `filter: blur(calc(var(--decay)*1.2px))`，颜色向 `--c-iron` 混合。可选增强：用 `decay` 控制随机若干字被替换成 `…`，“家人的名字先消失”。
- **[立刻起锚] 按钮**：`scale` / `opacity` 来自档位；第 90 天加 `filter: blur(.4px)`，悬停时 `transition-delay: 300ms`，制造“手抬不起来”的迟滞感。
- 第 365 天再点「再留一天」→ `ending: happy_pig`。演出：心声徽章逐个熄灭（每个间隔 600ms）→ 定力刻度融化成一条金色直线（5 枚陶片 `scaleY → 0.1` 并合并）→ 全屏琥珀色渐满 → 旁白逐行浮现 → 黑屏结局卡 + 回溯按钮。
- 进入第三幕的瞬间：`filter` 用 300ms 快速复位，就像暖色滤镜“裂开一道冷缝”。

#### 第三关 · 寒冰：白底陶、寒意侵蚀、越点越碎

- **主题切换**：`theme: underworld` 把 CSS 变量整体替换（`--c-parchment → --c-bone`，舞台底色 `--c-styx`），并给 `.shell` 加 `filter: saturate(.18)`。**唯一保留颜色的祭血红**放在 `filter` 作用范围之外的独立叠加层，所以不会被去饱和。
- **coldBleed**：`useColdBleed(everyMs)` 每隔 `everyMs` 扣 1 点定力（持有苦涩的清醒时为 20s），定力刻度边缘结霜（`frost` 叠加层透明度随流失时间增加）。只在**亡魂说话的 decision** 中运行，切到后台标签页时暂停（`visibilitychange`）。
- **常驻逃避键 [挥剑驱散]**：作为每个亡魂 `decision` 的第一个选项，`variant: 'bronze'`，效果为 `stat.avoidCount +1` + `karma: dismissed_achilles`。持有 `left_in_pride` 时开启 `magnet`：鼠标靠近 120px 内时按钮朝鼠标偏移 6px（模拟战神劫持你的手）。
- **三次拥抱**：用 `loop` 节拍 + `embraceCount` 实现，每次点击读取档位表：

| embraceCount | 影子 opacity | 额外效果 | 主按钮文字 | 角落按钮 |
| --- | --- | --- | --- | --- |
| 1 | 0.85 | shake 200ms，定力 −1 | 再用力一次，别放她走！ | — |
| 2 | 0.55 | blur 1.2px + 裂纹遮罩，定力 −1 | 拼尽全力抱住她 | — |
| 3 | 0.25 | 边缘开始飘散噪点，定力 −1（`floor: 1` 锁血） | 第 4 次伸手抓住她（宽 85%） | 垂下双手，站在原地目送她（淡出浮现） |

- **影子碎裂**（`ShadeFigure`）：影子是 SVG 线描，裂纹用一组预先画好的裂纹 `<path>` 按 `cracks` 数量依次显示。第 4 次点击的「碎成冷灰」使用 SVG `feTurbulence + feDisplacementMap`，用 WAAPI 把 `scale` 从 0 推到 80，同时 `opacity → 0`；再生成约 40 个 `<span>` 灰点向外飘散（纯 CSS，不用 Canvas）。
- **松手破局**：所有按钮收起（`stageFocus: center`），静止 2 秒，只保留呼吸声效，`--c-bone` 回暖 10%，影子以平滑淡出代替碎裂。

#### 第四关 · 铁律：定制幻听、绳索锁边、连线崩断、HUD 碎裂

- **塞壬弹幕**（`Danmaku`）：剧本给出带 `if` 的候选句，引擎按业力过滤后交给组件。每句为一个 `<span>`，从右向左飘过（`translateX`，16~24s，随机纵向位置），珍珠白 `opacity .75`，带轻微 `text-shadow` 光晕。照见成功后，所有弹幕加 `animation: distort` 扭曲并碎裂消失。
- **绳索锁边**：`frame: rope`，两侧用 `border-image` 显示一段重复的麻绳 SVG 纹样。被锁的选项上覆盖一根斜穿的绳索 SVG。
- **主按钮随歌声呼吸**：`animation-duration` 与 BGM 节拍对齐（例如 72bpm → 0.833s）。
- **连线崩断**：见 4.2。`decision.snapAll` 只在海峡这一幕开启。
- **船员铭牌**：`crew` 指令在顶部状态眉中显示 3 块铭牌；`lose` 触发碎裂（`clip-path` 多边形分块 + 下坠）。
- **九日漂流 HUD 碎裂**（`HudShatter.ts`）：按 `targets` 顺序，每个 HUD 元素依次执行：出现裂纹 → `clip-path` 分成 3~4 块 → 各块旋转下坠淡出 → 从 DOM 中隐藏（加入 `hudHidden`），每个间隔 `staggerMs`（约 700ms），每次配一声 `shard` 合成音。最后只剩一行炭墨旁白。

#### 第五关 · 合鸣：第一关回调、四声合一、全 UI 卸载

- **身份篡改**：`identity: 无名乞丐`。顶部状态眉的角色名直接替换，不加过渡，制造冷感。
- **第一关回调**：木凳一幕直接复用 `frame: ember-pulse` 和 `variant: temptation` + `growWithTimer`（不设倒计时，按钮在 6 秒内缓慢膨胀）。**零新代码**，正好体现文档所说的“一模一样”。
- **合鸣**：左侧线索碑区换成「记忆碑」，内容根据业力由 `requires` 生成；连线目标为右侧心声图腾。每完成一段：`totemMorph`（1.6s）→ 心声色变量切换到蜕变色 → `bowArc` 加一档（弓弦 SVG 的 `d` 在 4 个预设弧度之间插值）。
- **满月时刻**：4 条细光从 4 个图腾位置出发，用 `stroke-dashoffset` 汇聚到弓中央，选项坞清空，只留 **[松手]**。
- **全 UI 卸载**（`UnloadController`）：

```ts
async function unloadUI(ms = 2500) {
  document.documentElement.dataset.unloading = 'true';   // CSS: [data-unloading] .hud,.theatre-chrome,.stage { opacity:0; transition: opacity 2.5s }
  bus.emit('amb', { id: 'ithaca_dawn_wind', gain: 1, fadeMs: ms });
  bus.emit('bgm', { id: null, fadeMs: ms });
  await wait(ms);
  useEphemeral.setState({ uiUnloaded: true });           // 真正卸载组件：只保留居中的旁白层
}
```

卸载后 `GameShell` 只渲染 `<FinaleText>`：羊皮纸留白上逐行浮现旁白（思源宋体居中），最后出现一枚橄榄叶 SVG 和结局题字。整个演出中没有任何按钮，最后才淡入一个很小的「重新开始」。

### 4.4 可变形 SVG 图腾

**形态定义**（`totems/paths.ts`）：每个图腾准备 `raw` 和 `integrated` 两条路径，并重采样为**相同数量的点**（例如 64 个点的闭合折线），插值时只需逐点 lerp：

| 心声 | raw（原始形态） | integrated（蜕变后） | 色值 |
| --- | --- | --- | --- |
| 战神 | 倒刺长矛 + 羽冠（向外的锐角三角） | 圆形青铜盾 | `#C4492D → #B58938` |
| 凡躯 | 倾倒的双耳酒爵（下坠的波浪曲线） | 扶正的清水陶碗 | `#D4913B → #EAE3D2` |
| 谋士 | 闭合的克里特迷宫（嵌套直角回纹） | 八芒海星罗盘 | `#2F6D6F → #224870` |
| 归人 | 极细的一枝橄榄叶 | 不变形，只增加线条的清晰度与不透明度 | `#2B2927` / `#566651` |

```ts
// totems/morph.ts
export function morph(el: SVGPathElement, from: Pt[], to: Pt[], ms = 1600) {
  const t0 = performance.now();
  const ease = (t: number) => 1 - Math.pow(1 - t, 3);
  return new Promise<void>(done => {
    const step = (now: number) => {
      const k = ease(Math.min(1, (now - t0) / ms));
      el.setAttribute('d', toPath(from.map((p, i) => lerpPt(p, to[i], k))));
      k < 1 ? requestAnimationFrame(step) : done();
    };
    requestAnimationFrame(step);
  });
}
```

迷宫变罗盘这类拓扑差异大的情况，等点插值会产生扭曲的中间态。解决办法是**“插值 + 交叉淡化”**：前 60% 时间插值外轮廓，后 40% 淡入罗盘的内部细节（另一个 `<g>`）。颜色通过 CSS 变量 `--voice-color` 的 `transition: 1.6s` 完成。

**图腾与音量联动**：`<Totem volume={n}>` 下方 5 格细短线显示音量；音量 5 时战神图腾轻微震颤、凡躯图腾外圈有暖晕；音量 1 时整体 `opacity .5`；`dormant` 时显示灰色细线轮廓；音量 0 时只剩虚线轮廓。

### 4.5 轻量音效策略

| 总线 | 内容 | 实现 |
| --- | --- | --- |
| BGM | 每关 1 条循环（第一关战鼓渐强、第二关里拉琴、第三关低频嗡鸣、第四关塞壬人声、第五关极简弦乐） | Howler，`fadeMs` 交叉淡化 |
| 环境 | 海浪、划桨、壁炉、冥界风、伊塔卡晨风 | Howler 循环；第二关 `wavesGain` 直接驱动音量 |
| SFX（合成） | 心跳、弦断 `string_snap`、陶片轻叩 `pottery_tap`、碎裂 `shard`、倒计时滴答 | `synth.ts`：振荡器 + 噪声 + 包络，每个约 10 行代码，零资源体积 |
| SFX（采样） | 瓷器碎裂、重甲坠地、麻绳摩擦、海鸥鸣叫、竖琴断弦 | Howler sprite（打包成一个音频文件 + 时间段表） |

规则：

- 剧本只通过 `{op:'sfx', id}` 引用 ID，ID 与资源的对应关系集中在 `cues.ts`。音效没做好时，引擎打印警告并跳过，不影响游戏进行。
- **闪避**：心声音量为 5 的台词出现时，BGM 降低 4dB，持续 1.2s 后恢复。
- **自动播放限制**：标题页的「开始」按钮负责解锁 `AudioContext`。
- 音频资源目标：总计 **< 8MB**（OGG + MP3 双格式，96kbps）。
- 素材来源：Freesound（CC0）、Pixabay Music；在 `docs/CREDITS.md` 记录每个素材的许可证。

---

## 5. 分阶段开发路线图（MVP 优先）

总周期按单人业余开发约 **5~7 周** 估算；每个阶段结束时都必须产出**可在浏览器直接点着玩的版本**，绝不把联调拖到最后。

```mermaid
flowchart LR
  P1["Phase 1（第 1 周）\n引擎内核 + 第一关原型"] --> P2["Phase 2（第 2 周）\n第二关温水机制 · 双核 Demo"]
  P2 --> P3["Phase 3（第 3~5 周）\n3~5 关剧本 + 业力 + 五结局闭环"]
  P3 --> P4["Phase 4（第 6~7 周）\n陶绘美术 + 音频/字体 + itch.io 发布"]
```

### Phase 1：核心引擎 + 第一关《独眼巨人》可玩原型（约 1 周）

**核心目标**：先验证“心声劫持 + 照见连线 + 倒计时冲动按钮”到底好不好玩，美术全程用深靛蓝/羊皮纸纯色块 + 极简线框占位。

| 交付模块 | 具体内容 |
| --- | --- |
| 工程与校验 | Vite + React + TS + Vitest 脚手架；`scripts/validate-content.ts` 校验脚本。 |
| 核心引擎 | `schema.ts`、`markup.ts`、`conditions.ts`、`effects.ts`、`insight.ts`、`runner.ts`、`eventBus.ts` 及对应单元测试。 |
| 状态与存档 | `store.ts`（Zustand + persist）、`checkpoints.ts`、右上角开发期 `DebugPanel`（`?debug=1` 唤出，支持跳幕、改音量/定力/业力）。 |
| UI 与交互 | 书页双栏布局（8% 状态眉 / 55% 舞台 / 45% 剧场）、`volume.css` 字形映射、`LinkLayer` 点击/拖拽贝塞尔连线、`ChoiceDock` 劫持态（上锁/划掉/强压）、`FrameFX` 红框心跳、`CountdownBar` 15 秒倒计时与按钮膨胀、虚假成就 toast。 |
| 图腾与基础音效 | 4 个心声的 `raw` 形态 SVG；`synth.ts` 合成心跳、陶片轻叩、倒计时滴答。 |
| 第一关剧本 | `ch1-cyclops/act1.json`（洞穴献酒教学）+ `act2.json`（离岸最后十秒）+ `shared/clues.json`。 |

**验收标准（DoD）**：
1. `npm run validate` 与 `vitest run` 全绿。
2. 浏览器中可完整走通三条路径：① 两次照见解锁「沉默离岸」；② 消耗 2 点定力硬扛；③ 手痒或超时触发「喊出真名」。
3. 刷新页面后自动恢复到最近的 `decision`，发给 2~3 位朋友盲测“会不会忍不住点大红按钮”。

---

### Phase 2：第二关《喀耳刻之岛》温水篡改验证，形成双核 Demo（约 1 周）

**核心目标**：在不改底层架构的前提下，跑通“跨关业力继承 + 温水循环 + 静默篡改 UI + 中途坏结局回溯”，形成约 10 分钟、极适合对外展示的**“烈火 × 温水”双核 Demo**。

| 交付模块 | 具体内容 |
| --- | --- |
| 引擎扩展 | 实现 `loop` 循环节拍（读取 `stay-stages.json`）；完善 `ending` + `rewind()` 回溯流程与 `MetaState` 结局图鉴记录。 |
| 温水演出组件 | `ObjectiveLine` 无提示交叉淡变 + 模糊褪灰；舞台 `warmth / blur` 连续 CSS 滤镜管线；`[立刻起锚]` 随天数缩放/虚化/悬停迟滞；《快乐的猪》定力融化与徽章熄灭演出。 |
| 业力与日志 | 顶部状态眉可展开的 `KarmaLog`（展示已写入的业力标签）；第二关开局分支读取第一关 `trojan_glory` / `silent_departure`。 |
| 第二关剧本 | `ch2-circe/act1.json`（金杯与黑根白花草“以痛换醒”）、`act2.json`（再留一天温水循环）、`act3.json`（割舍温柔乡 3 选 2 破妄 + 码头告别）、`stay-stages.json`。 |

**验收标准（DoD）**：
1. 分别以「喊出真名」和「沉默离岸」结束第一关，验证第二关开局定力与文案差异准确生效。
2. 连点「再留一天」至第 365 天后再点一次，稳定触发《快乐的猪》→ 点击「回到踏上仙岛的第一个清晨」后 `stayDays` 归零、目标文字复原，且结局图鉴已记录该结局。
3. 确认第三幕误连「生满藤壶的铁锚」给出轻提示且不扣定力。

---

### Phase 3：3~5 关剧本录入、跨关业力串联与多结局闭环（约 2~3 周）

**核心目标**：完成全部 5 关（30~40 分钟，1.5 万~2 万字）内容录入，补齐后三关专属演出，并打通 3 个正式结局 + 2 个中途坏结局的完整判定闭环。

| 关卡 / 模块 | 具体内容 |
| --- | --- |
| 第三关《冥界之行》 | 白底陶主题（`underworld.css` + 脱离滤镜的祭血红层）；`coldBleed` 寒意定力缓扣 + 结霜；常驻 `[挥剑驱散]` 及持有 `left_in_pride` 时的光标轻吸附；`ShadeFigure` 三次拥抱越点越碎 + 碎灰粒子 + 松手破局；读取第二关 `stayDays ≥ 15` 解锁「手腕蜂蜜酒味」线索；盲眼先知定调。 |
| 第四关《塞壬与海峡》 | `Danmaku` 珍珠白定制幻听弹幕（按前三关业力动态过滤）；`frame: rope` 麻绳锁边；**`snapAll` + `snapLine.ts` 连线半空崩断**；3 枚具名船员铭牌与牺牲碎裂；中途结局《全能的傲慢》+ 回溯；九日漂流 `HudShatter.ts` 逐个碎裂清空 HUD。 |
| 第五关《伊塔卡的乞丐》 | 左上角身份切为 `[无名乞丐]`；老狗阿尔戈斯与飞来木凳（直接复用第一关红框与膨胀按钮）；**合鸣模式**（按业力动态生成 3 枚记忆碑，连线至心声图腾）；`totems/morph.ts` 4 图腾形态与色值蜕变 + 铁弓三段拉满 + 四色光流合鸣；`UnloadController` 2.5s 全 UI 卸载演出；不动之床收尾。 |
| 结局与质检 | 实装 `endings.ts` 全部判定逻辑与 3 个正式结局演出（《归人》《铁血空王座》《无名过客》）；补齐 `scripts/wordcount.ts` 扫描超过 55 字的气泡；在 Vitest 中编写 5 个结局的自动路径回归测试。 |

**验收标准（DoD）**：
1. 整套剧本通过 `validate-content.ts`（无悬空 `goto`、无未定义线索/关键词/业力 ID）与 `wordcount.ts` 复核。
2. 5 个结局均可从头无 Debug 干预稳定达成，所有跨关回调（如 `stayDays`、塞壬弹幕、记忆碑文本）与设计文档一致。

---

### Phase 4：视听打磨、静态背景图替换与 Web / itch.io 打包发布（约 1~2 周）

**核心目标**：替换占位资源、收口视听质感与性能体积，打包发布到 Web / itch.io。

| 交付模块 | 具体内容 |
| --- | --- |
| 陶绘美术替换 | 定稿并导入 5 张古希腊红绘/白底陶风静态场景图（WebP，单张 ≤ 250KB）、母亲亡魂 SVG 线描、极简黑线铁弓 SVG、古希腊几何回纹（Meander）分割线装饰。 |
| 音频与混音 | 接入 `AudioManager.ts`（Howler 三总线 + 闪避 + 标题页解锁）；配齐 5 关循环 BGM、海浪/壁炉/晨风环境音与采样 SFX sprite，总音频体积控制在 8MB 以内；整理 `docs/CREDITS.md`。 |
| 字体子集与性能 | 运行 `scripts/subset-fonts.py` 产出思源宋体 / 思源黑体子集 woff2 + Cinzel；校验首屏传输体积 < 3MB、无字体加载闪烁。 |
| 打磨与无障碍 | 标题页（继续游戏 / 新旅程 / 结局图鉴 / 设置）；设置面板（BGM/环境/SFX 音量、文字速度、减少动效）；键盘全流程可达（含照见连线）；窄屏（< 900px）纵向兜底排版。 |
| 打包与发布 | `vite.config.ts` 确认 `base: './'`；`npm run build` 生成静态目录并打 ZIP；本地预览校验离线可玩后，上传 itch.io（HTML5 嵌入式，建议视口 1280×720，开启全屏按钮）。 |

---

## 6. 本地 Skill 协同使用指南（Antigravity 工作流）

当前工作区 [.agents/skills/](file:///Volumes/磁盘1/github-project/the-odyssey/.agents/skills) 已精简为 **10 个**与《奥德赛》高度契合的游戏开发 Skill。它们不是代码库，而是**给 Agent 执行的工程规范与检查清单**——开发各阶段调用对应 Skill，能直接规避叙事游戏在存档、对话树、文字跳行、混音与 itch.io 打包上的常见坑。

### 6.1 在 Antigravity 中如何调用

| 调用方式 | 做法 | 适用场景 |
| --- | --- | --- |
| **自动触发** | 直接下达具体任务（如“实现 LocalStorage 存档迁移”“配置音频闪避”），Agent 会自动匹配并先读对应 `SKILL.md` 再写代码。 | 日常迭代开发 |
| **显式点名（推荐）** | 在提示词里直接写出 Skill 名称，例如：“用 `save-systems` 审查 `store.ts`”“按 `itch-publish` 检查构建产物”。 | 关键架构设计、阶段验收与代码审查 |
| **跨技能组合** | 一次指定 2~3 个 Skill 联合验收（例如 `game-ui-ux` + `visual-novel` + 全局 `a11y-debugging`）。 | 里程碑收口（新开会话后全局前端 Skill 会同步生效） |

### 6.2 10 个 Skill 在各阶段的映射与用法

| Skill | 介入阶段 | 在《奥德赛》里的落地用途（对齐原 Skill 核心规范） | 可直接复制的调用提示词 |
| --- | :-: | --- | --- |
| **`prototype-fast`** | Phase 1 | 开工前先立 `BRIEF.md` 锚定唯一验证问题（“第一关离岸十秒玩家会不会手痒点大红按钮？”）；只把核心动词（照见 + 倒计时冲动）做实，其余用占位块；试玩后明确做出 **Keep / Kill / Retune** 决策。 | “按 `prototype-fast` 先写一份 Phase 1 的 `BRIEF.md`，然后只用占位视觉把第一关核心博弈跑通。” |
| **`dialogue-systems`** | Phase 1~3 | 约束 `src/engine/` 保持**纯数据对话图 + 状态机 Runner**，不把剧本逻辑写进组件；完善 `scripts/validate-content.ts` 查出悬空 `goto`、不可达选项与死胡同。 | “对照 `dialogue-systems` 检查 `schema.ts` 和 `runner.ts`，补齐防死胡同校验。” |
| **`save-systems`** | Phase 1~2 | 保证 `PersistedState` 仅存纯可序列化数据；落地 `version` + `migrate` 读档迁移与 300ms 节流自动存档；在 Vitest 中补齐 **Round-trip 往返 + 损坏存档降级恢复测试**。 | “按 `save-systems` 给 `store.ts` 加上版本迁移，并在 Vitest 里补存档往返与损坏恢复单测。” |
| **`game-ui-ux`** | Phase 1、4 | 校验 8% / 55% / 45% 双栏容器锚点与安全区（`safe-area`）；保证 HUD 完全由 Zustand/EventBus **事件驱动而非轮询**；选项/弹窗弹出时自动接管键盘焦点（Focus on open）。 | “用 `game-ui-ux` 审计 `GameShell` 和 `ChoiceDock`，核查安全区、焦点管理与窄屏兜底。” |
| **`visual-novel`** | Phase 1、3 | 实现**不跳行的逐字显现**（预先占位排布，防止换行时整段高度抖动）；规范对话历史滚轴（Backlog）、已读快进逻辑，以及 5 个结局的可达性路径验证。 | “参考 `visual-novel` 的防跳行模式实现 `LineView` 逐字显现，并检查 5 个结局路径是否都可达。” |
| **`game-feel`** | Phase 1、3~4 | 用**衰减创伤值（Decaying Trauma）**统一驱动屏幕震动（第一关巨石砸海、第三关拥抱扑空、第四关连线崩断）；用防重叠顿帧（Hit-stop）和过冲缓动打磨照见成功、按钮膨胀与 HUD 碎裂手感。 | “按 `game-feel` 封装一个基于 trauma 的震屏与顿帧工具，接到第一关巨石、第三关拥抱和第四关断线上。” |
| **`audio-design`** | Phase 1、4 | 搭建 BGM / AMB / SFX 三总线与**对数分贝音量滑块映射**；实现侧链闪避（高音量心声出现时 BGM 自动下压 4dB）；给陶片轻叩/碎裂加音高随机微调防机械重复；将第四关主按钮呼吸与塞壬歌声节拍对齐。 | “按 `audio-design` 规范编写 `AudioManager.ts`，实现三总线 dB 音量映射、心声闪避和 SFX 变体。” |
| **`create-game-assets`** | Phase 4 | 在替换 5 张陶绘静态背景图前制定风格圣经与 AI 生图交接规范；对生成图做位图质检（去伪透明、尺寸与 WebP 压缩质量门禁）；生成规范的 `docs/CREDITS.md` 版权与 AI 披露记录。 | “用 `create-game-assets` 制定 5 张红绘/白底陶场景图的生图规范与验收清单，并建立 `docs/CREDITS.md`。” |
| **`game-docs`** | Phase 2~4 | 将本方案与 Google Doc 收敛成 `docs/` 下的精简活文档（单页 GDD + 特性状态索引），每次大改后同步核查文档与代码的真实实现是否漂移。 | “用 `game-docs` 在 `docs/` 下建立功能状态索引，并核对当前实现与设计文档的一致性。” |
| **`itch-publish`** | Phase 4 | 核查 `vite.config.ts` 的 `base: './'` 与 `index.html` 根目录位置，避免上传后白屏、403 或变成下载文件；生成 `butler push dist <user>/the-odyssey:html5 --userversion 1.0.0` 发布命令。 | “按 `itch-publish` 检查我的 `dist/` 产物是否符合 itch.io HTML5 嵌入要求，并给出 `butler push` 发布命令。” |

### 6.3 推荐的阶段“组合拳”工作流

```mermaid
flowchart LR
  S1["Phase 1 启动\nprototype-fast + dialogue-systems + save-systems"] --> S2["Phase 1~3 体验打磨\nvisual-novel + game-ui-ux + game-feel"]
  S2 --> S3["Phase 4 视听与发布\ncreate-game-assets + audio-design + itch-publish"]
  S3 -. "贯穿维护" .-> S4["game-docs（代码与文档同步）"]
```

- **每次新开会话做界面/视觉走查时**（精简技能后全局技能已恢复）：可额外叠加全局的 `design-taste-frontend`（校验红绘陶艺杂志排版质感）与 `chrome-devtools` / `a11y-debugging`（本地跑起 `npm run dev` 后真机截图、检查控制台报错与键盘可访问性）。

---

## 7. 下一步执行指令（Phase 1 初始化文件清单）

你确认方案后，我将直接在当前工作区 `/Volumes/磁盘1/github-project/the-odyssey` 初始化项目，并按以下清单编写**第一批可运行的核心文件**，直接把 Phase 1 的最小骨架立起来：

### 第一批：工程脚手架与构建配置
1. `package.json`（React 18、TypeScript、Vite 6、Zustand、Zod、Vitest、tsx 脚本命令：`dev` / `build` / `test` / `validate`）
2. `vite.config.ts`、`tsconfig.json`、`vitest.config.ts`、`index.html`

### 第二批：美学令牌与字形样式系统
3. `src/styles/tokens.css`（6 个核心色值 + 终章蜕变色 + 冥界白底陶色 + 字体变量）
4. `src/styles/typography.css`、`src/styles/volume.css`（音量 0~5 字形映射 + 陶土红虚线照见词）
5. `src/styles/animations.css`（`ember-pulse` 红框心跳、`tremble` 震颤、`warm-halo` 暖晕、`shiver` 微抖）
6. `src/styles/themes/parchment.css`、`src/styles/themes/aegean.css`

### 第三批：核心数据引擎与状态机（纯 TS + 单测）
7. `src/engine/schema.ts`（Zod 完整剧本 Schema + TS 类型导出）
8. `src/engine/markup.ts`（`[[关键词|id]]` 文本解析器）
9. `src/engine/conditions.ts`、`src/engine/effects.ts`、`src/engine/insight.ts`、`src/engine/runner.ts`、`src/engine/eventBus.ts`
10. `src/state/types.ts`、`src/state/checkpoints.ts`、`src/state/store.ts`（Zustand + localStorage 持久化）
11. `src/engine/__tests__/runner.test.ts`（覆盖条件、照见解锁、强压扣定力、回溯的单元测试）

### 第四批：第一关剧本数据与校验工具
12. `src/content/shared/clues.json`（第一关所需线索碑定义）
13. `src/content/ch1-cyclops/act1.json`、`src/content/ch1-cyclops/act2.json`、`src/content/registry.ts`
14. `scripts/validate-content.ts`（校验 JSON 结构与引用完整性）

### 第五批：Phase 1 最小可玩 UI 与合成音效
15. `src/totems/paths.ts`、`src/totems/Totem.tsx`（4 个极简几何 SVG 图腾 + 5 格音量短线）
16. `src/ui/layout/GameShell.tsx`、`Header.tsx`、`LeftStage.tsx`、`RightTheatre.tsx`
17. `src/ui/insight/bezier.ts`、`useLinking.ts`、`LinkLayer.tsx`（点击/拖拽贝塞尔红线连线）
18. `src/ui/overlays/FrameFX.tsx`、`CountdownBar.tsx`、`Toast.tsx`
19. `src/audio/synth.ts`（Web Audio 合成心跳、陶片轻叩、倒计时滴答）
20. `src/App.tsx`、`src/main.tsx`

> [!TIP]
> **落地策略**：先用一次提交完成第一批～第四批并跑通 `npm run validate` 和 `vitest run`，紧接着搭建第五批 UI，让你在浏览器里直接玩到第一关《独眼巨人》完整两幕。
