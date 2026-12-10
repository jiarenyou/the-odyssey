# 《奥德赛：无名之舟》技术架构方案（v4.0 · 极乐迪斯科 CRPG 范式）

> **文档定位**：工程架构、接口契约与多 Worker 并行边界基准（与 [GDD v4.0](../design/odyssey-gdd-v4.md) 严格 1:1 对齐）｜**日期**：2026-12-10
> **取代对象**：[tech-architecture-v3.md](./tech-architecture-v3.md)（v3 纯文字书页双栏 + 证物连线 + M0 隔离白盒已整体废止）。
> **目标形态**：纯 Web 前端（TypeScript strict + Vite 6 + React 18 + Zustand 5 + `inkjs` + SVG/Canvas 剧场层 + 原生 Web Audio），以 72/28《极乐迪斯科》经典 CRPG 形态运行于桌面浏览器 / itch.io HTML5（基准 16:9，最低 1280×720）。

---

## 1. 架构总览与核心工程铁律

### 1.1 四条 v4.0 架构铁律
1. **双引擎严格解耦：`inkjs` 负责叙事流与分支，纯 TS `rpg-kernel` 负责 CRPG 数值与检定**
   - `ink` 脚本绝不手写复杂概率公式或装备加减法；所有 **2d6 精确概率、双 6/双 1 判定、被动检定（`6 + Skill + Mod ≥ DC`）、白色检定锁定/解锁重骰、体格/定神濒危窗口、XP 升级、装备修正与思维阁内在化进度**全部落在零 React 依赖的 `src/kernel/` 中，可由 Vitest 毫秒级全覆盖单测。
2. **2.5D 油画剧场采用「标准化 1920×1080 坐标系 + GPU Transform 推镜」，彻底免疫缩放错位**
   - 场景油画（`2048×1152`，精确 16:9）与 SVG 交互热点层（`viewBox="0 0 1920 1080"`）同置于 `.sceneStageInner` 容器内并绑定同一 `object-fit/aspect-ratio: 16/9` 矩阵；镜头平移与推近缩放（`translate3d + scale`）作用于共同父级容器，确保在 `1280×720`、`1920×1080`、`2560×1440` 任意分辨率下热点轮廓与画面像素 **0px 漂移**。
3. **资产与代码解耦，支持渐进加载与强质检门禁**
   - 所有油画场景、8 大技能人格肖像、NPC 肖像与器物图标通过 `src/content/assets.json` 声明逻辑 ID，真实图片落盘至 `public/images/**` 并受 `assets-src/asset-manifest.json` + `asset_report.py` 质检门禁管控；M1 首发即加载真实厚涂油画资产，绝不以灰盒文字替代主舞台。
4. **物理目录隔离，支持 4 路 Worker 零冲突并行施工**
   - 美术资产（Track A）、CRPG 内核与存档（Track B）、极乐迪斯科 UI 与剧场层（Track C）、Ink 剧本与场景热点配置（Track D）分别拥有独占目录与冻结合约类型（见 §7）。

### 1.2 系统分层与单向数据流

