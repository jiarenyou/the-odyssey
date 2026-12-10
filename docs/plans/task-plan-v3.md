# 《奥德赛：无名之舟》工程任务拆解计划（Task Plan v3.0）

> **上游依据**：[GDD v3.0](../design/odyssey-gdd-v3.md) · [技术架构方案 v3.0](../architecture/tech-architecture-v3.md)｜**日期**：2026-12-10
> **节奏口径**：单人业余（10~15h/周）+ AI 辅助，总计 **13 周（约 155~175 小时）**完成 1.0 首发。
> **执行路径（已确认）**：**M0 纯白盒验证**（不做 UI 精修、不画人物/物件）→ **G0 盲测通过** → **Stitch 公用 UI 定调（仅 2~3 屏 + `DESIGN.md`）** → **M1~M4 正式研发与 itch.io 发布**。

---

## 0. 里程碑依赖图与硬门禁（Go / No-Go Gates）

```mermaid
flowchart LR
  M0["M0 白盒验证<br/>第 1 周 · T0.1~T0.5"] --> G0{"Gate G0<br/>5 人盲测 Keep?"}
  G0 -->|Retune| M0
  G0 -->|Keep| ST["M0→M1 衔接<br/>Stitch 公用 UI 定调<br/>T1.0 · 0.5 天"]
  ST --> M1["M1 垂直切片 MVP<br/>第 2~4 周 · T1.1~T1.10"]
  M1 --> G1{"Gate G1<br/>1~2 章指标达标?"}
  G1 -->|调优| M1
  G1 -->|通过| M2["M2 中段开发（3~4 章）<br/>第 5~8 周 · T2.1~T2.7"]
  M2 --> M3["M3 终章与闭环（第 5 章）<br/>第 9~11 周 · T3.1~T3.6"]
  M3 --> G2{"Gate G2<br/>BFS 4 终局全绿?"}
  G2 -->|修复| M3
  G2 -->|通过| M4["M4 1.0 打磨与发布<br/>第 12~13 周 · T4.1~T4.7"]
  M4 --> G3{"Gate G3<br/>itch 离线包 + 盲测"}
  G3 --> V11["1.1 发售后更新<br/>严格后置 · +2 周"]
```

**任务表字段说明**：
- **状态**：`[ ]` 待办 / `[/]` 进行中 / `[x]` 已完成
- **Skill**：执行该任务时调用的本地/全局 Skill（主代码开发全程遵循对应 Skill 规范）
- **工时**：单人 + AI 辅助的预估有效小时数

---

## 1. M0：白盒验证（第 1 周｜约 12~14h）

> **阶段铁律（`prototype-fast`）**：代码完全隔离在 `prototypes/m0-council/`，主工程 `src/` 尚不创建、未来也绝不 `import` 白盒代码。**不做美术、不做动画精修、不用 Stitch**，只验证核心动词（照 + 5 桨压迫 + 前 2 次错连反呛）是否成立。

| 状态 | ID | 任务名称 | 依赖 | 产出文件 | Skill | 预估 | 完成定义（DoD） |
| :-: | :-: | --- | :-: | --- | --- | :-: | --- |
| [ ] | **T0.1** | 编写 M0 验证简报 | — | `prototypes/m0-council/BRIEF.md` | `prototype-fast` | 1h | 明确写出唯一验证问题、核心动词、`KEEP IF`（喊真名 45~65%、错连 0.5~2 次）、`KILL IF` 与时间盒。 |
| [ ] | **T0.2** | 搭建独立白盒运行环境 | T0.1 | `prototypes/m0-council/package.json`、`index.html`、`vite.config.ts` | `prototype-fast` | 1.5h | 仅安装 `inkjs` + `vite`，`npm run dev` 在 `127.0.0.1` 零报错启动。 |
| [ ] | **T0.3** | 编写白盒 Ink 剧本（序章 + 1.1 & 1.2） | T0.2 | `prototypes/m0-council/story.ink`、`issues.json` | `dialogue-systems` | 3.5h | 覆盖序章木马单按钮 + 三名船员登场 + 1.1 洞穴献酒（含软失败）+ 1.2 离岸五桨（3 断言、4 证物、3 裁决）。单气泡 ≤ 45 字、零东方禁词。 |
| [ ] | **T0.4** | 实现白盒核心交互与调参 HUD | T0.3 | `prototypes/m0-council/main.ts`、`style.css` | `prototype-fast` | 4h | 跑通点选证物→断言（驳/认/前 2 次免罚反呛）、5 桨递减与大红按钮膨胀、顶部可实时修改 `OARS_TOTAL` / 免罚次数 + 一键重开 + 点击日志导出。 |
| [ ] | **T0.5** | 5 人外部盲测与 Keep/Retune 决策 | T0.4 | 更新 `prototypes/m0-council/BRIEF.md`（写入 `RESULT` 行） | `prototype-fast` | 3h | 至少 3~5 位未提前讲解规则的试玩者跑完；记录喊真名比例、错连次数与“是否像算账”反馈，明确写下 `keep / retune / kill`。 |

