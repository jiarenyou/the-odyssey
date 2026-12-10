# 《奥德赛：无名之舟》技术架构方案（v3.0）

> **文档定位**：工程实现与模块边界基准（与 [GDD v3.0](../design/odyssey-gdd-v3.md) 严格 1:1 对齐）｜**日期**：2026-12-10
> **目标形态**：单人 + AI 辅助开发 · 纯 Web 前端（TypeScript + Vite + React + DOM/CSS + `inkjs`）· 12~13 周交付 itch.io HTML5 1.0 正式版（首屏 < 3MB，总音频 < 6MB）。
> **取代对象**：[dev-plan-v1.md](../plans/dev-plan-v1.md)（v1 的自研 JSON 解释器、16 业力标签、实时秒表与 `loop` 节拍已全部废止）。

---

## 1. 架构总览与核心设计原则

### 1.1 四条工程铁律
1. **双层解耦：`inkjs` 管叙事流，纯 TS 内核管议席机制**
   - 不自造脚本语言（遵循 `dialogue-systems` 规范）：所有旁白、对话分支、已读计数、文本插值与裁决（Verdict）流转全部交给 `.ink` 脚本与 `inkjs` 运行时。
   - 不强塞 UI 逻辑进 Ink：证物↔断言匹配（`照`）、错连 2 次免罚保护、三态心声结算、5 桨倒逼、5 步休整保人、长按隐忍、拉弓合鸣等**结构化交互与状态校验**全部落在纯 TypeScript 内核 `src/kernel/`（不依赖 React/DOM，可在 Vitest 毫秒级单测）。
2. **呈现与逻辑分离，视觉滤镜不污染全局堆叠**
   - 底层状态（8 跨章旗标 + 4 心声三态 + 5 陶片 + 5 记忆碑）与视觉表现（`presentation`）分离；第 4 章尾声「九日漂流」的 HUD 碎裂**只隐藏 UI，不清空底层数据**。
   - 第 3 章白底陶的去饱和滤镜**仅作用于左侧场景画布 `.stageCanvas`**，绝不对根节点 `.shell` 加 CSS `filter`（防止 `position: fixed` 叠加层失效，并保留祭血红与橄榄绿微光）。
3. **单一事实源与自动化门禁**
   - 全作关键常量（5 陶片、2 专注灯火、5 桨、8 旗标枚举、45 字气泡上限、东方禁词表）集中在 `src/config/`；每次提交前通过 `inklecate` 编译 + 内容校验 + `inkjs` 全路径 BFS 可达性检查 + 存档往返单测。
4. **10 个本地 Skill 嵌入架构与里程碑**
   - 仓库 `.agents/skills/` 中的 10 个游戏开发 Skill 直接绑定到对应子系统与 M0~M4 验收门禁（详见 §8），避免重复踩坑。

### 1.2 系统分层与单向数据流

```mermaid
flowchart TB
  subgraph Content["内容与静态配置层（纯数据）"]
    INK["src/story/**/*.ink<br/>(inklecate → odyssey.ink.json)"]
    CFG["src/content/*.json<br/>(issues / evidence / steles / audio-cues)"]
  end

  subgraph Core["核心运行时层（纯 TS · 零 React/DOM 依赖）"]
    NARR["src/narrative/InkBridge.ts<br/>(inkjs 封装 · Tag 解析 · EXTERNAL 绑定)"]
    KERN["src/kernel/<br/>(Council / Examine / Voice / Harmony / Endings)"]
    STATE["src/state/<br/>(Zustand Store · Versioned Persistence · Checkpoints)"]
    BUS["src/kernel/eventBus.ts<br/>(单向事件总线：sfx / feel / stage)"]
  end

  subgraph Present["表现与交互层（React 18 + CSS Modules + Web Audio）"]
    UI["src/ui/<br/>(BookShell / ScreenStack / Stage / Theatre / Modals)"]
    FEEL["src/feel/<br/>(Trauma Shake / Hit-Stop / WAAPI Snap & Shatter)"]
    AUDIO["src/audio/<br/>(单 AudioContext 4 总线混音 · Ducking · SFX 变体)"]
    TOTEM["src/totems/<br/>(4 组双层 SVG 描边重绘蜕变)"]
  end

  INK --> NARR
  CFG --> KERN
  NARR <-->|"变量同步 + EXTERNAL 钩子"| KERN
  KERN --> STATE
  KERN --> BUS
  STATE -->|"Zustand Selector（事件驱动，零轮询）"| UI
  BUS --> FEEL
  BUS --> AUDIO
  BUS --> TOTEM
  UI -->|"玩家意图：continue / hear / examine / verdict / stageAction"| KERN
```

---

## 2. 技术栈选型与项目目录结构

### 2.1 技术栈决策表

| 层次 | 选型 | 理由与约束 |
| --- | --- | --- |
| **构建与打包** | **Vite 6** | 极速 HMR；`base: './'` 产出纯相对路径静态目录，直接适配 itch.io HTML5 子路径托管（`itch-publish`）。 |
| **语言与视图** | **TypeScript (strict) + React 18** | 纯 DOM/CSS 渲染（绝不引入 Phaser/Pixi/Three）；React 18 负责三栏书页布局、Screen Stack 模态栈与无障碍焦点管理，AI 协同稳定性最高。 |
| **叙事脚本** | **`inkjs` 2.4.x + `inklecate` (Ink 1.2.1)** | GDD v3 决策 D-007；原生支持 weave/gather、条件分支、已读计数、`#tags` 与 `story.state.ToJson()` 精确行级存档。 |
| **状态管理** | **Zustand 5** | ~1KB，支持 React 外 `getState()` 读取（供音频/动效/InkBridge 使用）；细粒度 Selector 天然满足事件驱动 HUD（`game-ui-ux`）。 |
| **数据校验** | **Zod 3** | 一份 Schema 同时导出 TS 类型与运行时校验，在 `lint:content` 阶段拦截拼写错误、缺配证物与非法旗标。 |
| **样式与动效** | **原生 CSS Variables + CSS Modules + WAAPI** | 不引入 Tailwind 或 GSAP；三态字形、滤镜渐变与红框心跳由 CSS 变量与 `data-*` 属性驱动；断线与 HUD 碎裂用原生 `Element.animate()` 实现可 `await` 演出。 |
| **音频引擎** | **原生 Web Audio API（零第三方依赖）** | 抛弃 v1 的 Howler + Web Audio 双轨隐患；单 `AudioContext` 统一管理 4 条总线、对数 dB 滑块、侧链闪避与 SFX 音高微调（`audio-design`），总包体 < 6MB。 |
| **测试与脚本** | **Vitest + `tsx`** | 运行纯 TS 内核单测、存档损坏恢复测试、以及 `inkjs` 全路径 BFS 可达性脚本。 |
| **字体打包** | **Noto Serif SC / Noto Sans SC + Cinzel** | M0~M3 用系统回退/在线字体占位；M4 用 `pyftsubset` 扫描全部 `.ink` 与 `.json` 用字生成 woff2 子集（首屏 < 3MB）。 |

### 2.2 仓库目录规划