```mermaid
flowchart TB
  subgraph Content["数据与资产层（Track A + Track D）"]
    ART["public/images/<br/>(scenes / portraits / skills / items)"]
    INK["src/story/**/*.ink<br/>(compile → odyssey.ink.json)"]
    CFG["src/content/<br/>(scenes/*.json · skills · items · thoughts · checks)"]
  end

  subgraph Core["核心运行时层（Track B · 纯 TS · 零 React/DOM）"]
    NARR["src/narrative/InkBridge.ts<br/>(inkjs 封装 · Tag 解析 · Passive 拦截 · EXTERNAL)"]
    RPG["src/kernel/<br/>(dice2d6 · checkEngine · stats · inventory · thoughts · vitals)"]
    STATE["src/state/<br/>(Zustand 3-Layer Store · .bak 容灾存档 · Checkpoints)"]
    BUS["src/kernel/eventBus.ts<br/>(类型化事件：diceRoll / cameraFocus / sfx / hurt / thoughtUnlock)"]
  end

  subgraph Present["72/28 极乐迪斯科表现层（Track C · React 18 + SVG + Canvas）"]
    STAGE["Left 72% Stage<br/>(油画层 + Canvas 微粒层 + SVG 热点层 + CameraController)"]
    ROLL["Right 28% NarrativeTape<br/>(深色竖流卷轴 · 已读压暗 · 肖像被动卡 · 1~9 选项 + 悬停修正)"]
    HUD["Bottom-Left ProtagonistHUD & Drawers<br/>(主角肖像 · 体格/定神双槽 · 抢救按钮 · 角色/器物/思维阁抽屉)"]
    DICE["DiceOverlay & Feel/Audio<br/>(2d6 双骰抛掷动效 · 碎骰演出 · Web Audio 4 总线混音)"]
  end

  ART --> STAGE
  ART --> ROLL
  ART --> HUD
  INK --> NARR
  CFG --> RPG
  CFG --> STAGE
  NARR <-->|"被动检定 / 白红骰 / 变量同步"| RPG
  RPG --> STATE
  RPG --> BUS
  STATE -->|"Zustand Selector"| STAGE
  STATE --> ROLL
  STATE --> HUD
  BUS --> DICE
  STAGE -->|"clickHotspot / switchScene"| RPG
  ROLL -->|"continue / chooseOption / rollCheck"| RPG
  HUD -->|"equip / levelUp / internalize / heal"| RPG
```

---

## 2. 技术栈与仓库目录结构（v4.0）

### 2.1 技术栈选型

| 层次 | 选型 | 选型依据 |
| --- | --- | --- |
| **构建** | **Vite 6**（`base: './'`） | 极速 HMR，直接输出 itch.io HTML5 相对路径静态包 |
| **前端框架** | **TypeScript 5 (strict) + React 18** | 零重型游戏引擎负担，高效驱动 72/28 布局、模态抽屉与无障碍焦点栈 |
| **叙事引擎** | **`inkjs` 2.4.x + `inklecate`** | 原生 weave/gather、条件分支、`#tags` 与 `story.state.ToJson()` 精确存档 |
| **剧场渲染** | **DOM `<img>` + SVG Polygon Overlay + Lightweight 2D Canvas Particles** | 高清厚涂油画无损显示 + 精确 `Tab` 多边形描边 + GPU 60fps 镜头缩放 + 低开销火光/雾气/雨丝粒子 |
| **状态与校验** | **Zustand 5 + Zod 3** | 细粒度 Selector 零轮询 + 编译期/构建期全配置 Schema 强校验 |
| **动效与音频** | **CSS Variables + WAAPI + 原生 Web Audio API** | 2d6 双骰抛掷、碎骰、濒危闪烁、4 总线对数混音与闪避，零多余重库 |
| **测试与资产 QA** | **Vitest + `tsx` + `asset_report.py` / `build_preview_sheet.py`** | 内核全单测 + 无头 Ink 可达性验证 + 资产尺寸/透明/联系表自动化质检 |

### 2.2 仓库目录结构（按 Worker 边界清晰切分）