**Gate G0 放行条件**：`BRIEF.md` 结论为 `keep`（若为 `retune`，只调常量复测通过后再过门禁）。

---

## 2. M0 → M1 衔接：公用 UI 视觉定调（第 2 周初｜约 3~4h）

> **严格范围边界**：只做**公用书页 UI 骨架与设计令牌**，**严禁生成人物立绘、角色头像或 30 个证物图标**。

| 状态 | ID | 任务名称 | 依赖 | 产出文件 | Skill | 预估 | 完成定义（DoD） |
| :-: | :-: | --- | :-: | --- | --- | :-: | --- |
| [ ] | **T1.0** | 用 Stitch 生成 2~3 张公用 UI 定调屏并沉淀 `DESIGN.md` | **G0** | `docs/architecture/DESIGN.md`（及 Stitch 参考截图归档于 `docs/architecture/ui-refs/`） | `stitch::generate-design`、`design-md`、`game-ui-ux` | 3.5h | ① 标准议席主屏（红绘陶 + 羊皮纸 `#F4EFE6`，含 8% 顶栏、55/45 双栏、文字证物卡 + 4 种几何角标、三态对话气泡、裁决坞）；② 冥界白底陶换肤屏（`#E6E4DF` + 祭血红 `#7A1E1E`）；③ 通用弹层规范（记忆碑架 / 设置 / 回溯卡）。色值与对比度（≥4.5:1）锁定进 `DESIGN.md`。 |

---

## 3. M1：垂直切片 MVP（第 2~4 周｜约 48~52h）

> **阶段目标**：从零建立正式生产工程 `src/`，跑通全套核心框架 + **序章 + 第 1~2 章**完整可玩切片（含 2.2 五步休整保人、强制体验保护、静默目标篡改与两处岔路回溯），接入 2 张背景图与 4 组原始 SVG 图腾。

### 3.1 工程脚手架、编译与质量门禁

| 状态 | ID | 任务名称 | 依赖 | 产出文件 | Skill | 预估 | 完成定义（DoD） |
| :-: | :-: | --- | :-: | --- | --- | :-: | --- |
| [ ] | **T1.1** | 初始化正式生产工程脚手架与样式令牌 | T1.0 | `package.json`、`vite.config.ts`（`base: './'`）、`tsconfig.json`、`vitest.config.ts`、`src/config/constants.ts`、`src/config/banned-words.ts`、`src/styles/tokens.css`、`themes/parchment.css`、`themes/aegean.css` | `game-docs`、`itch-publish` | 3h | `npm run dev`、`build`、`test` 命令齐备；`tokens.css` 与 `DESIGN.md` 6 核心色 100% 对齐；`constants.ts` 锁定全部核心数值。 |
| [ ] | **T1.2** | 搭建 Ink 编译与静态内容校验脚本 | T1.1 | `scripts/compile-ink.ts`、`scripts/lint-content.ts`、`src/kernel/schema.ts` | `dialogue-systems`、`game-docs` | 4h | `compile:ink` 支持 `inklecate`（无本地二进制自动回退 `inkjs/compiler`），语法错必 `exit 1`；`lint:content` 完成 Zod 校验、Tag 引用完整性检查、单气泡 ≤45 字检查、东方禁词表扫描。 |

### 3.2 核心引擎与容灾存档（纯 TS，零 React 依赖）