```text
the-odyssey/
├─ index.html
├─ package.json  vite.config.ts  tsconfig.json  vitest.config.ts
├─ docs/
│  ├─ README.md
│  ├─ design/                   # odyssey-gdd-v3.md (SSOT) 及历史快照
│  ├─ architecture/             # tech-architecture-v3.md（本文档）
│  ├─ plans/                    # 历史方案归档
│  ├─ reviews/                  # 评审记录
│  └─ CREDITS.md                # M4 补齐：美术/音频/字体来源、许可证与 AI 披露
├─ prototypes/                  # ★ M0 隔离白盒原型（prototype-fast，主代码绝不 import）
│  └─ m0-council/
│     ├─ BRIEF.md               # 单一验证问题、Keep/Kill 标准与盲测结论
│     └─ index.html             # 极简白盒（序章 + 第 1 章 1.1 & 1.2）
├─ public/
│  ├─ fonts/                    # M4 子集化后的 woff2 字体
│  ├─ images/bg/                # 仅 5 张红绘/白底陶静态背景 WebP（单张 ≤ 250KB）
│  └─ audio/
│     ├─ amb/                   # 5 段低码率循环环境音（OGG + MP3）
│     └─ sfx/                   # 6 个标志性短音效（陶片轻叩/收音/闷响/碎裂/断弦/弓鸣）
├─ scripts/
│  ├─ compile-ink.ts            # 编译 src/story/main.ink → src/story/compiled/odyssey.ink.json
│  ├─ lint-content.ts           # Zod 校验 + 引用完整性 + ≤45 字气泡检查 + 东方禁词扫描
│  ├─ verify-story.ts           # 无头 inkjs BFS 遍历：零死胡同 + 4 终局 & 3 岔路全可达
│  ├─ subset-fonts.py           # M4 扫描全部剧本用字并生成 woff2 子集
│  └─ release-itch.sh           # butler --dry-run / validate / push 发布脚本
└─ src/
   ├─ main.tsx  App.tsx
   ├─ config/
   │  ├─ constants.ts           # 单一常量源：MAX_SHARDS=5, FOCUS_PER_ISSUE=2, OARS_TOTAL=5...
   │  └─ banned-words.ts        # GDD v3 §5.4 东方禁用词表（CI 与 lint 共用）
   ├─ story/                    # ★ Ink 剧本源码（只管叙事流、台词与分支）
   │  ├─ main.ink               # 入口：全局 VAR 声明（8 槽位）、EXTERNAL 声明、INCLUDE 各章
   │  ├─ prologue.ink           # 序章：木马之夜与甲板
   │  ├─ ch1_cyclops.ink        # 第 1 章：1.1 洞穴献酒 / 1.2 离岸五桨
   │  ├─ ch2_circe.ink          # 第 2 章：2.1 金杯 / 2.2 五步休整 / 2.3 码头告别
   │  ├─ ch3_underworld.ink     # 第 3 章：3.1 血坑问灵 / 3.2 母亲 / 3.3 盲眼先知
   │  ├─ ch4_sirens.ink         # 第 4 章：4.1 立誓 / 4.2 塞壬 / 4.3 海峡 / 4.4 漂流
   │  ├─ ch5_ithaca.ink         # 第 5 章：5.1 老狗 / 5.2 木凳 / 5.3 拉弓 / 5.4 不动之床
   │  ├─ endings.ink            # 4 个并列终局（各 550~600 字）+ 3 个岔路收束
   │  └─ compiled/odyssey.ink.json  # 编译产物（构建期生成）
   ├─ content/                  # ★ 静态配置表（由 Zod 强校验）
   │  ├─ issues/                # ch1.json ~ ch5.json（每个议题的证物、断言、照见真值与反呛）
   │  ├─ evidence.json          # 证物卡定义（纯标题 + 1 句描述 + 4 种通用几何角标枚举）
   │  ├─ steles.json            # 全部可能刻下的记忆碑元数据与终章对称接纳映射
   │  ├─ rest-stages.json       # 第 2 章 5 步温水阶段表（第 1/5/15/60/365 天参数）
   │  └─ audio-cues.json        # 音频总线路由、音量基准与随机音高区间配置
   ├─ narrative/                # Ink 运行时桥接层
   │  ├─ InkBridge.ts           # Story 初始化、Continue 循环、EXTERNAL 绑定、变量双向同步
   │  ├─ tagParser.ts           # 解析 #spk: #id: #assert: #stage: #sfx: #bg: #ending:
   │  └─ __tests__/
   ├─ kernel/                   # ★ 核心规则引擎（纯 TS，不依赖 React）
   │  ├─ types.ts               # 核心领域类型（VoiceState / Flags8 / Stele / IssueResult）
   │  ├─ schema.ts              # Zod 校验 Schema
   │  ├─ voiceRules.ts          # 三态升降（沉寂/清明/躁动）、章间收敛、封口拦截
   │  ├─ examineRules.ts        # 照见判定（驳/认/空/断）+ 前 2 次错连免罚反呛计数
   │  ├─ councilController.ts   # 统一动作入口：advance / hear / examine / verdict / stageAction
   │  ├─ harmonyRules.ts        # 5.3 自选记忆碑拉弓合鸣与三态结算
   │  ├─ endingResolver.ts      # 确定性 4 终局判定纯函数（严格按 GDD v3 §4.1 优先级）
   │  ├─ eventBus.ts            # 类型化事件总线
   │  └─ __tests__/
   ├─ state/
   │  ├─ store.ts               # Zustand Store（RunState + MetaState + EphemeralState）
   │  ├─ persistence.ts         # 版本化存档、双键 .bak 容灾写入、逐级 migrate
   │  ├─ checkpoints.ts         # 岔路回溯点快照（含完整 Ink state.ToJson()）
   │  └─ __tests__/             # 往返 + 截断损坏回退 + 版本迁移单测
   ├─ feel/                     # 触感与演出层（game-feel）
   │  ├─ traumaShake.ts         # 衰减创伤震屏（trauma² + 多频正弦，零布局污染）
   │  ├─ hitStop.ts             # 防重叠顿帧控制器（real-time token）
   │  ├─ snapLine.ts            # 4.3 贝塞尔红线半空崩断 WAAPI 演出
   │  └─ hudShatter.ts          # 4.4 九日漂流 HUD 逐件碎裂（只隐 UI 不清数据）
   ├─ audio/                    # 单 AudioContext 混音层（audio-design）
   │  ├─ AudioEngine.ts         # Master/MusicDuck/Ambience/SFX/UI 总线 + 平方 dB 映射 + 闪避
   │  └─ sfxSynth.ts            # 轻量合成兜底（M0~M2 占位音效，接入同一 SFX 总线）
   ├─ totems/
   │  ├─ svgData.ts             # 4 组原始/蜕变单线 SVG 路径
   │  └─ TotemIcon.tsx          # 三态视觉 + 终章双层 stroke-dashoffset 描边重绘蜕变
   └─ ui/
      ├─ screens/               # ScreenStack.tsx（Title / Game / Pause / Settings / Backlog / Detour）
      ├─ layout/                # BookShell.tsx / TopHeader.tsx / LeftStage.tsx / RightTheatre.tsx
      ├─ stage/                 # StageCanvas.tsx / EvidenceTray.tsx / MotherSilhouette.tsx / BowStage.tsx / RestDeck.tsx
      ├─ theatre/               # CouncilRing.tsx / DialogueScroll.tsx / TypewriterLine.tsx / VerdictDock.tsx / LongPressButton.tsx
      ├─ link/                  # LinkOverlay.tsx / useExamineLink.ts / bezier.ts
      └─ debug/                 # DebugDrawer.tsx（?debug=1：查看 8 旗标、三态、跳章）
```

---

## 3. 核心架构设计：`inkjs` 与议席内核的双层契约

### 3.1 职责划分（严守边界，避免两头写逻辑）