```text
the-odyssey/
├─ index.html  package.json  vite.config.ts  tsconfig.json  vitest.config.ts
├─ docs/
│  ├─ README.md
│  ├─ CREDITS.md                       # [Track A] 资产来源、许可证与 AI 生成披露台账
│  ├─ design/odyssey-gdd-v4.md         # 正式设计圣经 v4.0
│  ├─ architecture/tech-architecture-v4.md
│  └─ plans/task-plan-v4.md
├─ assets-src/                         # [Track A] 原始生成图、风格 Seed 板与资产清单
│  ├─ art-direction-brief.md
│  ├─ asset-manifest.json
│  └─ previews/                        # build_preview_sheet.py 输出的联系表
├─ public/
│  ├─ images/                          # [Track A] 经质检规范化后的生产美术资产
│  │  ├─ scenes/                       # 2048×1152 WebP（scene_00_trojan_horse.webp ...）
│  │  ├─ skills/                       # 512×684 WebP（8 张人格抽象油画肖像）
│  │  ├─ portraits/                    # 512×684 WebP（主角与 NPC 厚涂肖像）
│  │  └─ items/                        # 256×256 PNG/WebP（透明底器物油画）
│  └─ audio/                           # 循环氛围音景 + 骰子/热点/翻页/碎裂音效
├─ scripts/                            # [Track B] 构建与门禁脚本
│  ├─ compile-ink.ts                   # 编译 src/story/main.ink → odyssey.ink.json
│  ├─ lint-content.ts                  # Zod 校验 + 热点/资产引用完整性 + 禁词扫描
│  └─ verify-story.ts                  # 无头 inkjs 可达性与死锁检查
└─ src/
   ├─ main.tsx  App.tsx
   ├─ config/                          # [Track B] 常量、DC 难度表、东方禁词表
   │  ├─ constants.ts
   │  └─ banned-words.ts
   ├─ kernel/                          # [Track B] 纯 TS CRPG 规则内核（零 React/DOM）
   │  ├─ types.ts                      # ★ 全局冻结合约类型（四个 Track 共享只读接口）
   │  ├─ schema.ts                     # Zod 校验 Schema
   │  ├─ dice2d6.ts                    # 2d6 掷骰、精确胜率、双 6/双 1、可注入 RNG
   │  ├─ checkEngine.ts                # 被动检定、白骰锁定/解锁、红骰 Fail Forward、修正聚合
   │  ├─ characterEngine.ts            # 4 属性 8 技能有效值计算、XP 升级、体格/定神与濒危抢救
   │  ├─ inventoryEngine.ts            # 4 槽位器物穿脱与消耗品管理
   │  ├─ thoughtEngine.ts              # 思维阁研究进度（按对话步数）、内在化与槽位遗忘
   │  ├─ gameController.ts             # 统一玩家动作调度入口
   │  ├─ eventBus.ts                   # 类型化单向事件总线
   │  └─ __tests__/
   ├─ narrative/                       # [Track B] inkjs 运行时桥接层
   │  ├─ tagParser.ts                  # 白名单解析 #spk #passive #check #scene #cam #item #thought ...
   │  ├─ InkBridge.ts                  # Story 步进、被动检定自动拦截、EXTERNAL 钩子
   │  └─ __tests__/
   ├─ state/                           # [Track B] 三层状态 + 版本化 .bak 容灾存档
   │  ├─ store.ts
   │  ├─ persistence.ts
   │  ├─ checkpoints.ts
   │  └─ __tests__/
   ├─ story/                           # [Track D] Ink 剧本源码
   │  ├─ main.ink                      # 全局 VAR、EXTERNAL、INCLUDE 各场景与章节
   │  ├─ m1_prologue_horse.ink         # M1：序章木马腹舱（5 热点 + 首次红骰）
   │  ├─ m1_ch1_cave.ink               # M1：第一章独眼巨人洞穴（6 热点 + 白骰无名）
   │  ├─ m1_ch1_deck.ink               # M1：第一章离岸逃亡甲板（5 热点 + 命运红骰）
   │  ├─ ch2_circe.ink ... endings.ink # M2/M3 后续增量接入
   │  └─ compiled/odyssey.ink.json
   ├─ content/                         # [Track D] 静态数据配置表（由 Zod 强校验）
   │  ├─ skills.json                   # 4 属性 × 8 技能元数据、色值与肖像路径
   │  ├─ archetypes.json               # 3 套开局倾向预设（破城英雄/诡计船长/思乡凡人）
   │  ├─ items.json                    # 器物装备属性修正与消耗品定义
   │  ├─ thoughts.json                 # 思维阁念头（研究期修正 / 内在化修正 / 步数）
   │  ├─ checks.json                   # 全部白/红主动检定定义（DC / 动态修正线索映射）
   │  └─ scenes/                       # 每场景的热点多边形坐标、默认镜头与氛围微粒类型
   │     ├─ scene_00_trojan_horse.json
   │     ├─ scene_01_cyclops_cave.json
   │     └─ scene_02_cliff_deck.json
   ├─ styles/                          # [Track C] 全局令牌、极乐深色胶卷与古希腊色系
   │  ├─ tokens.css
   │  └─ layout.css
   ├─ feel/                            # [Track C] 震屏、双骰动画驱动、濒危心跳、碎骰演出
   │  ├─ traumaShake.ts
   │  └─ diceAnimator.ts
   ├─ audio/                           # [Track C] 单 AudioContext 4 总线混音 + 骰声/环境音
   │  ├─ AudioEngine.ts
   │  └─ sfxSynth.ts
   └─ ui/                              # [Track C] 72/28 极乐迪斯科界面组件
      ├─ shell/DiscoShell.tsx          # 72% 舞台 + 28% 叙事胶卷 + 左下角 HUD + 顶部工具条
      ├─ stage/
      │  ├─ SceneStage.tsx             # 16:9 剧场容器 + GPU 镜头平移缩放（Pan & Zoom）
      │  ├─ ParticleLayer.tsx          # 轻量 Canvas 氛围微粒（火星/烟尘/浪沫/灰雾/光尘）
      │  ├─ HotspotOverlay.tsx         # 1920×1080 SVG 矢量热区、Tab 全场高亮与浮动标签
      │  └─ SceneTransition.tsx        # 油画暗场叠化与章名标题卡
      ├─ tape/
      │  ├─ NarrativeTape.tsx          # 右侧深色竖向叙事胶卷（自动滚底、已读压暗、当前高亮）
      │  ├─ DialogueEntry.tsx          # NPC / 旁白 / 8 人格肖像被动插嘴条目
      │  ├─ ChoiceList.tsx             # 1~9 快捷键选项、白/红检定徽章与悬停修正浮层
      │  └─ DiceRollBanner.tsx         # 2d6 双骰抛掷结果卡（含大成功/大失败/海峡碎骰）
      ├─ hud/
      │  ├─ ProtagonistHud.tsx         # 左下角主角肖像、体格/定神双格槽、濒危抢救按钮、XP 条
      │  ├─ BottomActionBar.tsx        # 扫描现场(Tab) / 角色 / 器物 / 思维阁 / 存档快捷键
      │  ├─ CharacterDrawer.tsx        # 4 属性 × 8 技能油画墙与 XP 加点
      │  ├─ InventoryDrawer.tsx        # 4 槽位器物穿脱与随身补给
      │  └─ ThoughtCabinetDrawer.tsx   # 4 槽位思维阁（研究进度环 / 内在化详情）
      └─ screens/
         ├─ TitleScreen.tsx            # 厚涂主视觉 + 3 套开局倾向预设选择 + 继续游戏
         ├─ PauseSaveModal.tsx         # 存档/读档/设置（音量、字号、Calm Mode）
         └─ CollapseDetourModal.tsx    # 濒危崩溃 / 中途岔路回溯卡
```