| 状态 | ID | 任务名称 | 依赖 | 产出文件 | Skill | 预估 | 完成定义（DoD） |
| :-: | :-: | --- | :-: | --- | --- | :-: | --- |
| [ ] | **T1.3** | 实现 `InkBridge` 与 Tag 解析器 | T1.2 | `src/narrative/tagParser.ts`、`src/narrative/InkBridge.ts`、`src/narrative/__tests__/tagParser.test.ts` | `dialogue-systems` | 4h | 支持全部 `#key:value` 白名单 Tag 解析；绑定 `EXTERNAL` 钩子；8 跨章旗标与 `fact_*` 双向同步；严格执行“选后必 `Continue()`”。 |
| [ ] | **T1.4** | 实现议席规则内核（三态/照见/控制器/事件总线） | T1.3 | `src/kernel/types.ts`、`voiceRules.ts`、`examineRules.ts`、`councilController.ts`、`eventBus.ts` 及配套 Vitest 单测 | `dialogue-systems` | 6h | 覆盖：三态升降与章间收敛、照见四结果（驳/认/空/断）、前 2 次错连免罚反呛、第 3 次碎陶片、陶片归零冲动接管、1.2 五桨递减。单测 100% 通过。 |
| [ ] | **T1.5** | 实现 Zustand 三层状态与 `.bak` 版本化容灾存档 | T1.4 | `src/state/store.ts`、`persistence.ts`、`checkpoints.ts`、`src/state/__tests__/persistence.test.ts` | `save-systems`、`visual-novel` | 5h | 拆清 `RunState`（含 `inkStateJson` 与 `presentation`）、`MetaState`（含跨存档 `seenLineIds`）、`EphemeralState`；单测覆盖 Round-trip、主键截断回退 `.bak`、拒绝未来版本号、以及 `fixtures/save-v1.json` 迁移链。 |

### 3.3 核心书页 UI、连线、阅读器与基础视听

| 状态 | ID | 任务名称 | 依赖 | 产出文件 | Skill | 预估 | 完成定义（DoD） |
| :-: | :-: | --- | :-: | --- | --- | :-: | --- |
| [ ] | **T1.6** | 实现书页三栏骨架、屏幕栈与无障碍焦点管理 | T1.1, T1.5 | `src/ui/layout/BookShell.tsx`、`TopHeader.tsx`、`LeftStage.tsx`、`RightTheatre.tsx`、`src/ui/screens/ScreenStack.tsx`（含 Title / Pause / Settings / Backlog / Detour / Steles） | `game-ui-ux` | 6h | 8%/55%/45% Grid + `safe-area`；模态用显式 `ScreenStack` + Focus-on-open + Focus Trap；事件驱动 HUD（零轮询）；开发期 `?debug=1` 唤出 `DebugDrawer`。 |
| [ ] | **T1.7** | 实现议席环、防跳行逐字显现与证物连线层 | T1.6 | `src/totems/svgData.ts`、`TotemIcon.tsx`（4 组原始 SVG）、`src/ui/theatre/CouncilRing.tsx`、`DialogueScroll.tsx`、`TypewriterLine.tsx`、`VerdictDock.tsx`、`src/ui/stage/EvidenceTray.tsx`、`src/ui/link/LinkOverlay.tsx`、`useExamineLink.ts`、`bezier.ts` | `visual-novel`、`game-ui-ux` | 7h | 逐字显现预排版不跳行；跨存档仅跳过已读；点击-点击为主（兼支持拖拽与全键盘 `Tab`/方向键/`Enter`/`Esc`）的贝塞尔连线；证物为纯排版文字卡 + 4 种几何角标；断言零真假视觉泄露。 |
| [ ] | **T1.8** | 实现解耦触感层与单 `AudioContext` 混音骨架 | T1.4, T1.6 | `src/feel/traumaShake.ts`、`hitStop.ts`、`src/audio/AudioEngine.ts`、`sfxSynth.ts`、`src/content/audio-cues.json` | `game-feel`、`audio-design` | 4h | 创伤震屏（`trauma²` + 互质正弦，只作用于视觉包装层）+ 防重叠顿帧（附 30ms 重叠单测）；单 `AudioContext` 4 总线 + 平方 dB 滑块 + `MusicDuck` 闪避 + 合成占位音效（陶片轻叩/收音/闷响/碎裂）。 |

### 3.4 序章 + 第 1~2 章内容、专属舞台与 M1 资产