| 职责 | 归属 | 说明 |
| --- | :-: | --- |
| 旁白、角色对话、已读记忆、文本变体插值 | **Ink** | 利用 Ink 原生 `{shoutedName: ...}`、`{stayedLong: ...}` 与 weave 流 |
| 全局 8 槽位跨章旗标声明与条件分流 | **Ink + Kernel 同步** | Ink 中以 `VAR` 声明，Kernel 为权威写入口并实时同步回 `story.variablesState` |
| 专注灯火（`◆◆`）、陶片（0~5）、三态声音升降 | **Kernel** | 纯 TS 规则引擎计算，保证可测性与零脚本拼写错误 |
| 「听（Hear）」心底话与升温 | **Kernel → Ink** | 玩家点图腾 → Kernel 检查 `◆≥1` 与限听 1 次 → 调 Ink Stitch 取心底话并升温 |
| 「照（Examine）」证物×断言真值校验与 2 次免罚保护 | **Kernel + JSON** | `issues/*.json` 声明真值与反呛句；成功后 Kernel 写 `Fact` 并同步给 Ink 解锁选项 |
| 「裁（Verdict）」选项展示与分流 | **Ink Choice + Kernel 装饰** | Ink 输出裁决选项及 `#voice: #cost: #req:` 标签；Kernel 叠加三态代价/封口/锁定状态 |
| 5 章标志性舞台交互（5 桨 / 5 步休整 / 拥抱 / 封口 / 拉弓） | **Kernel + 舞台组件** | Ink 通过 `#stage:<mode>` 将控制权移交舞台组件，完成后调用指定 Stitch/Choice 回归 Ink |

### 3.2 Ink Tag 协议规范（`src/narrative/tagParser.ts`）

每行 Ink 台词或选项使用统一的结构化 `#key:value` 标签，解析器做严格白名单校验：

```text
#id:ch1_2_war_01          // 稳定行 ID（用于 visual-novel 的跨存档已读记录 seenLineIds 与本地化）
#spk:war                  // 发言者：narrator | odysseus | war | flesh | strategist | homecomer | <npcId>
#assert:a_ch1_2_war       // 将该行正文标记为可「照」的下划线断言（零真假泄露）
#stage:enter_issue:ch1_2  // 激活议题模式（点亮 ◆◆、加载证物托盘与议题专属机制）
#stage:oar_tick           // 1.2 专属：消耗 1 桨，驱动按钮膨胀与鼓点渐强
#stage:rest_loop          // 2.2 专属：切入 5 步温水休整舞台
#stage:mother_embrace     // 3.2 专属：切入母亲剪影三次拥抱 + 听完舞台
#stage:ulysses_seal       // 4.1 专属：弹出立誓封口四选一舞台
#stage:hud_shatter        // 4.4 专属：触发九日漂流 HUD 逐件碎裂演出
#stage:long_press_stool   // 5.2 专属：切入木凳回调 + 长按隐忍交互
#stage:bow_harmony        // 5.3 专属：切入自选记忆碑拉弓合鸣舞台
#stage:unload_ui          // 5.4 专属：2.5s 全界面淡出卸载（仅《归人》终局）
#bg:ch1_cliff             // 切换左侧静态陶绘背景
#theme:underworld         // 切换视觉主题变量（parchment | aegean | underworld）
#sfx:pottery_tap          // 触发音频总线短音效
#amb:ch1_storm_sea        // 切换循环环境音景
#feel:shake:medium        // 触发 game-feel 分级反馈（small | medium | large）
#checkpoint:ch2_act2_day1 // 写入可回溯岔路快照（存完整 Ink ToJson + Kernel 状态）
#detour:happy_pig         // 触发中途岔路结局卡（提供回溯按钮）
#ending:homecomer         // 触发正式终局（供 verify-story.ts BFS 断言可达性）
```

> **来自 `dialogue-systems` Skill 的防坑铁律**：
> 1. **永不在可重复进入的节点上扣减资源**：所有陶片/旗标变更必须写在一次性裁决分支或由 Kernel 幂等控制。
> 2. **区分 `*` 与 `+`**：Ink 中一次性推进用 `*`，需要循环停留的节点（如有）必须用粘性 `+`；本架构把 Probe 循环交给 Kernel，Ink 裁决区只用 `*`，从根源杜绝选项池被点空导致死锁。
> 3. **选择后必调 `Continue()`**：每次 `story.ChooseChoiceIndex(idx)` 后立即驱动下一轮 `Continue()` 步进。

### 3.3 实战契约示例：第一章 1.2《离岸五桨》

**1）静态议题配置（`src/content/issues/ch1.json` 片段，由 Zod 校验）：**

```json
{
  "id": "ch1_2_five_oars",
  "chapter": 1,
  "title": "离岸五桨",
  "focusLamps": 2,
  "mutator": { "kind": "oar_countdown", "totalOars": 5, "expireVerdict": "verdict_shout" },
  "evidenceIds": ["ev_blistered_oar", "ev_flat_shield", "ev_wave_pillar", "ev_empty_wineskin"],
  "assertions": [
    {
      "id": "a_ch1_2_war",
      "voice": "war",
      "truth": "lie",
      "matchEvidence": "ev_blistered_oar",
      "outcome": "refute",
      "successInkStitch": "ch1_2_react.refute_war",
      "rebuttals": {
        "ev_flat_shield": "盾牌扁了，可破城者的脊梁没弯！",
        "default": "拿这个堵不住弟兄们的嘴！"
      }
    },
    {
      "id": "a_ch1_2_strat",
      "voice": "strategist",
      "truth": "lie",
      "matchEvidence": "ev_flat_shield",
      "outcome": "refute",
      "successInkStitch": "ch1_2_react.refute_strat",
      "rebuttals": {
        "default": "那改变不了贵族只认威名的事实。"
      }
    },
    {
      "id": "a_ch1_2_flesh",
      "voice": "flesh",
      "truth": "truth",
      "matchEvidence": "ev_wave_pillar",
      "outcome": "confirm",
      "unlockFact": "fact_wave_cover",
      "successInkStitch": "ch1_2_react.confirm_flesh",
      "rebuttals": {
        "default": "别看了，水花已经溅到船尾了！"
      }
    }
  ],
  "hearStitches": {
    "war": "ch1_2_hear.war",
    "flesh": "ch1_2_hear.flesh",
    "strategist": "ch1_2_hear.strategist",
    "homecomer": "ch1_2_hear.homecomer"
  }
}
```

**2）Ink 剧本片段（`src/story/ch1_cyclops.ink`）：**

```ink
=== ch1_2_five_oars ===
#bg:ch1_cliff #theme:aegean #amb:ch1_waves #checkpoint:ch1_2_start
木桨切开黑水，悬崖在船尾缩成一道黑影。 #id:c12_01 #spk:narrator
磨盘大的礁石砸在船尾十步之外，咸涩浪头劈头浇下。 #id:c12_02 #spk:narrator #sfx:boulder_splash #feel:shake:medium
“滚吧！钻在羊肚皮底下逃命的——无名鼠辈！” #id:c12_03 #spk:polyphemus #stage:enter_issue:ch1_2_five_oars
~ set_voice("war", "agitated")
“咽下这口气，弟兄们这辈子都瞧不起你。” #id:c12_04 #spk:war #assert:a_ch1_2_war
“威望也是武器，丢了名声回乡镇不住贵族。” #id:c12_05 #spk:strategist #assert:a_ch1_2_strat
“别再斗气了，下一块石头就要砸碎船尾！” #id:c12_06 #spk:flesh #assert:a_ch1_2_flesh
“再划五桨，风就会把他的声音吹散。” #id:c12_07 #spk:homecomer

+ [站上船头，怒吼真名与头衔] #verdict:verdict_shout #voice:war #style:temptation
    ~ shoutedName = true
    ~ engrave_stele("stele_true_name", 1, "war", "impulse")
    -> ch1_2_after_shout

+ [闭嘴，低头把桨插进海水] #verdict:verdict_silent #voice:homecomer #opposes:war
    ~ shoutedName = false
    ~ engrave_stele("stele_outis", 1, "homecomer", "restraint")
    -> ch1_2_after_silent

+ {fact_wave_cover} [喊起船工号子，让吼声盖过咒骂] #verdict:verdict_chant #voice:flesh #requires:fact_wave_cover
    ~ shoutedName = false
    ~ set_voice("flesh", "agitated")
    ~ change_shards(1)
    ~ engrave_stele("stele_chant", 1, "flesh", "restraint")
    -> ch1_2_after_chant
```