---

## 3. 核心界面与 2.5D 剧场交互技术规范

### 3.1 72/28 极乐迪斯科布局规范（`DiscoShell.tsx`）

```text
┌────────────────────────────────────────────────────────┬────────────────────────┐
│ [左上] 当前章节 · 场景名 · 任务志（第2章静默篡改区）   │  [右侧 28% · 深色油墨] │
│                                                        │  #121316 / rgba 0.94   │
│                                                        │  ┌──────────────────┐  │
│         主视口 72% · 2.5D 厚涂表现主义油画舞台          │  │ 历史对话（压暗） │  │
│      (SceneStage + ParticleLayer + HotspotOverlay)     │  │ ───────────────  │  │
│                                                        │  │ [肖像] 洞察[中等]│  │
│      · 按住 Tab：全场热点 SVG 轮廓亮起 + 浮动标签       │  │   被动插嘴亮起   │  │
│      · 点击热点：GPU 450ms 平滑推镜聚焦到局部构图       │  │ ───────────────  │  │
│                                                        │  │ 当前新段落高亮   │  │
│                                                        │  └──────────────────┘  │
│ ┌──────────────────────┐                               │  ┌──────────────────┐  │
│ │ [肖像] 体格 🟥🟥🟥⬜  │  [扫描 Tab] [技能] [器物]     │  │ 1. 普通选项      │  │
│ │ 奥德   定神 🟦🟦🟦⬜  │  [思维阁]   [菜单]            │  │ 2. [白骰 诡辩83%]│  │
│ └──────────────────────┘                               │  │ 3. [红骰 忍耐58%]│  │
└────────────────────────────────────────────────────────┴────────────────────────┘
```