| 状态 | ID | 任务名称 | 依赖 | 产出文件 | Skill | 预估 | 完成定义（DoD） |
| :-: | :-: | --- | :-: | --- | --- | :-: | --- |
| [ ] | **T1.9** | 录入序章 + 第 1~2 章正式剧本与 2.2 休整保人舞台 | T1.7, T1.8 | `src/story/main.ink`、`prologue.ink`、`ch1_cyclops.ink`、`ch2_circe.ink`、`src/content/issues/ch1.json`、`ch2.json`、`evidence.json`、`steles.json`、`rest-stages.json`、`src/ui/stage/RestDeck.tsx` | `dialogue-systems`、`visual-novel` | 7h | 完整跑通：序章木马冷开场 + 1.1 & 1.2（三线裁决与 `shoutedName` 写入）+ 2.1 金杯（含《变猪》岔路与 `bitterClarity`）+ 2.2 五步休整保人（第 1/5 天船员否决强制体验保护 + 静默目标篡改 + 《快乐的猪》回溯）+ 2.3 码头告别（`stayedLong` 埃尔佩诺尔伏笔 + `gotSuitorsIntel`）。 |
| [ ] | **T1.10** | 产出 2 张基准陶绘背景（洞穴/金殿）并完成 M1 试玩验收 | T1.9 | `assets-src/art-direction-brief.md`、`asset-manifest.json`、`public/images/bg/ch1_cave.webp`、`ch2_palace.webp` | `create-game-assets`、`game-docs` | 4h | 先定 1 张 Seed 审定后再出第 2 张，均通过 `asset_report.py`（≤250KB、宽高为 4 的倍数）；`npm run check:all` 全绿；3~5 人盲测核验 2.2 第 5~60 天察觉篡改与“像算账”<20%。 |

**Gate G1 放行条件**：序章 + 第 1~2 章全流程无卡死、`check:all` 全绿、M1 盲测核心指标达标，方可投入后三章剧本与演出。

---

## 4. M2：中段开发——第 3~4 章（第 5~8 周｜约 42~48h）

> **阶段目标**：完成第 3 章《问路于死者》（白底陶、事件寒意、条件亡魂、三次拥抱 × 听完放手）与第 4 章《绑在桅杆上》（立誓封口、塞壬记忆碑动态唱词、海峡断线、九日漂流 HUD 碎裂），补齐 2 张背景图并确保无死锁。

| 状态 | ID | 任务名称 | 依赖 | 产出文件 | Skill | 预估 | 完成定义（DoD） |
| :-: | :-: | --- | :-: | --- | --- | :-: | --- |
| [ ] | **T2.1** | 实现第 3 章白底陶主题与事件型寒意侵蚀 | **G1** | `src/styles/themes/underworld.css`、更新 `src/kernel/councilController.ts` | `game-ui-ux`、`dialogue-systems` | 4h | 仅对 `.stageCanvas` 应用 `filter: saturate(0.18)`，确保祭血红 `#7A1E1E`、归人橄榄绿与 `fixed` 连线层不受污染；第 3 章内每次 `confirm`/`hear` 扣 1 陶片（持有 `bitterClarity` 首扣豁免），绝不按秒扣；常驻 `[挥剑驱散]` 可随时中止议题。 |
| [ ] | **T2.2** | 实现 3.2 母亲剪影舞台（三次拥抱 + 听满 2 次提前松手） | T2.1 | `src/ui/stage/MotherSilhouette.tsx`（含 SVG 剪影、裂纹层、侧边「听」节点、`feTurbulence` 碎灰粒子） | `game-feel`、`game-ui-ux` | 7h | 拥抱 1~3 次透明度 `0.85→0.55→0.25`、陶片最低锁底 `1`；任一时刻点击母亲「听」（`◆1`）满 2 次立刻提前浮现 `[垂下双手目送她]` 且不再扣陶片；第 4 次抓取触发碎裂粒子并刻碑〈碎影〉。 |
| [ ] | **T2.3** | 录入第 3 章完整剧本（3.1 条件亡魂 + 3.2 母亲 + 3.3 盲眼先知） | T2.2 | `src/story/ch3_underworld.ink`、`src/content/issues/ch3.json`、更新 `evidence.json` / `steles.json` | `dialogue-systems`、`visual-novel` | 9h | 约 4,200 字，单气泡 ≤45 字、零禁词；验证 `stayedLong=true` 必遇埃尔佩诺尔、`false` 必遇阿伽门农；验证谋士 `沉寂` 时 3.3 先知预言出现“……”残缺伏笔。 |
| [ ] | **T2.4** | 实现第 4 章立誓封口机制与塞壬记忆碑动态弹幕 | T2.1 | `src/ui/stage/SealModal.tsx`、`src/ui/overlays/SirenDanmaku.tsx`、更新 `voiceRules.ts` | `dialogue-systems`、`game-ui-ux` | 6h | 4.1 写入 `sealedVoice`（4 选 1），Kernel 全局拦截该声音断言/升温/选项，若封 `homecomer` 则出章落为 `dormant`；4.2 珍珠白浮字按前 3 枚记忆碑动态匹配唱词（克制/犯错/创伤全覆盖）。 |
| [ ] | **T2.5** | 实现 4.3 连线崩断（`snapLine`）与 4.4 九日漂流 HUD 碎裂 | T2.4 | `src/feel/snapLine.ts`、`src/feel/hudShatter.ts`、更新 `TopHeader.tsx`（3 名船员铭牌与牺牲碎裂） | `game-feel` | 7h | 4.3 任意证物连向不可驳真话触发 SVG 路径劈半重力下坠 WAAPI + 震屏 + 麻绳断响 + `此处无解。你不是神。`；4.4 按 650ms 错峰碎裂隐藏 `shards/crew/steles/voices` 到 `presentation.hudHidden`，单测断言底层 `voices`/`steles`/`flags` 零丢失。 |
| [ ] | **T2.6** | 录入第 4 章完整剧本与双岔路回溯 | T2.5 | `src/story/ch4_sirens.ink`、`src/content/issues/ch4.json`、更新 `evidence.json` / `steles.json` | `dialogue-systems`、`save-systems` | 9h | 约 4,200 字；完整覆盖 4 种封口、4.2 塞壬（含《白骨礁》回溯至 4.1）、4.3 海峡三线（《全能的傲慢》回溯至 4.3、隐瞒线、坦白线菲隆牺牲）与 4.4 漂流。 |
| [ ] | **T2.7** | 产出 2 张场景背景（冥河 / 海峡）并做 M2 全路径自检 | T2.6 | `public/images/bg/ch3_underworld.webp`、`ch4_strait.webp`、更新 `asset-manifest.json` | `create-game-assets`、`game-docs` | 4h | 沿用 Seed 风格并通过 `asset_report.py` 与 `build_preview_sheet.py` 色调一致性核查；运行 `compile:ink` + `lint:content` + 1~4 章连贯试玩无死锁。 |