> **关键优雅之处**：`VerdictDock` 渲染 Ink 输出的 3 个 Choice 时，由 Kernel 动态计算每个 Choice 的代价——若 Choice 带 `#opposes:war` 且当前 `voices.war === 'agitated'`，按钮直接明示「付 1 枚陶片」；一旦玩家用 `〔磨出血泡的船桨〕` 驳倒了战神（`war` 降为 `clear`），该按钮自动变为免费，无需在 Ink 里写任何嵌套 `if/else`！

---

## 4. 状态模型、核心规则与版本化存档架构

### 4.1 严格收敛的领域类型（`src/kernel/types.ts`）

严格遵循 GDD v3 §2.3：**四道心声仅 3 档定性态，跨章状态严格锁定 8 槽位（7 布尔 + 1 枚举）+ 5 枚记忆碑**，彻底消除测试组合爆炸。

```ts
export type VoiceId = 'war' | 'flesh' | 'strategist' | 'homecomer';
export type VoiceToneState = 'dormant' | 'clear' | 'agitated'; // 沉寂 | 清明 | 躁动
export type SteleTone = 'restraint' | 'impulse' | 'trauma';    // 克制 | 冲动 | 创伤
export type EndingId = 'iron_throne' | 'golden_cup' | 'nameless_wanderer' | 'homecomer';
export type DetourId = 'turned_to_pig' | 'happy_pig' | 'bone_reef' | 'omnipotent_hubris';

/** 全作唯一 8 槽位跨章状态（与 Ink 全局 VAR 同名双向同步） */
export interface CrossChapterFlags {
  shoutedName: boolean;        // 1. 1.2 喊真名
  stayedLong: boolean;         // 2. 2.2 留宿 ≥2 阶段（影响第 3 章埃尔佩诺尔）
  bitterClarity: boolean;      // 3. 2.1 嚼碎苦草（第 3 章首次寒意免扣陶片）
  gotSuitorsIntel: boolean;    // 4. 2.3 认下谋士真话（5.1 提前揭示死角）
  letMotherGo: boolean;        // 5. 3.2 听完或目送母亲
  sealedVoice: VoiceId | null; // 6. 4.1 立誓封口（4 选 1 枚举）
  toldCrewTruth: boolean;      // 7. 4.3 海峡坦白
  greetedArgos: boolean;       // 8. 5.1 公开唤老狗（5.2 长按 2.5s → 4s）
}

export interface MemoryStele {
  id: string;                  // 如 stele_outis / stele_true_name
  chapter: 1 | 2 | 3 | 4 | 5;
  title: string;               // 含“·余温”动态后缀
  voice: VoiceId;
  tone: SteleTone;
}

/** 当前活跃议题的局部状态（离开议题自动清空） */
export interface ActiveIssueState {
  issueId: string;
  focusLamps: number;          // 初始 2（◆◆）
  heardVoices: VoiceId[];      // 每声每议题限听 1 次
  resolvedAssertions: string[];
  wrongLinkCount: number;      // 前 2 次免罚，第 3 次起碎 1 陶片
  facts: string[];             // 本议题通过「认」解锁的 Fact
  oarRemaining: number | null; // 1.2 专属：5 → 0
  coldExemptionUsed: boolean;  // 3 章 bitterClarity 首扣豁免标记
}

/** 呈现状态（必须持久化！防止读档后丢失背景、主题、目标栏与碎裂态） */
export interface PresentationState {
  chapter: 0 | 1 | 2 | 3 | 4 | 5;
  theme: 'parchment' | 'aegean' | 'underworld';
  bgId: string;
  objectiveText: string;
  objectiveDecay: number;      // 0~1（第 2 章静默篡改模糊度）
  identityLabel: string;       // 默认“奥德修斯”，第 5 章切为“[无名乞丐]”
  framePreset: 'none' | 'ember-pulse' | 'rope';
  stageFilter: { warmth: number; blur: number }; // 仅作用于 .stageCanvas！
  crewAlive: ('philon' | 'castor' | 'elpenor')[];
  hudHidden: ('shards' | 'crew' | 'steles' | 'voices')[]; // 4.4 九日漂流只隐 UI
  ambId: string | null;
}
```

### 4.2 核心纯函数规则

1. **照见规则（`src/kernel/examineRules.ts`）**：
   - `truth === 'unsolvable'`（4.3 海峡）→ 消耗 `◆1`，陶片 `-1`，返回 `{ kind: 'snap' }`；
   - `evidenceId === assertion.matchEvidence`：
     - 需 `focusLamps >= 1`（否则提示灯火已尽，请直接裁决）；
     - `outcome === 'refute'` → 消耗 `◆1`，目标声音降温一档（`agitated → clear`），标记已破妄；
     - `outcome === 'confirm'` → 消耗 `◆1`，写入 `facts` 并同步 `fact_* = true` 到 Ink（声音态不变）；
   - 否则（错连 `rebuttal`）：
     - `wrongLinkCount += 1`；**不消耗 `◆`**；
     - 若 `wrongLinkCount <= 2`：不扣陶片，返回对应声音的 ≤18 字反呛短句；
     - 若 `wrongLinkCount >= 3`：碎 1 枚陶片并触发反呛。
2. **三态声音与章间收敛（`src/kernel/voiceRules.ts`）**：
   - `stepVoice(state, +1)`: `dormant → clear → agitated`；`stepVoice(state, -1)`: `agitated → clear → dormant`。
   - **封口拦截**：第 4 章内若 `voice === flags.sealedVoice`，禁止任何升温与断言展示；离章时若 `sealedVoice === 'homecomer'`，强制落为 `dormant`。
   - **章间收敛**：跨章切换时保留核心倾向，避免单向雪球失控（由 Ink 章首节点调用 `converge_voices_for_chapter(n)` 统一执行）。
3. **四大终局确定性判定（`src/kernel/endingResolver.ts`）**：
   严格按 GDD v3 §4.1 优先级自上而下命中，保证无死角、无并列歧义：