### 3.2 热点多边形与镜头聚焦数据结构（`src/content/scenes/*.json`）

```json
{
  "id": "scene_01_cyclops_cave",
  "chapter": 1,
  "title": "独眼巨人洞穴",
  "image": "images/scenes/scene_01_cyclops_cave.webp",
  "ambience": "amb_cave_fire",
  "particlePreset": "embers_smoke",
  "defaultCamera": { "x": 0.5, "y": 0.5, "zoom": 1.0 },
  "hotspots": [
    {
      "id": "hs_cave_boulder",
      "kind": "inspect",
      "label": "封洞巨石",
      "polygon": "1520,180 1860,220 1890,820 1480,790",
      "labelAnchor": { "x": 1680, "y": 460 },
      "focusCamera": { "x": 0.84, "y": 0.48, "zoom": 1.32 },
      "inkKnot": "ch1_cave_hs_boulder",
      "conditionVar": null
    },
    {
      "id": "hs_cave_polyphemus",
      "kind": "talk",
      "label": "独眼巨人 · 波吕斐摩斯",
      "polygon": "760,140 1240,160 1290,780 710,760",
      "labelAnchor": { "x": 1000, "y": 300 },
      "focusCamera": { "x": 0.52, "y": 0.42, "zoom": 1.28 },
      "inkKnot": "ch1_cave_hs_polyphemus",
      "conditionVar": null
    }
  ]
}
```

- **坐标安全钳制**：`SceneStage.tsx` 计算 `translate3d` 时自动按当前 `zoom` 钳制边界，保证镜头无论聚焦边缘哪处热点，画面四周永不露出黑边。
- **热点状态视觉反馈**：未调查（暖金琥珀脉动描边 `#E3A857`）、已调查但仍有未解白骰（青白描边 + 小骰徽章）、已穷尽（极淡灰线，悬停仍可回看）。
- **键盘无障碍**：按住 `Tab` 高亮热点；聚焦舞台时用 `←/→` 轮切热点、`Enter` 进入交互；进入右侧对话后数字键 `1~9` 选分支、`Space` 步进对话、`Esc` 退出调查拉回全景镜头。

---

## 4. `inkjs` 与 CRPG 内核契约（核心冻结合同）

### 4.1 统一领域类型（`src/kernel/types.ts`）

```ts
export type AttributeId = 'ares' | 'metis' | 'soma' | 'nostos';

export type SkillId =
  | 'authority'     // 权威 (ares)
  | 'halflife'      // 血勇 (ares)
  | 'rhetoric'      // 诡辩 (metis)
  | 'logic'         // 洞察 (metis)
  | 'electrochem'   // 食髓 (soma)
  | 'endurance'     // 忍耐 (soma -> Health 上限)
  | 'inland'        // 内陆海 (nostos)
  | 'empathy';      // 共情 (nostos -> Morale 上限)

export type CheckKind = 'white' | 'red';
export type DifficultyTier = 'trivial' | 'easy' | 'medium' | 'challenging' | 'formidable' | 'legendary';
export type EquipSlot = 'hand' | 'worn' | 'cloak' | 'keepsake';

export interface CheckModifier {
  id: string;
  label: string;          // 如 "调查过封洞巨石" / "装备：踩扁的青铜盾"
  delta: number;          // +2 / -1
  source: 'clue' | 'item' | 'thought' | 'status' | 'story';
}

export interface DiceRollResult {
  checkId: string;
  kind: CheckKind;
  skill: SkillId;
  die1: 1 | 2 | 3 | 4 | 5 | 6;
  die2: 1 | 2 | 3 | 4 | 5 | 6;
  skillLevel: number;
  modifiers: CheckModifier[];
  total: number;
  dc: number;
  outcome: 'crit_success' | 'success' | 'fail' | 'crit_fail' | 'shattered'; // shattered = 4章海峡碎骰
}

export interface ThoughtProgress {
  thoughtId: string;
  status: 'discovered' | 'researching' | 'internalized' | 'forgotten';
  stepsDone: number;
  stepsRequired: number;  // 默认 4 轮对话推进
}
```