---

## 5. M3：终章与闭环——第 5 章（第 9~11 周｜约 34~40h）

> **阶段目标**：完成第 5 章《无名乞丐》（5.1 老狗三线、5.2 木凳回调长按隐忍、5.3 自选记忆碑拉弓合鸣与 4 图腾描边蜕变、5.4 不动之床与 4 个 550~600 字并列终局 + 2.5s 全 UI 卸载），并打通全作无头 `inkjs` BFS 可达性门禁。

| 状态 | ID | 任务名称 | 依赖 | 产出文件 | Skill | 预估 | 完成定义（DoD） |
| :-: | :-: | --- | :-: | --- | --- | :-: | --- |
| [ ] | **T3.1** | 实现 5.2 长按隐忍交互与 5.3 拉弓合鸣舞台 | T2.7 | `src/ui/theatre/LongPressButton.tsx`、`src/ui/stage/BowStage.tsx`、`src/kernel/harmonyRules.ts`、`src/kernel/endingResolver.ts` + 单测 | `game-feel`、`game-ui-ux` | 8h | 5.2 复用第 1 章红框与大红按钮，隐忍键长按 `2.5s`（`greetedArgos=true` 增至 `4s`，支持 `Space`，Calm Mode 单击）；5.3 实现自选记忆碑交付三态结算（清明蜕变 / 躁动+克制创伤安抚 / 躁动+同源冲动失衡 / 沉寂无法蜕变）；`endingResolver` 优先级边界单测 100% 覆盖。 |
| [ ] | **T3.2** | 实现 4 组图腾双层 SVG 描边重绘蜕变与 2.5s 全 UI 卸载 | T3.1 | 更新 `src/totems/svgData.ts`、`TotemIcon.tsx`、`src/ui/overlays/UnloadController.tsx` | `game-feel`、`create-game-assets` | 6h | 4 组图腾（矛→圆盾、酒爵→清水碗、迷宫→海星罗盘、橄榄叶加清）1.6s `stroke-dashoffset` 擦除重绘 + 色值过渡；《归人》终局 2.5s 淡出全部界面（含议席环与中央空椅），其余 3 终局保留议席 UI。 |
| [ ] | **T3.3** | 录入第 5 章剧本（5.1~5.4）与 4 个并列终局全文 | T3.2 | `src/story/ch5_ithaca.ink`、`src/story/endings.ink`、`src/content/issues/ch5.json`、更新 `evidence.json` / `steles.json` | `dialogue-systems`、`visual-novel` | 12h | 第 5 章约 3,900 字 + 4 终局与 3 岔路收束约 2,600 字；**每个正式终局给足 550~600 字**且末句统一为「这也是一种回家。」；验证 5.1 消费 `gotSuitorsIntel` 与三线裁决、5.3 对称接纳每类记忆碑均有专属真挚台词。 |
| [ ] | **T3.4** | 产出终章宫殿背景并做全 5 张背景拼图终检 | T3.3 | `public/images/bg/ch5_palace.webp`、更新 `asset-manifest.json` | `create-game-assets` | 3h | 5 张背景用 `build_preview_sheet.py` 输出联系表，检查红绘陶 → 白底陶 → 羊皮纸色调过渡与单张 ≤250KB 限制。 |
| [ ] | **T3.5** | 编写无头 `inkjs` BFS 全路径可达性校验脚本 | T3.3 | `scripts/verify-story.ts`、配置 `npm run check:all` | `visual-novel`、`dialogue-systems` | 5h | 枚举序章至终局选择与关键状态分支：断言零死胡同、全部 **4 个正式终局**与 **3 个中途岔路**均可自然抵达，纳入 CI 硬门禁。 |
| [ ] | **T3.6** | M3 文档与代码一致性同步审计 | T3.5 | 更新 `docs/design/odyssey-gdd-v3.md` / `tech-architecture-v3.md` 中任何实测调优参数 | `game-docs` | 2h | 核对 `constants.ts`、8 旗标、4 终局阈值与文档逐项一致，清零漂移。 |