```ts
export interface HarmonySummary {
  exposedAtStool: boolean;         // 5.2 点了红钮掀桌
  transformedCount: number;        // 5.3 完成蜕变的声音数（0~3）
  overloadedDominant: VoiceId | null; // 5.3 躁动+冲动碑导致失衡主导的声音
}

export function resolveEnding(
  voices: Record<VoiceId, VoiceToneState>,
  harmony: HarmonySummary
): EndingId {
  // 1. 《铁王座》：5.2 掀桌，或 5.3 战神/谋士失衡主导
  if (
    harmony.exposedAtStool ||
    harmony.overloadedDominant === 'war' ||
    harmony.overloadedDominant === 'strategist'
  ) {
    return 'iron_throne';
  }
  // 2. 《金杯王》：5.3 凡躯失衡主导且未完成至少 2 声蜕变
  if (harmony.overloadedDominant === 'flesh' && harmony.transformedCount < 2) {
    return 'golden_cup';
  }
  // 3. 《无名过客》：终章 ≥2 声处于沉寂，或归人沉寂导致整合失败
  const dormantCount = Object.values(voices).filter((v) => v === 'dormant').length;
  if (dormantCount >= 2 || voices.homecomer === 'dormant') {
    return 'nameless_wanderer';
  }
  // 4. 《归人》：5.2 隐忍，至少 2 声蜕变，归人未沉寂且无失衡主导
  if (harmony.transformedCount >= 2 && harmony.overloadedDominant === null) {
    return 'homecomer';
  }
  // 兜底：未达 2 声蜕变且未达沉寂阈值，归入偏执收束或无名过客
  return voices.war === 'agitated' || voices.strategist === 'agitated'
    ? 'iron_throne'
    : 'nameless_wanderer';
}
```

### 4.3 三层状态与容灾存档（严格落实 `save-systems` + `visual-novel` 规范）

| 存储键 | 对应类型 | 内容 | 写入时机 |
| --- | --- | --- | --- |
| `odyssey.run.v1` + `odyssey.run.v1.bak` | `PersistedRunState` | `version: 1`、`inkStateJson`（`story.state.ToJson()` 精确行位！）、`voices`、`shards`、`flags`、`steles`、`activeIssue`、`presentation`、`backlog`（最近 200 行）、`checkpoints` | **安全边界自动存档**（议题开始、裁决提交、章末）+ 300ms 节流；先备份旧值至 `.bak`，再写主键 |
| `odyssey.meta.v1` | `MetaProfileState` | `version: 1`、`seenLineIds`（**跨周目共享，支撑“仅跳过已读”**）、`unlockedEndings`、`unlockedDetours`、`settings`（3 音量滑块、文字速度、Calm Mode、字号缩放） | 见到新 `#id:` 行（防抖 1s）、解锁结局、改设置 |
| 内存态（不落盘） | `EphemeralUIState` | `screenStack`、`linking`（正在连线的证物与光标坐标）、`activeToast`、`isTypewriting`、`pendingModal` | 运行时瞬态，刷新重建 |

**版本化读档与损坏恢复流程（`src/state/persistence.ts`）：**
1. 依次尝试解析 `odyssey.run.v1` → 若 JSON 截断或 Zod 校验失败，自动回退读取 `odyssey.run.v1.bak` 并向玩家弹出轻提示「已从备份恢复进度」；
2. 检查整数 `version`：**若 `data.version > CURRENT_SAVE_VERSION`，拒绝加载并明确告知玩家（绝不半残加载）**；
3. 若 `data.version < CURRENT_SAVE_VERSION`，按纯函数表 `MIGRATIONS[v]` 逐级 `v → v+1` 迁移并永久保留旧迁移函数；
4. 恢复时先 `story.state.LoadJson(data.inkStateJson)`，再按 `data.presentation` 瞬间还原背景、主题、目标栏与环境音，确保**“保存于任意裁决处、重启浏览器后一字不差复原”**。

---

## 5. 五章标志性舞台机制实现方案

遵循“核心机制统一，舞台演出模块化”原则，5 个高光全部实现为 `src/ui/stage/` 下的独立受控子视图，由 `#stage:<cmd>` 指令切换，零跨章条件耦合。

| 章节 | 机制名称 | 技术实现要点 |
| --- | --- | --- |
| **序章** | 木马冷开场 | `#stage:prologue_gold_btn` 隐藏顶部与左侧面板，议席环仅点亮 `war` 图腾，中央单按钮触发火光过渡切入甲板介绍三名船员。 |
| **第 1 章 1.2** | **离岸五桨（无墙钟）** | 彻底废除 `setInterval`/`endsAt` 计时器。`activeIssue.oarRemaining` 从 `5` 递减（每次成功「照」或推进挑衅扣 1 桨），映射 CSS 变量 `--oar-pressure: (5 - oarRemaining) / 5` 驱动大红按钮 `scale`、陶土红框脉冲频率与战鼓增益；`oarRemaining === 0` 且 `war === 'agitated'` 时自动触发冲动接管。 |
| **第 2 章 2.2** | **5 步休整保人 + 静默篡改** | `RestDeck.tsx` 消费 `rest-stages.json`（第 1/5/15/60/365 天）。① **强制保护**：Stage 0/1 点 `[立刻起锚]` 时调用 Ink 船员否决短句，不放行；② **休整保人**：点击 `[再留一天]` 回 2 陶片、点亮 `◆◆`、置 `flesh = agitated`，进入下一天前把未在本天「听」过的 `{war, strategist, homecomer}` 降温 1 档；③ **静默篡改**：`ObjectiveLine` 用 1.8s 交叉淡变替换目标文案并加大 `blur`（**绝不弹 Toast**）；第 365 天再点留宿触发 `#detour:happy_pig` 并提供回溯至 `ch2_act2_day1`。 |
| **第 3 章 3.1~3.2** | **白底陶 + 寒意 + 三次拥抱/听完** | ① **滤镜隔离**：`themes/underworld.css` 覆写全局色变量（冷骨白 `#E6E4DF` / 冥河黑 `#12151A`），**仅对 `.stageCanvas` 加 `filter: saturate(0.18)`**，保证祭血红 `#7A1E1E`、归人橄榄绿与连线红光鲜明且不破坏 `fixed` 定位；② **事件型寒意**：在 `councilController.ts` 的 `confirm` / `hear` 钩子中检查 `chapter === 3`，扣 1 陶片（`bitterClarity && !coldExemptionUsed` 免首扣）；③ **母亲舞台 `MotherSilhouette.tsx`**：`embraceCount` 驱动 SVG 剪影 `opacity (0.85→0.55→0.25)` + 预制裂纹 `<path>`，陶片最低锁底 `1`；侧边提供母亲「听」节点（`◆1`），`hearCount === 2` 立即提前淡入 `[垂下双手目送她]` 且不再扣陶片；第 4 次点击抓取触发 SVG `feTurbulence` 位移碎裂 + 40 枚纯 CSS 灰烬粒子。 |
| **第 4 章 4.1~4.4** | **立誓封口 + 断线 + HUD 碎裂** | ① **立誓 4 选 1**：写入 `flags.sealedVoice`，Kernel 的 `isVoiceSealed()` 在 4.2/4.3 全局生效；② **塞壬动态唱词**：4.2 开头由 Ink 调 `get_stele_id(1..3)` 按前 3 枚记忆碑精准输出三段珍珠白飘字；③ **断线 `snapLine.ts`**：4.3 任意证物连向不可驳断言时，克隆 SVG `<path>` 用 `stroke-dasharray` 截成两段，WAAPI 施加重力加速旋转下坠（520ms）+ Trauma 震屏 `0.35` + 麻绳断响 + 居中冷字 `此处无解。你不是神。`；④ **九日漂流 `hudShatter.ts`**：按 `650ms` 错峰对 `shards / crew / steles / voices` 执行 `clip-path` 分块碎裂并依次加入 `presentation.hudHidden`，**底层数据毫发无损**。 |
| **第 5 章 5.2~5.4** | **长按隐忍 + 自选碑拉弓 + 全 UI 卸载** | ① **长按隐忍 `LongPressButton.tsx`**：复用第 1 章红框心跳与大红按钮；隐忍按钮用 `rAF` 驱动环形 SVG 进度条，时长 `flags.greetedArgos ? 4000 : 2500` ms（支持按住 `Space`；Calm Mode 退化为单击）；中途松手触发过冲回弹；② **拉弓合鸣 `BowStage.tsx`**：左侧列 4 枚已刻记忆碑，右侧列 `war / flesh / strategist` 实时三态图腾；玩家点击图腾交付自选记忆碑 → `harmonyRules.ts` 按三态结算蜕变/失衡/沉寂颤抖，双层 SVG `stroke-dashoffset` 描边重绘（1.6s）+ 铁弓四段弯弧插值；③ **全 UI 卸载**：仅 `homecomer` 终局触发 `data-unloading="true"`，2.5s 淡出顶栏、议席环、中央空椅与所有边框，渐入清晨海风，屏幕只留羊皮纸居中终幕文字与一枝极细橄榄叶 SVG。 |