### 4.2 2d6 数学与检定引擎（`src/kernel/dice2d6.ts` & `checkEngine.ts`）

1. **精确概率公式**：遍历全部 36 组 `(d1, d2) ∈ [1..6]×[1..6]`：
   - `(6, 6)` 恒计为成功；
   - `(1, 1)` 恒计为失败；
   - 其余 34 组满足 `d1 + d2 + effectiveSkill + sum(mods) >= dc` 计为成功；
   - 返回 `Math.round((winCount / 36) * 100)`，天然严格落在 `3% ~ 97%`，绝无浮点拟合误差。
2. **白色检定重骰解锁规则**：
   - 失败时记录 `lockedWhiteChecks[checkId] = { lockedAtSkillLevel, lockedModifierHash }`；
   - 只要玩家后续**升级该技能**（`effectiveSkill > lockedAtSkillLevel`）或**获得新调查线索/更换装备/内在化新思维使该检定总修正提升**（`currentModSum > lockedModSum`），该白骰自动变为 `unlocked`，并在选项与场景热点标签上给出高亮提示！
3. **被动检定自动拦截（`InkBridge.ts`）**：
   - Ink 文本行若带 `#passive:<skillId>:<dc>`，引擎先调用 `checkEngine.evalPassive(skillId, dc)`：
     - 计算 `6 + effectiveSkill >= dc`；
     - **通过**：把该行作为带人格 3:4 抽象油画肖像的「技能插嘴卡」推送到右侧 `NarrativeTape`，并给予 `+5 XP`；
     - **未通过**：静默跳过该行，直接 `Continue()` 取下一行（玩家无感知，不同加点开局每次重玩都能听见完全不同的内心声音！）。

### 4.3 Ink Tag 白名单协议（`src/narrative/tagParser.ts`）

```text
#id:ch1_cave_014                    // 稳定行 ID（用于已读记录）
#spk:polyphemus                     // 发言者：narrator | odysseus | <skillId> | <npcId>
#passive:logic:8                    // 被动检定门槛：仅当 6 + logic >= 8 时显示该行并附肖像与徽章
#check:white:chk_cave_outis         // 将当前 Ink Choice 绑定为 checks.json 中的白色检定
#check:red:chk_deck_restrain        // 将当前 Ink Choice 绑定为 checks.json 中的红色检定（不可重骰）
#scene:scene_01_cyclops_cave        // 切换主舞台油画场景与热点集
#cam:hs_cave_polyphemus             // 镜头聚焦至某热点或 reset（拉回全景）
#clue:clue_boulder_heavy            // 写入场景调查线索（自动解锁对应白/红骰修正）
#item:give:item_flat_shield         // 获得器物进入背包
#supply:give:health:1               // 获得应急恢复品（health=橄榄油膏 / morale=黑根白花草）
#thought:unlock:th_outis            // 解锁思维阁待思索念头
#vital:health:-1                    // 扣减/恢复体格（触发濒危 3.5s 抢救判定）
#vital:morale:-1                    // 扣减/恢复定神
#xp:15                              // 发放经验值
#sfx:dice_clatter                   // 触发 Web Audio SFX
#amb:amb_storm_sea                  // 切换循环环境音
#feel:shake:medium                  // 触发创伤震屏
#checkpoint:ch1_deck_before_red     // 写入容灾回溯检查点
#detour:turned_to_pig               // 触发可回溯中途岔路
#ending:homecomer                   // 触发 4 终局之一
```

**Ink 主动检定标准写法（Track D 与 Track B 唯一对接范式）**：
```ink
+ [微笑举杯：“我的名字叫无名（Outis）。”] #check:white:chk_cave_outis
    { last_check_passed:
        -> ch1_cave_outis_success
    - else:
        -> ch1_cave_outis_fail
    }
```
> 当玩家点击带 `#check:` 标签的选项时：`gameController` 先拦截并执行 2d6 掷骰动画，将结果写入 Ink 变量 `last_check_passed`（bool）与 `last_check_crit`（`"crit_success" | "crit_fail" | "none"`），最后再调用 `story.ChooseChoiceIndex(idx)` 让 Ink 精准走入成功或 Fail Forward 失败分支！