**Gate G2 放行条件**：`npm run check:all`（编译 + 内容/禁词/45 字校验 + BFS 4 终局全可达 + 全部 Vitest 单测）100% 绿灯。

---

## 6. M4：1.0 首发打磨与 itch.io 发布（第 12~13 周｜约 24~28h）

> **阶段目标**：补齐完整听觉体验、字体子集、Calm Mode 与全键盘无障碍，完成 5 名新玩家全流程盲测与 itch.io HTML5 正式上线。

| 状态 | ID | 任务名称 | 依赖 | 产出文件 | Skill | 预估 | 完成定义（DoD） |
| :-: | :-: | --- | :-: | --- | --- | :-: | --- |
| [ ] | **T4.1** | 接入 5 段环境音 + 6 个正式交互音效并校准响度 | **G2** | `public/audio/amb/*.{ogg,mp3}`、`public/audio/sfx/*.{ogg,mp3}`、更新 `AudioEngine.ts` & `audio-cues.json` | `audio-design` | 6h | 总音频体积 **< 6MB**；配置 SFX ±1 半音/±2dB 变体与躁动台词 `-4dB` 闪避；用 `ffmpeg ebur128` 实测集成响度 `-24 LUFS (±2)`、真峰值 `≤ -1 dBTP`，耳机与音箱人工试听无抽吸与削波。 |
| [ ] | **T4.2** | 字体按剧本用字子集化与首屏体积优化 | T4.1 | `scripts/subset-fonts.py`、`public/fonts/*.woff2` | `itch-publish` | 3h | 扫描全部 `.ink` 与 `.json` 用字生成 Noto Serif SC / Noto Sans SC / Cinzel 子集；验证 `vite build` 首屏传输 **< 3MB**、无 FOIT 字体闪烁。 |
| [ ] | **T4.3** | 完善 Calm Mode、全键盘可达与双分辨率走查 | T4.2 | 更新 `SettingsScreen.tsx`、各组件 `aria-*` 与键盘快捷键 | `game-ui-ux`、`game-feel`、`a11y-debugging` | 5h | 拔掉鼠标纯键盘跑通完整 5 章（含照见连线与 5.2 空格长按）；Calm Mode 关闭震屏/闪烁且 5.2 退化为单击；在 `1280×720` 与 `2560×1080` 下用浏览器截图确认零重叠、零截断、正文字号可缩放到 200%。 |
| [ ] | **T4.4** | 整理 `docs/CREDITS.md` 版权与 AI 披露台账 | T4.1, T4.2 | `docs/CREDITS.md`、终检 `assets-src/asset-manifest.json` | `create-game-assets`、`itch-publish` | 2h | 每份美术、音频、字体均有明确来源、许可证、`technical_checks_passed: true` 与 `source.kind`（支撑 itch.io AI Generation Disclosure 填报）。 |
| [ ] | **T4.5** | 5 名新玩家全流程盲测与终版 Bug 修复 | T4.3 | 测试记录与最终修复提交 | `visual-novel`、`save-systems` | 6h | 5 名未玩过 M0/M1 的新玩家跑完全程：完成率 **≥ 70%**，无阻断 Bug，“道德评判感”<25%，并完成一次跨重启的“保存→彻底关闭浏览器→重开续玩”真机验证。 |
| [ ] | **T4.6** | 执行 itch.io 离线校验与 `butler` 灰度/正式发布 | T4.4, T4.5 | `scripts/release-itch.sh`、线上 itch.io HTML5 页面 | `itch-publish` | 2h | `butler validate ./dist` 退出 0；`butler push --dry-run` 核验文件数与大小无 `.map`/`.DS_Store`/`._*`；推送 `html5` 频道 `--userversion 1.0.0`；itch 页勾选 Kind=HTML、Play in browser 与 AI Disclosure；无痕窗口实测可玩后切换 Public。 |
| [ ] | **T4.7** | 1.0 发布里程碑文档封版与 Git Tag | T4.6 | `git tag v1.0.0`、更新 `docs/README.md` | `game-docs` | 1h | 代码与 `docs/` 状态完全对齐，准备切入 1.1 反馈收集。 |