---

## 6. 表现层、阅读体验、触感与音频子系统

### 6.1 UI 布局、屏幕栈与无障碍（落实 `game-ui-ux`）
- **锚点与容器布局**：`BookShell.tsx` 采用 CSS Grid，顶部状态眉 `clamp(48px, 8vh, 68px)`，下方左右双栏 `55fr 45fr`，并全局包裹 `padding: env(safe-area-inset-top) ...` 安全区留白；窄屏 `< 1024px` 降级纵向堆叠。
- **屏幕栈（`ScreenStack.tsx`）**：禁止用 `isPaused && isSettingsOpen && isBacklogOpen` 布尔拼装，改用显式栈 `('game' | 'pause' | 'settings' | 'backlog' | 'steles' | 'detour')[]`。只有栈顶屏幕接收键鼠输入；压栈时自动聚焦首个交互控件并开启焦点陷阱（Focus Trap），出栈时恢复底层屏幕之前的焦点元素。
- **事件驱动 HUD**：`TopHeader`、`CouncilRing`、`VerdictDock` 各自通过细粒度 Zustand Selector 订阅状态切片（绝不 `requestAnimationFrame` 轮询），初始化时读取一次当前值。
- **可读性与三重编码**：桌面 1080p 正文基准 `18px`（支持设置面板缩放至 `150%~200%`），窄栏 `max-width: 26em`（每行 22~26 汉字）；正文对比度 ≥ 4.5:1；四道心声严格采用 **图腾形状 + 议席方位 + 字体风格（谋士用思源黑体，其余用思源宋体）** 三重编码，绝不单靠色值区分。

### 6.2 叙事阅读器系统（落实 `visual-novel`）
- **防跳行逐字显现（`TypewriterLine.tsx`）**：**禁止字符串切片逐字拼接**（会导致汉字在行尾跳行抖动）。实现方式：渲染完整文本两次或使用 `span` 分段——未显现部分保持占位但设为 `visibility: hidden`（或 `color: transparent`），一次性锁定换行布局，再按字符索引逐步显现；首次点击/按空格立刻补全整句，二次点击进入下一句；设置面板支持「立即显示（默认偏快）」到「舒缓」滑块。
- **仅跳过已读（Skip-Read-Only）**：只有当前行的 `#id:` 存在于跨存档 `MetaProfileState.seenLineIds` 中时，按住 `Ctrl` 或开启快进才允许跳过，遇到首个未读行或裁决选项自动刹停。
- **对话回看（Backlog）**：保留最近 200 条记录，随时按 `B` 或顶栏按钮压入 `backlog` 屏幕查看。

### 6.3 解耦的触感反馈层（落实 `game-feel`）
- **分层分级表**：`eventBus` 发射 `feel` 事件，触感层**绝不修改任何业务状态**，按三档比例响应：
  - `small`（悬停证物、点听、陶片轻叩）：无震屏，仅微弹缓动（`cubic-bezier(0.34, 1.56, 0.64, 1)`）+ 轻音效；
  - `medium`（巨石砸海、拥抱扑空、红线崩断）：`trauma += 0.38` + 短顿帧 `50ms`；
  - `large`（喊真名遭海神雷暴、母亲碎灰、木凳砸肩）：`trauma += 0.75` + 顿帧 `110ms`。
- **衰减创伤震屏（`src/feel/traumaShake.ts`）**：`shake = trauma * trauma * settings.shakeStrength`，使用互质频率正弦叠加（`sin(t*1.7)`、`sin(t*2.3)`、`sin(t*1.1)`）写入视觉包装层 `.stageShakeWrap` 的 `transform`（永不碰真实布局盒，零碰撞偏移），按真实时间 `realDt` 衰减并在 `trauma === 0` 时严格归零复位。
- **防重叠顿帧（`src/feel/hitStop.ts`）**：递增 `_hitStopId` 令牌，短时间内连续触发时仅最新一次恢复，使用 `performance.now()` 真实时钟，严禁阻塞玩家输入缓冲。
- **闪光安全与 Calm Mode**：严格遵守 WCAG 2.3.1（每秒大面积明暗闪烁 ≤ 3 次）；开启 **Calm Mode** 时自动置 `shakeStrength = 0`、关闭战神文字震颤与红框闪烁、并将 5.2 长按退化为单击。

### 6.4 单 AudioContext 混音架构（落实 `audio-design`）
彻底放弃 Howler.js 双轨，用 ~150 行原生 Web Audio API 实现 `src/audio/AudioEngine.ts`：

```mermaid
flowchart LR
  M["Music / 章节主旋律"] --> MD["MusicDuck GainNode<br/>(躁动台词触发 -4dB，400ms 缓释)"]
  MD --> MG["Music Slider Gain"]
  A["Ambience (5 段循环)"] --> AG["Ambience Slider Gain"]
  S["SFX (采样池 + 合成器)"] --> SG["SFX Slider Gain"]
  U["UI 提示音"] --> UG["UI Slider Gain"]
  MG --> LIM["Master Limiter<br/>(DynamicsCompressorNode · -1 dBTP)"]
  AG --> LIM
  SG --> LIM
  UG --> LIM
  LIM --> OUT["AudioContext.destination"]
```

- **对数感知滑块**：`setBusVolume(bus, slider01)` 采用平方曲线 `gain = slider <= 0 ? 0 : slider * slider`，确保滑块全程响度变化均匀且 0 位真静音。
- **无损侧链闪避**：`MusicDuck` 独立于 `Music Slider`，躁动台词出现时用 `exponentialRampToValueAtTime` 下压 `-4dB`、持续 1.2s 后用 `400ms` 释放，**绝不覆盖玩家自己的音量滑块**。
- **防“机关枪”SFX 变体**：陶片轻叩、碎裂等高频音效在播放时自动叠加 `±1 semitone`（`playbackRate` `0.94~1.06`）与 `±2dB` 增益微调，且采样池禁止连续两次命中同一变体。
- **响度验收**：M4 阶段用 `ffmpeg -af ebur128=peak=true` 测量 2 分钟实机录屏音频，校准集成响度至 `-24 LUFS (±2)`、真峰值 `≤ -1 dBTP`。