---

## 5. 三层容灾存档架构（`src/state/`）

严格遵循 `save-systems` Skill 规范：
1. **三层拆分**：
   - `RunState`（可存档槽位，支持 1 个自动槽 + 3 个手动槽）：`schemaVersion: 4`、`inkStateJson`、当前 `sceneId` & `camera`、`attributes`、`skillPoints`、`xp`、`health`/`morale`、`supplies`、`equipped`、`inventory`、`thoughts`、`clues`、`visitedHotspots`、`lockedWhiteChecks`、`dialogueLog`（最近 60 条用于读档还原胶卷栏）、`presentation`（任务志、第 2 章滤镜/篡改阶段、第 4 章 HUD 碎裂状态）。
   - `MetaState`（跨存档持久）：`seenLineIds`、设置项（音量/字号/Calm Mode）、已解锁结局记录。
   - `EphemeralState`（永不入盘）：当前掷骰动画状态、`Tab` 按键高亮态、悬停提示、濒危倒计时。
2. **双键容灾写入（`.bak`）**：每次保存先将旧主键复制到 `odyssey_v4_slotN.bak`，再写新 JSON；读档校验 Zod Schema 与版本上限，若主键截断/损坏自动无感回退 `.bak`，若版本高于当前客户端则拒绝覆盖并提示。
3. **检查点（Checkpoints）**：每个场景切入点与红骰/濒危前通过 `#checkpoint:` 写入内存+本地快照，确保体格/定神崩溃或中途岔路一键原地回溯。

---

## 6. M1 美术资产规格清单（Track A 直接执行表）

> 严格执行 `.agents/skills/create-game-assets/SKILL.md`：必须先产出 **3 张 Seed 风格标杆**（1 张场景 `scene_01_cyclops_cave` + 1 张人格抽象像 `skill_authority` + 1 张角色半身像 `portrait_odysseus_war`）并检验统一笔触/色调后，再基于 Seed 批量生成 M1 其余 17 张，最后跑 `asset_report.py` 与 `build_preview_sheet.py` 出联系表归档。