**Gate G3 放行条件**：无痕浏览器在线从零跑通序章至任一终局，存档与音频正常，无控制台报错。

---

## 7. 1.1 发售后更新冻结池（严格不进 1.0 范围）

> 遵循 GDD v3 决策 D-006，以下特性在 **v1.0.0 正式上线前全部冻结**，防止范围蔓延：

| ID | 特性 | 预计工时 | 依赖 |
| :-: | --- | :-: | --- |
| **T5.1** | 章节选择（首通解锁，二周目仅继承图鉴与已读记录） | 4h | `v1.0.0` |
| **T5.2** | 岔路图鉴与设计师注记页 | 4h | `v1.0.0` |
| **T5.3** | 事后真相页（章末展示所有断言真实标签供复盘） | 4h | `v1.0.0` |
| **T5.4** | 议会肖像分享卡（Canvas 离屏合成终局图腾 + 5 记忆碑 PNG 下载） | 6h | `v1.0.0` |

---

## 8. 工时汇总与防延期控制

| 阶段 | 周期 | 任务数 | 预估有效工时 | 关键门禁 |
| --- | :-: | :-: | :-: | --- |
| **M0 白盒验证** | 第 1 周 | 5 项（T0.1~T0.5） | 13h | **G0**：5 人盲测 Keep |
| **M0→M1 Stitch 衔接** | 第 2 周初 | 1 项（T1.0） | 3.5h | 锁定 `DESIGN.md`（仅 2~3 屏） |
| **M1 垂直切片 MVP** | 第 2~4 周 | 10 项（T1.1~T1.10） | 50h | **G1**：1~2 章盲测达标 |
| **M2 中段开发（3~4 章）** | 第 5~8 周 | 7 项（T2.1~T2.7） | 46h | 1~4 章无死锁 + 资产检核 |
| **M3 终章与闭环（第 5 章）** | 第 9~11 周 | 6 项（T3.1~T3.6） | 36h | **G2**：BFS 4 终局 & 3 岔路全绿 |
| **M4 1.0 打磨与发布** | 第 12~13 周 | 7 项（T4.1~T4.7） | 25h | **G3**：离线包 + 5 人全通盲测 |
| **1.0 合计** | **13 周** | **36 项** | **≈ 173.5h** | 平均 13.3h/周（落在 10~15h/周预算内） |

**核心防延期纪律**：
1. **死守 M0/M1 门禁**：G0 没过不写正式 `src/`，G1 没过不开写第 3~5 章。
2. **禁止在 M1~M3 提前雕琢终版资源**：字体子集、最终混音与响度校准统一留到 M4 一次性收口。
3. **每次开工只拉 1~2 个相邻 Task**：按编号顺序勾选本文档复选框，每完成一个里程碑顺手跑一次 `game-docs` 对齐检查。