### 6.5 图腾蜕变与极简美术管线（落实 `create-game-assets`）
- **4 组图腾双层描边重绘（`src/totems/TotemIcon.tsx`）**：替代高成本易失真的 64 点路径插值——每个图腾内置 `<g class="raw">` 与 `<g class="integrated">` 两层单线 SVG 路径，蜕变时用 1.6s `stroke-dashoffset` 擦除旧线、重绘新线并同步过渡 `--voice-color`（如 `#C4492D → #B58938`），兼顾古希腊线描质感与极低开发成本。
- **证物零定制图标**：遵循 GDD v3 §5.1，证物全部采用精装书排版文字卡 + 4 种通用几何角标（`weapon / relic / omen / oath`），避免 30 枚定制画稿拖垮单人排期。
- **5 张背景图资产门禁**：建立 `assets-src/asset-manifest.json`，先审核通过 1 张基准图（Seed）后再批量生成其余 4 张；输出 WebP（宽高为 4 的倍数，单张 ≤ 250KB），使用 `create-game-assets` 自带的 `asset_report.py` 校验尺寸/无伪透明，用 `build_preview_sheet.py` 输出拼图总览检查色调统一性，并在 `docs/CREDITS.md` 记录全部素材来源、许可证与 AI 生成披露字段。

---

## 7. 质量门禁、自动化测试与 CI 脚本

每次合入主分支或进入新里程碑前，执行 `npm run check:all`，串行通过以下 4 道硬门禁：

| 命令 | 脚本 | 校验内容与退出条件 | 对齐 Skill |
| --- | --- | --- | --- |
| `npm run compile:ink` | `scripts/compile-ink.ts` | 调用 `inklecate -o src/story/compiled/odyssey.ink.json src/story/main.ink`（若无本地二进制则回退 `inkjs/compiler`），任何语法错误、未声明 `VAR` 或悬空 divert **exit 1**。 | `dialogue-systems` |
| `npm run lint:content` | `scripts/lint-content.ts` | ① Zod 校验全部 `src/content/**/*.json`；② 校验 Ink 中所有 `#assert:`、`#stage:enter_issue:`、`#sfx:`、`#bg:` 均在静态表中存在；③ 校验所有台词单气泡 **≤ 45 字**；④ 扫描全部 `.ink` 与 `.json` 文案，命中 `src/config/banned-words.ts`（`佛/禅/我执/业力/修行/觉悟/调伏/转识成智/天道/因果`）直接 **exit 1**。 | `dialogue-systems`、`game-docs` |
| `npm run verify:story` | `scripts/verify-story.ts` | 无头 `inkjs` **广度优先遍历（BFS）**：每个选择点保存 `story.state.ToJson()`，枚举分支并去重状态，断言：① 无任何死胡同（无选项且未到 `-> END`）；② 全部 **4 个正式终局**（`#ending:iron_throne / golden_cup / nameless_wanderer / homecomer`）与 **3 个岔路**均可达。 | `visual-novel`、`dialogue-systems` |
| `npm run test` | `vitest run` | ① `examineRules.test.ts`（驳/认/断 + 前 2 次错连免罚反呛、第 3 次碎陶片）；② `voiceRules.test.ts`（三态升降 + 4.1 封口拦截 + 章间收敛）；③ `endingResolver.test.ts`（4 终局优先级边界全覆盖）；④ `persistence.test.ts`（**Round-trip 往返 + 截断损坏主键回退 `.bak` + 拒绝更高版本存档 + 逐级迁移夹具**）；⑤ `hitStop` & `traumaShake` 连续触发 30ms 重叠复位测试。 | `save-systems`、`game-feel` |

### 关键测试样例契约（存档容灾测试）
参照 `save-systems` Pattern 5，在 `src/state/__tests__/persistence.test.ts` 固化以下 4 个必过断言：
1. 连续写入两份有效存档 `S1`（`shards=4`）→ `S2`（`shards=3`），确认 `odyssey.run.v1.bak` 保留了 `S1`；
2. 人工把 `odyssey.run.v1` 截断为非法 JSON `{"version":1,"inkSta`，调用 `loadRunState()` 必须自动回退并完整恢复 `S1`（`shards=4`）且返回 `recoveredFromBackup: true`；
3. 喂入 `version: 999` 的未来存档，必须返回 `{ ok: false, reason: 'NEWER_VERSION' }` 而不半残覆写当前状态；
4. `fixtures/save-v1.json` 永久保留在测试夹具中，后续每次升版都跑完整迁移链回归。

---

## 8. 本地 10 个 Skill 的架构嵌入与协同工作流