| 批次 | 文件路径（相对 `public/images/`） | 规格尺寸 | 体积上限 | 内容与构图要点 |
| :-: | --- | :-: | :-: | --- |
| **Seed-1** | `scenes/scene_01_cyclops_cave.webp` | `2048×1152` | ≤450KB | 独眼巨人洞穴全景：中央偏右醉卧巨人与篝火、右侧巨大封洞圆石、左下角落踩扁青铜盾与残骸、左中蜷缩绵羊群、近景烈酒皮囊与蜷伏船员（须留足清晰热区分离度） |
| **Scene** | `scenes/scene_00_trojan_horse.webp` | `2048×1152` | ≤450KB | 木马腹舱：斜射火缝光柱、顶上青铜舱门插销、三位具名战友在阴影中各有清晰站位与姿态 |
| **Scene** | `scenes/scene_02_cliff_deck.webp` | `2048×1152` | ≤450KB | 离岸逃亡甲板：黑海狂浪、远景悬崖瞎眼巨人举石剪影、船尾十步白色浪柱、甲板上菲隆握桨/卡斯托按剑/埃尔佩诺尔扶绳、船头火把 |
| **Seed-2** | `skills/skill_authority.webp` | `512×684` | ≤90KB | 【权威】抽象油画：陶土赤橙底，烈火熔铸的裂纹青铜头盔与炽烈独瞳 |
| **Skills** | `skills/skill_halflife.webp` | `512×684` | ≤90KB | 【血勇】抽象油画：深赤黑底，粗犷红油彩撕裂的咆哮野狼与折断长矛 |
| **Skills** | `skills/skill_rhetoric.webp` | `512×684` | ≤90KB | 【诡辩】抽象油画：青铜锈青底，缠绕双蛇与失衡金色天平构成的青铜面具 |
| **Skills** | `skills/skill_logic.webp` | `512×684` | ≤90KB | 【洞察】抽象油画：冷青深蓝底，克里特几何迷宫与冰冷星盘瞳孔 |
| **Skills** | `skills/skill_electrochem.webp` | `512×684` | ≤90KB | 【食髓】抽象油画：蜜糖琥珀底，倾斜溢流蜂蜜酒的裂口金爵与迷离暖晕 |
| **Skills** | `skills/skill_endurance.webp` | `512×684` | ≤90KB | 【忍耐】抽象油画：暗金棕底，缠绕海盐粗麻绳的礁石躯干与顽石裂痕 |
| **Skills** | `skills/skill_inland.webp` | `512×684` | ≤90KB | 【内陆海】抽象油画：深靛紫底，星雾爱琴海波纹中悬浮的一枝孤零橄榄叶 |
| **Skills** | `skills/skill_empathy.webp` | `512×684` | ≤90KB | 【共情】抽象油画：灰紫橄榄底，暖白厚涂笔触勾勒的相触掌心与微光泪滴 |
| **Seed-3** | `portraits/portrait_odysseus_war.webp` | `512×684` | ≤100KB | 奥德修斯（特洛伊归来版）：胡茬风霜、疲惫却锐利的深陷双眼、破损青铜肩甲与火光侧影 |
| **NPC** | `portraits/npc_philon.webp` | `512×684` | ≤100KB | 老舵手·菲隆：满脸海风沟壑、花白短须、厚实粗糙的掌骨与沉稳眼神 |
| **NPC** | `portraits/npc_castor.webp` | `512×684` | ≤100KB | 独臂老兵·卡斯托：左袖空荡、额角刀疤、眼底仍燃着特洛伊不甘的火 |
| **NPC** | `portraits/npc_elpenor.webp` | `512×684` | ≤100KB | 年轻水手·埃尔佩诺尔：瘦削少年、乱发、紧张又带点贪杯天真的神情 |
| **NPC** | `portraits/npc_polyphemus.webp` | `512×684` | ≤100KB | 独眼巨人·波吕斐摩斯：巨大浑浊独眼、胡须沾满羊乳与暗红酒渍、野蛮压迫感 |
| **Items** | `items/item_{flat_shield,blistered_oar,wineskin,olive_ring}.png` | `256×256` | ≤40KB | 4 枚真透明底油画器物图标（过 `--require-alpha` 防止伪棋盘格底） |

---

## 7. 多 Worker 并行开发接口契约与文件隔离矩阵

| Worker 轨道 | 独占写入目录（严禁越界） | 对外交付契约 |
| --- | --- | --- |
| **Track A · 美术资产** | `assets-src/`、`public/images/`、`docs/CREDITS.md` | 按 §6 精确文件名与尺寸落盘 20 张 M1 生产图 + `asset_report.py` 退出 0 + 联系表 |
| **Track B · 内核与存档** | `package.json`、`vite.config.ts`、`src/config/`、`src/kernel/`、`src/narrative/`、`src/state/`、`scripts/` | 冻结 `src/kernel/types.ts` 与 `useGameStore` Selector/Action 接口 + 全套 Vitest 绿灯 + `compile:ink`/`lint:content` 脚本 |
| **Track C · 极乐 UI 与剧场** | `index.html`、`src/main.tsx`、`src/App.tsx`、`src/styles/`、`src/ui/`、`src/feel/`、`src/audio/` | 完整 72/28 布局、SVG 热点 + 镜头推镜 + 微粒、深色胶卷栏 + 2d6 双骰动画、左下角 HUD + 3 个抽屉 + Web Audio 混音 |
| **Track D · 剧本与内容** | `src/story/`、`src/content/` | M1 全部 Ink 剧本（序章+洞穴+甲板）、`scenes/*.json`（合流时对照 Track A 实图精调多边形坐标）、`skills/items/thoughts/checks.json` |

> **合流协调规则**：Track B 优先在前 2 小时冻结并提交 `src/kernel/types.ts` 与空壳 Store 签名（或由包工头作为前置 Base Commit 锁定），随后 **A / B / C / D 四条轨道全面并行**；Track D 的热点多边形坐标先按 §6 构图约定预填，待 Track A 3 张场景图落盘后，在合流任务中对照实图微调对齐至像素级精准。