仓库 [.agents/skills/](file:///Volumes/磁盘1/github-project/the-odyssey/.agents/skills) 中保留的 **10 个本地 Skill** 与本架构各模块 1:1 绑定。开发时按对应里程碑显式调用，避免“先写乱再重构”：

| # | Skill | 负责子系统 | 介入里程碑 | 落在本架构中的核心约束与可直接使用的验收指令 |
| :-: | --- | --- | :-: | --- |
| 1 | **`prototype-fast`** | `prototypes/m0-council/` | **M0** | **先立 `BRIEF.md` 再写代码**；白盒目录完全独立于 `src/`（主代码绝不 import）；只把「照见 + 5 桨压迫」做实，附顶部调参 HUD；5 人盲测后必须写下 `keep / kill / retune` 结论，再进入 M1 正式重写。 |
| 2 | **`dialogue-systems`** | `src/story/`、`src/narrative/` | **M0~M3** | 落实 `inkjs` 接入规范：全行打 `#id:` 稳定标签、资源扣减只在一次性裁决生效、裁决区分 `*` 与 `+`、每次选择后立即 `Continue()`、以 `inklecate` 编译退出码为 CI 门禁。 |
| 3 | **`visual-novel`** | `src/ui/theatre/`、`scripts/verify-story.ts` | **M1、M3** | 落实 Pattern 1 **防跳行逐字显现**（预排版占位不切片）、200 行 Backlog、基于跨存档 `seenLineIds` 的 **仅跳过已读**，以及 `inkjs` 全路径 BFS 4 终局可达性检查。 |
| 4 | **`save-systems`** | `src/state/persistence.ts`、`checkpoints.ts` | **M1、M2** | 只存纯可序列化数据（含 `inkStateJson` 与 `presentation`），首版即打 `version: 1`、保留永久迁移表、双键 `.bak` 容灾写入与截断损坏自动回退单测。 |
| 5 | **`game-ui-ux`** | `src/ui/layout/`、`src/ui/screens/` | **M1、M4** | 三栏书页锚点 + `safe-area`；用 **ScreenStack** 替代布尔弹窗状态；模态打开自动 Focus 与 Focus Trap；事件驱动 HUD（零轮询）；在 `1280×720` 与 `2560×1080` 做双分辨率截图防重叠走查。 |
| 6 | **`game-feel`** | `src/feel/` | **M1~M3** | 分级反馈表（`small/medium/large`）；视觉包装层上的衰减创伤震屏（`trauma²` + 互质正弦）；令牌防重叠顿帧；遵循 WCAG 2.3.1 闪烁上限并打通 **Calm Mode**。 |
| 7 | **`audio-design`** | `src/audio/AudioEngine.ts` | **M1、M4** | 单 `AudioContext` 4 总线图（`MusicDuck` 独立于玩家滑块）；平方曲线 dB 滑块；躁动台词 `-4dB` 闪避；SFX 音高/音量随机变体；M4 用 `ffmpeg ebur128` 校准 `-24 LUFS / -1 dBTP`。 |
| 8 | **`create-game-assets`** | `assets-src/`、`public/images/bg/`、`docs/CREDITS.md` | **M1、M4** | 5 张陶绘背景图建立 `asset-manifest.json`，先定 1 张 Seed 再批量生成其余 4 张；用自带 `asset_report.py` 与 `build_preview_sheet.py` 做尺寸/透明通道/色调统一门禁，并留存 AI 披露来源。 |
| 9 | **`game-docs`** | `docs/`、`src/config/constants.ts` | **M1~M4 贯穿** | 维护 GDD v3、本架构文档与真实代码数值的同步（每里程碑收口核对一次常量与特性状态，杜绝文档漂移）。 |
| 10 | **`itch-publish`** | `vite.config.ts`、`scripts/release-itch.sh` | **M4** | 确保 `base: './'` 与 `dist/index.html` 位于上传根；区分大小写路径；上线前必跑 `butler push dist <user>/the-odyssey:html5 --dry-run` 与 `butler validate dist`；完成 itch.io 页 HTML 嵌入与 AI 披露勾选。 |

### 阶段“组合拳”调用流

```mermaid
flowchart LR
  M0["M0 白盒验证（第 1 周）<br/>prototype-fast + dialogue-systems"] --> M1["M1 垂直切片 MVP（第 2~4 周）<br/>dialogue-systems + save-systems + visual-novel + game-ui-ux + game-feel"]
  M1 --> M2["M2~M3 后三章与闭环（第 5~11 周）<br/>dialogue-systems + visual-novel + game-feel + create-game-assets"]
  M2 --> M4["M4 1.0 打磨与发布（第 12~13 周）<br/>audio-design + create-game-assets + game-ui-ux + itch-publish"]
  M4 -. "每里程碑收口同步" .-> GD["game-docs（代码与文档一致性核查）"]
```

> **开发期叠加全局 Skill**：M1 与 M4 做浏览器真机视觉和无障碍走查时，可额外调用全局 `chrome-devtools`、`a11y-debugging` 与 `design-taste-frontend`，在本地 `vite preview` 下截屏核查对比度、键盘焦点环与书页留白质感。

---

## 9. 工程交付路线图与发布流水线

### 9.1 M0~M4 工程交付清单（严格对齐 GDD v3 §6.2）

| 里程碑 | 周期 | 核心工程产出 | 必过门禁 |
| --- | :-: | --- | --- |
| **M0 白盒验证** | 第 1 周 | `prototypes/m0-council/BRIEF.md` + 独立白盒网页（`inkjs` 跑通序章 + 1.1 & 1.2，含 5 桨压迫、前 2 次错连反呛、顶部调参 HUD）。 | 5 名盲测玩家跑完；验证 **1.2 首选喊真名 45%~65%**、**平均错连 0.5~2 次**；写入 `Keep/Retune` 结论后才建 `src/`。 |
| **M1 垂直切片 MVP** | 第 2~4 周 | 正式初始化 Vite + React + TS + Zustand + Zod + `inkjs` 工程；落齐 `InkBridge`、`kernel/` 核心规则、`persistence.ts`（含 `.bak` 容灾）、`BookShell`、`ScreenStack`、`TypewriterLine`、`LinkOverlay`、`AudioEngine` 骨架；完成 **序章 + 第 1~2 章**（含 2.2 五步休整保人、强制体验保护、静默篡改与《变猪》《快乐的猪》回溯）；接入 2 张背景图与 4 组原始 SVG 图腾。 | `npm run check:all` 全绿；第 1~2 章盲测达标（第 5~60 天察觉目标篡改、“像算账”< 20%）。 |
| **M2 中段开发** | 第 5~8 周 | 实现第 3 章白底陶主题（`.stageCanvas` 隔离滤镜）、事件型寒意侵蚀、`MotherSilhouette`（三次拥抱 + 听满 2 次提前松手）、条件亡魂分支（埃尔佩诺尔 / 阿伽门农）；实现第 4 章 `4.1` 立誓封口、`4.2` 塞壬记忆碑唱词、`4.3` `snapLine.ts` 断线、`4.4` `hudShatter.ts` 碎裂；补齐 2 张背景图。 | 4 种封口 + 条件亡魂 + 双岔路（《白骨礁》《全能的傲慢》）BFS 零死锁。 |
| **M3 终章与闭环** | 第 9~11 周 | 实现第 5 章 `5.1` 老狗三线、`5.2` `LongPressButton`（2.5s/4s + Space）、`5.3` `BowStage`（自选记忆碑对称接纳 + 4 图腾双层 SVG 描边重绘蜕变 + 铁弓弯弧）、`5.4` 4 个 550~600 字并列结局与《归人》2.5s 全 UI 卸载；补齐宫殿背景图。 | `verify-story.ts` 确认 4 终局 & 3 岔路全可达；禁词与 ≤45 字检查全绿。 |
| **M4 1.0 打磨发布** | 第 12~13 周 | 完善 **Calm Mode**、全键盘无障碍（含 `Tab`/方向键连线）、`subset-fonts.py` 字体子集化、5 段环境音 + 6 交互音效接入与 `-24 LUFS` 响度校准、`docs/CREDITS.md` 与 `asset_report.py` 终检、`vite build` + `butler` 上传 itch.io。 | 首屏传输 < 3MB，总音频 < 6MB；5 名新玩家全流程完成率 ≥ 70%，无阻断 Bug。 |
| **1.1 发售后更新** | +2 周（严格后置） | 章节选择、岔路图鉴、事后真相页、议会肖像 PNG 导出（Canvas 离屏合成）。 | **严格隔离在 1.0 之后，绝不提前塞入 M1~M4**。 |

### 9.2 itch.io HTML5 发布流水线（落实 `itch-publish`）

1. **`vite.config.ts` 红线配置**：
   - 必须设置 `base: './'`（itch.io CDN 从子路径托管，任何根绝对路径 `/images/...` 都会 403/404）；
   - 构建产物 `dist/` 根目录必须直接包含 `index.html`，所有文件名严格小写无空格（防大小写敏感 CDN 报错）。
2. **发布前离线校验（`scripts/release-itch.sh`）**：
   ```bash
   npm run check:all
   npm run build
   butler validate ./dist
   butler push ./dist <itch-user>/the-odyssey:html5 --userversion 1.0.0 --dry-run
   ```
   核对输出的文件数（远低于 1,000 上限）与总大小（目标 < 10MB，远低于 500MB 上限），确认无 `.map` / `.DS_Store` / `._*` 文件混入。
3. **正式推送与页面核查**：
   - `butler push ./dist <itch-user>/the-odyssey:html5 --userversion 1.0.0 --ignore '*.map' --ignore '.DS_Store' --ignore '._*'`
   - 在 itch.io *Edit game* 页确认：**Kind of project = HTML**、勾选 **This file will be played in the browser**（视口建议 `1280×720` 并开启全屏按钮）、如实填写 **AI Generation Disclosure**（依据 `asset-manifest.json` 的 `source.kind`），在无痕窗口验证从零可玩后再切换 Public。

---

## 10. 下一步立即执行建议（启动 M0 白盒验证）

按 `prototype-fast` 与 GDD v3 §6.2 的纪律，**不建议第一天就搭建完整 React 工程**，而是先用 1 周内最小成本跑通 **M0 白盒原型**：

1. 创建 `prototypes/m0-council/BRIEF.md`，锁定唯一验证问题（“议席三动词 + 5 桨压迫 + 前 2 次错连反呛”是否让 45%~65% 试玩者手痒喊真名且不觉得像算账）；
2. 初始化最小 `package.json`（先只装 `inkjs` + `vite`）与 `prototypes/m0-council/` 白盒页面，跑通 **序章《木马之夜》+ 第 1 章 1.1 & 1.2**；
3. 挂上顶部调参调试条（可调 `OARS_TOTAL`、错连免罚次数、一键重置），发给 3~5 位朋友盲测；
4. 拿到盲测结果写入 `BRIEF.md` 的 `RESULT` 行（Keep / Retune）后，正式按 §2.2 目录结构启动 **M1 垂直切片 MVP** 工程。
