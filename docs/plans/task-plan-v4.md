# 《奥德赛：无名之舟》工程任务拆解计划（Task Plan v4.0 · 极乐迪斯科 CRPG 范式）

> **上游依据**：[GDD v4.0](../design/odyssey-gdd-v4.md) · [技术架构方案 v4.0](../architecture/tech-architecture-v4.md)｜**日期**：2026-12-10
> **取代对象**：[task-plan-v3.md](./task-plan-v3.md)（无画面纯文字 M0 白盒已正式作废，取消 M0）。
> **并行策略**：面向包工头多 Worker 并发施工设计——**先由 Base Task 锁定类型契约，再四路并行（Track A 美术 / Track B 内核 / Track C 极乐 UI / Track D 剧本）**，合流后直接交付带真实厚涂油画故事场景、全套人格/角色肖像、热点探索与 2d6 检定的 **M1 垂直切片** 交老板实机验审（Gate G1）。

---

## 0. 里程碑依赖图与硬门禁（Go / No-Go Gates）

```mermaid
flowchart LR
  BASE["T1.0 契约基线<br/>脚手架 + types.ts 冻结"] --> TA["Track A · 美术资产<br/>M1 20张厚涂油画<br/>T1.A1~T1.A3"]
  BASE --> TB["Track B · CRPG 内核<br/>2d6/被动/思维阁/存档<br/>T1.B1~T1.B4"]
  BASE --> TC["Track C · 极乐 UI<br/>72/28 剧场/胶卷/HUD<br/>T1.C1~T1.C4"]
  BASE --> TD["Track D · Ink 剧本<br/>序章+洞穴+甲板+配置<br/>T1.D1~T1.D3"]
  TA --> INT["T1.Int 合流联调<br/>热点多边形对齐实图<br/>+ 端到端浏览器验收"]
  TB --> INT
  TC --> INT
  TD --> INT
  INT --> G1{"Gate G1<br/>老板实机审阅 M1"}
  G1 -->|调优| INT
  G1 -->|Keep| M2["M2 中段扩展<br/>第 2~3 章（喀耳刻 + 冥界）<br/>4 场景 + 4 肖像 + 4 器物"]
  M2 --> G2{"Gate G2<br/>1~3 章全绿无死锁"}
  G2 -->|通过| M3["M3 终局闭环<br/>第 4~5 章（塞壬/海峡碎骰/伊塔卡）<br/>4 场景 + 4 肖像 + 4 并列终局"]
  M3 --> G3{"Gate G3<br/>BFS 全可达 + 4 结局"}
  G3 -->|通过| M4["M4 1.0 打磨发布<br/>音景混音/字体子集/无障碍/itch.io"]
```

---

## 1. M1 垂直切片：序章木马腹舱 + 第一章独眼巨人洞穴与离岸甲板（首期立即交付）

> **M1 交付铁律（直击老板核心诉求）**：
> - **绝无纯文字灰盒**：进入游戏第一眼即为 72/28《极乐迪斯科》经典界面——左侧 `2048×1152` 厚涂油画故事场景、左下角奥德修斯油画肖像与体格/定神双槽、右侧深色油墨竖向胶卷栏与 8 大内心技能抽象油画肖像插嘴。
> - **完整可玩闭环**：开局 3 倾向预设选择 → 序章木马腹舱（5 热点 + 双人格吵架 + 首个红骰）→ 第 1 章独眼巨人洞穴（6 热点调查拿修正 + 拾取装备 + 白骰智取“无名 Outis” + 思维阁解锁）→ 第 1 章离岸甲板（5 热点 + 命运红骰 + Fail Forward 失控喊名分支 + 存档读档）。

### 1.0 并行前置基线（包工头先派单 1 个 Worker 快速落地，供 A/B/C/D 零冲突分叉）

| 状态 | ID | 轨道 | 任务名称 | 依赖 | 独占产出文件 | Skill | 预估 | 完成定义（DoD） |
| :-: | :-: | :-: | --- | :-: | --- | --- | :-: | --- |
| [x] | **T1.0** | Base | 初始化 v4 工程脚手架与冻结领域类型契约 | — | `package.json`、`vite.config.ts`、`tsconfig.json`、`vitest.config.ts`、`src/config/constants.ts`、`src/config/banned-words.ts`、`src/kernel/types.ts`、`src/state/storeContract.ts` | `game-docs` | 2h | 安装 React 18 / Vite 6 / Zustand 5 / Zod 3 / `inkjs` / Vitest；冻结 `types.ts`（Attribute/Skill/Check/Item/Thought/Scene/RunState）与 Store 接口签名，`npm run typecheck` 退出 0。 |

### 1.1 Track A：美术资产 Worker（独占 `assets-src/`、`public/images/`、`docs/CREDITS.md`）

| 状态 | ID | 轨道 | 任务名称 | 依赖 | 独占产出文件 | Skill | 预估 | 完成定义（DoD） |
| :-: | :-: | :-: | --- | :-: | --- | --- | :-: | --- |
| [x] | **T1.A1** | Track A | 撰写厚涂表现主义美术圣经与产出 3 张 Seed 标杆 | T1.0 | `assets-src/art-direction-brief.md`、`assets-src/asset-manifest.json`、`public/images/scenes/scene_01_cyclops_cave.webp`、`public/images/skills/skill_authority.webp`、`public/images/portraits/portrait_odysseus_war.webp` | `create-game-assets`、`nano-banana-pro` | 3h | 严格按架构 §6 构图与色系锁定 3 张 Seed（洞穴场景 2048×1152、权威抽象像 512×684、奥德修斯半身像 512×684），过 `asset_report.py` 尺寸与体积检查，杜绝文字/UI 杂物。 |
| [x] | **T1.A2** | Track A | 基于 Seed 批量产出 M1 其余 2 张主场景 + 7 张人格抽象肖像 | T1.A1 | `public/images/scenes/scene_00_trojan_horse.webp`、`scene_02_cliff_deck.webp`、`public/images/skills/skill_{halflife,rhetoric,logic,electrochem,endurance,inland,empathy}.webp` | `create-game-assets`、`nano-banana-pro` | 4h | 复用 Seed 风格锁生成剩余 2 场景（确保热点主体位置清晰分离）与 7 抽象人格肖像（严格锚定红/蓝/黄/紫四大属性色系），全部通过 `asset_report.py`。 |
| [x] | **T1.A3** | Track A | 产出 M1 4 张 NPC 肖像 + 4 枚透明器物油画并生成联系表 | T1.A2 | `public/images/portraits/npc_{philon,castor,elpenor,polyphemus}.webp`、`public/images/items/item_{flat_shield,blistered_oar,wineskin,olive_ring}.png`、`assets-src/previews/m1-sheet.png`、`docs/CREDITS.md` | `create-game-assets` | 3h | 4 枚器物通过 `--require-alpha` 真透明检测（严禁棋盘格假透明）；`build_preview_sheet.py` 生成 M1 全 20 张资产联系表供视觉一致性审核；`asset-manifest.json` 全部标 `technical_checks_passed: true` 并登记 `CREDITS.md`。 |

### 1.2 Track B：CRPG 内核与存档 Worker（独占 `src/kernel/`、`src/narrative/`、`src/state/`、`scripts/`）

| 状态 | ID | 轨道 | 任务名称 | 依赖 | 独占产出文件 | Skill | 预估 | 完成定义（DoD） |
| :-: | :-: | :-: | --- | :-: | --- | --- | :-: | --- |
| [x] | **T1.B1** | Track B | 实现 2d6 检定数学引擎与被动/白红检定内核 | T1.0 | `src/kernel/dice2d6.ts`、`checkEngine.ts`、`schema.ts` 及配套 Vitest 单测 | `dialogue-systems` | 4h | 实现精确 36 组合概率计算（3%~97%）、双 6 大成功 / 双 1 大失败 / `shattered` 碎骰、被动检定 `6 + Skill + Mod ≥ DC`、白骰失败锁定及技能升级/新线索自动解锁重骰逻辑；单测 100% 通过。 |
| [x] | **T1.B2** | Track B | 实现角色成长、体格/定神濒危、器物与思维阁内核 | T1.B1 | `src/kernel/characterEngine.ts`、`inventoryEngine.ts`、`thoughtEngine.ts`、`eventBus.ts` 及 Vitest 单测 | `dialogue-systems` | 4h | 实现 4 属性 8 技能有效值实时聚合（基础 + 装备 + 思维研究/内在化修正）、100 XP 升 1 点技能、体格/定神归零进入 3.5s 濒危抢救窗口与补给消费、思维阁 4 槽位按 4 轮对话步数完成内在化。 |
| [x] | **T1.B3** | Track B | 实现 `InkBridge`、Tag 解析器与 `gameController` | T1.B2 | `src/narrative/tagParser.ts`、`InkBridge.ts`、`src/kernel/gameController.ts` 及集成单测 | `dialogue-systems` | 5h | 完整解析架构 §4.3 全部白名单 Tag；实现 `#passive:` 自动拦截与跳过、点击 `#check:` 选项先执行 2d6 掷骰并回写 `last_check_passed`/`last_check_crit` 再推进 Ink、`#scene`/`#cam`/`#clue`/`#item`/`#thought`/`#vital`/`#xp` 全部幂等生效。 |
| [x] | **T1.B4** | Track B | 实现三层 Zustand Store、`.bak` 容灾存档与内容校验脚本 | T1.B3 | `src/state/store.ts`、`persistence.ts`、`checkpoints.ts`、`scripts/compile-ink.ts`、`scripts/lint-content.ts`、`scripts/verify-story.ts` + 存档单测 | `save-systems`、`dialogue-systems` | 5h | 1 自动槽 + 3 手动槽 + `.bak` 截断回退 + 版本迁移单测全绿；`compile:ink` 编译无报错；`lint:content` 校验 Zod Schema、场景热点→Ink Knot 引用完整性、资产路径存在性与东方禁词表。 |

### 1.3 Track C：极乐迪斯科 72/28 UI 与剧场 Worker（独占 `index.html`、`src/main.tsx`、`src/App.tsx`、`src/styles/`、`src/ui/`、`src/feel/`、`src/audio/`）

| 状态 | ID | 轨道 | 任务名称 | 依赖 | 独占产出文件 | Skill | 预估 | 完成定义（DoD） |
| :-: | :-: | :-: | --- | :-: | --- | --- | :-: | --- |
| [x] | **T1.C1** | Track C | 实现 72/28 极乐迪斯科骨架、标题开局预设屏与主题令牌 | T1.0 | `index.html`、`src/main.tsx`、`src/App.tsx`、`src/styles/tokens.css`、`layout.css`、`src/ui/shell/DiscoShell.tsx`、`src/ui/screens/TitleScreen.tsx` | `game-ui-ux` | 4h | 精准还原 72% 左侧舞台 + 28% 右侧深色油墨胶卷栏（`#121316`）+ 左上任务志 + 左下主角 HUD 占位；标题屏提供 3 套开局倾向预设（破城英雄/诡计船长/思乡凡人）预览 8 技能柱并开局；适配 1280×720 与 1920×1080 零溢出。 |
| [x] | **T1.C2** | Track C | 实现 2.5D 油画剧场、SVG 多边形热点（`Tab` 高亮）、镜头推镜与微粒层 | T1.C1 | `src/ui/stage/SceneStage.tsx`、`HotspotOverlay.tsx`、`ParticleLayer.tsx`、`SceneTransition.tsx` | `game-ui-ux`、`game-feel` | 6h | 1920×1080 SVG 热点与 16:9 油画像素零漂移绑定；按住 `Tab` 或点「扫描现场」亮起全场暖金描边与图标标签（区分对话/调查/前往/白骰解锁）；点击热点触发 450ms GPU 边界钳制推镜聚焦；Canvas 轻量渲染火星/烟尘/海浪粒子；油画暗场叠化切镜。 |
| [x] | **T1.C3** | Track C | 实现右侧深色竖向叙事胶卷栏、8 人格肖像插嘴卡与 2d6 双骰演出 | T1.C1 | `src/ui/tape/NarrativeTape.tsx`、`DialogueEntry.tsx`、`ChoiceList.tsx`、`DiceRollBanner.tsx`、`src/feel/diceAnimator.ts`、`traumaShake.ts` | `visual-novel`、`game-feel` | 6h | 深色竖流自动滚底、历史段落压暗、当前段落高亮；被动插嘴卡展示 3:4 人格油画肖像 + 属性色名牌 + `[技能·难度·成功]` 徽章；底部 `1~9` 快捷键选项带白/红检定胜率与悬停动态修正表；点击检定弹出双骰抛掷动画、震屏与大成功/大失败特效。 |
| [x] | **T1.C4** | Track C | 实现左下角主角 HUD、濒危抢救、角色/器物/思维阁三抽屉与 Web Audio 骨架 | T1.C3 | `src/ui/hud/ProtagonistHud.tsx`、`BottomActionBar.tsx`、`CharacterDrawer.tsx`、`InventoryDrawer.tsx`、`ThoughtCabinetDrawer.tsx`、`src/ui/screens/PauseSaveModal.tsx`、`CollapseDetourModal.tsx`、`src/audio/AudioEngine.ts`、`sfxSynth.ts` | `game-ui-ux`、`audio-design` | 6h | 左下角展示主角油画肖像、红/蓝体格定神格槽、归零 3.5s 濒危闪烁抢救按钮与 XP 进度；三个抽屉完整接入加点/穿脱/思维阁内在化；单 `AudioContext` 4 总线混音 + 合成骰声/点击/翻页/氛围海浪占位音频。 |

### 1.4 Track D：Ink 剧本与内容配置 Worker（独占 `src/story/`、`src/content/`）

| 状态 | ID | 轨道 | 任务名称 | 依赖 | 独占产出文件 | Skill | 预估 | 完成定义（DoD） |
| :-: | :-: | :-: | --- | :-: | --- | --- | :-: | --- |
| [x] | **T1.D1** | Track D | 编写 M1 基础 CRPG 数据表（技能/开局预设/器物/思维阁/检定/场景骨架） | T1.0 | `src/content/skills.json`、`archetypes.json`、`items.json`、`thoughts.json`、`checks.json`、`src/content/scenes/scene_{00_trojan_horse,01_cyclops_cave,02_cliff_deck}.json` | `dialogue-systems`、`game-docs` | 3h | 定义全部 8 技能、3 开局预设、M1 4 件器物、M1 3 个思维阁念头（《无名之身 Outis》《破城者的诅咒》《咽下的盐》+《失控的舌头》）、全部 M1 白/红检定及动态修正线索表、3 场景 16 处热区多边形初稿。 |
| [x] | **T1.D2** | Track D | 编写序章木马腹舱 + 第 1 章独眼巨人洞穴 Ink 剧本 | T1.D1 | `src/story/main.ink`、`m1_prologue_horse.ink`、`m1_ch1_cave.ink` | `dialogue-systems`、`visual-novel` | 6h | 完整覆盖木马 5 热点（含权威/共情双人格吵架与首个红骰 Fail Forward）与洞穴 6 热点（调查封洞巨石/踩扁盾牌/绵羊/烈酒拿修正 + 船员共情白骰 + 巨人“无名 Outis”诡辩白骰成败双线）；约 4,500 字，零东方禁词。 |
| [x] | **T1.D3** | Track D | 编写第 1 章离岸逃亡甲板 Ink 剧本与 M1 收尾汇总 | T1.D2 | `src/story/m1_ch1_deck.ink` | `dialogue-systems`、`visual-novel` | 4h | 完整覆盖甲板 5 热点（菲隆船桨/浪柱洞察/卡斯托/埃尔佩诺尔）与船头命运三选一（顺从喊真名 / 忍耐共情红骰含 Fail Forward 失控喊名 / 诡辩起号子红骰）；约 3,000 字，跑通 `compile:ink` 与 `lint:content` 零报错。 |

### 1.5 M1 合流、热点像素精校与实机验收（Gate G1）

| 状态 | ID | 轨道 | 任务名称 | 依赖 | 产出与验收范围 | Skill | 预估 | 完成定义（DoD） |
| :-: | :-: | :-: | --- | :-: | --- | --- | :-: | --- |
| [x] | **T1.Int1** | 合流 | 对照 3 张真实油画精校 16 处 SVG 热点多边形与推镜参数 | T1.A3, T1.D3 | 更新 `src/content/scenes/scene_00~02.json` | `game-ui-ux` | 2h | 逐张在 `1920×1080` 与 `1280×720` 下核对 16 处热区轮廓，确保按 `Tab` 高亮边缘精准贴合画面中的人物/器物且点击聚焦构图美观无裁切。 |
| [x] | **T1.Int2** | 合流 | 全链路联调、自动化门禁与实机浏览器截屏验收 | T1.B4, T1.C4, T1.Int1 | `npm run check:all` 全绿 + 关键界面实机截图报告 | `gstack`、`a11y-debugging` | 3h | 浏览器实机从标题页跑通木马→洞穴→甲板全流程：确认无控制台报错、无破图、`Tab` 高亮/2d6 掷骰/被动肖像插嘴/装备穿脱/思维阁内在化/刷新读档 100% 正常，呈交老板审阅 **Gate G1**。 |

**Gate G1 放行条件（老板亲自审阅）**：老板在真实浏览器里试玩 M1（序章 + 第 1 章全流程），确认厚涂油画故事画面、72/28 极乐迪斯科布局、`Tab` 探索、8 人格插嘴与 2d6 白红检定体验符合预期（`Keep`），再并行展开 M2！

---

## 2. M2：中段扩展——第 2~3 章（喀耳刻温水 + 冥界血坑与母亲）

> **并行切分与 M1 完全一致**（Track A 补资产 / Track B&C 补特色舞台演出 / Track D 写第 2~3 章剧本）：

| 状态 | ID | 轨道 | 任务名称 | 依赖 | 核心产出与 DoD | 预估 |
| :-: | :-: | :-: | --- | :-: | --- | :-: |
| [x] | **T2.A1** | Track A | 产出第 2~3 章 4 张油画场景 + 4 张 NPC 肖像 + 4 枚器物 | **G1** | `scene_03_circe_courtyard`、`scene_04_circe_banquet`、`scene_05_underworld_pit`、`scene_06_mother_mist`；NPC 肖像（喀耳刻、阿喀琉斯、安提克勒亚、特瑞西阿斯）；器物（黑根白花草、金杯、旧毛衣、黄金拐杖），全过 `asset_report.py`。 | 6h |
| [x] | **T2.BC1** | Track B+C | 实现第 2 章「再留一天」5 步温水篡改 & 第 3 章苍白冷雾与三次拥抱 | **G1** | 第 2 章留宿驱动油画琥珀滤镜逐层加深 + 任务志静默篡改 + 非凡躯技能临时减级；第 3 章母亲剪影随 3 次扑空淡化开裂 + 听完两件小事提前解锁目送选项。 | 6h |
| [x] | **T2.D1** | Track D | 编写第 2 章喀耳刻 + 第 3 章冥界完整 Ink 剧本与热点配置 | T2.A1, T2.BC1 | `ch2_circe.ink`、`ch3_underworld.ink` 及 4 场景 JSON、新增思维阁念头（《温柔乡的余温》《半截旧毛衣》《抓不住的灰》）；验证留宿 ≥2 阶段第 3 章必遇埃尔佩诺尔，否则遇阿伽门农；含《变猪》《快乐的猪》岔路回溯。 | 12h |
| [x] | **T2.Int** | 合流 | 1~3 章热点精校、全路径验证与 Gate G2 验收 | T2.D1 | `check:all` 全绿，1~3 章连贯实机通关无死锁。 | 3h |

---

## 3. M3：终章闭环——第 4~5 章（塞壬/海峡碎骰 + 伊塔卡老狗/拉弓/4 并列终局）

| 状态 | ID | 轨道 | 任务名称 | 依赖 | 核心产出与 DoD | 预估 |
| :-: | :-: | :-: | --- | :-: | --- | :-: |
| [x] | **T3.A1** | Track A | 产出第 4~5 章 5 张油画场景 + 5 张肖像 + 4 枚器物 | **G2** | `scene_07_siren_mast`、`scene_08_strait_scylla`、`scene_09_ithaca_gate`、`scene_10_ithaca_hall` 及独立全屏终幕 `scene_11_olive_bed_dawn`（实装 5 场景）；肖像（塞壬合像、安提诺俄斯、佩涅罗珀、老猎犬阿尔戈斯、乞丐态奥德修斯）；器物（桅杆麻绳、老舵手海图、角弓箭矢、橄榄木钥匙），全作 47/47 资产过 `asset_report.py`。 | 6h |
| [x] | **T3.BC1** | Track B+C | 实现 4.3“双 6 也碎骰”演出、4.4 HUD 碎裂、5.3 思维拉弓与 5.4 全 UI 卸载 | **G2** | 4.3 海峡传奇白骰触发 `shattered` 碎骰 WAAPI 动效与「此处无解。你不是神。」；4.4 漂流逐件隐去 HUD（不删底层数据）；5.4《归人》终局 2.5s 全 UI 淡出卸载仅留晨光油画与海风。 | 7h |
| [x] | **T3.D1** | Track D | 编写第 4~5 章完整 Ink 剧本与 4 个并列终局全文 | T3.A1, T3.BC1 | `m3_ch4_sirens.ink`、`m3_ch5_ithaca.ink`、`m3_endings.ink` 及 5 场景 JSON（含 `scene_11_olive_bed_dawn`）；塞壬动态读取已内在化思维；5.1 廊柱死角摸老狗；5.2 木凳回调红骰；4 个正式终局各 622~676 纯汉字且末句统一「这也是一种回家。」。 | 14h |
| [x] | **T3.Int** | 合流 | 三路合流、21 热点精校、无头 BFS 全结局可达与 Gate G3 验收 | T3.D1 | 5 场景 21 处热点双分辨率 0 裁切 0 重叠；`verify-story.ts` 断言 12 场景 56 热点零死锁、全部 4 正式终局与全部中途岔路 100% 可达；Vite `<StrictMode>` E2E 实机走查 `console.error = 0`、`pageerror = 0`。 | 4h |

---

## 4. M4：1.0 首发打磨与 itch.io 发布

| 状态 | ID | 任务名称 | 依赖 | 产出与 DoD | Skill | 预估 |
| :-: | :-: | --- | :-: | --- | --- | :-: |
| [x] | **T4.1** | 正式环境音景与交互 SFX 混音校准 | **G3** | 接入 5 章循环环境音 + 骰声/翻页/碎骰/濒危心跳/弓弦清鸣；总音频 < 8MB；`ffmpeg ebur128` 实测 `-24 LUFS (±2)`、真峰值 `≤ -1 dBTP`。 | `audio-design` | 5h |
| [x] | **T4.2** | 字体子集化、图片懒加载与性能优化 | T4.1 | `subset-fonts.py` 产出 Noto Serif/Sans SC 子集；按章预加载场景图（首屏仅加载标题+序章资产，控制首屏传输 < 4MB）。 | `itch-publish` | 3h |
| [x] | **T4.3** | Calm Mode、全键盘无障碍与多分辨率走查 | T4.2 | 纯键盘跑通全流程；Calm Mode 关闭震屏与高频粒子；`1280×720`、`1920×1080`、`2560×1080` 无裁切、热点零偏移。 | `a11y-debugging` | 4h |
| [x] | **T4.4** | `CREDITS.md` 终检与 itch.io `butler` 正式上线 | T4.3 | 全部 47 张图与音频均登记来源/许可证与 AI 披露；`butler validate ./dist` 退出 0；无痕窗口完整试玩后打 `v1.0.0` Tag（待老板终审签字）。 | `itch-publish`、`create-game-assets` | 3h |

---

## 5. 包工头即刻开工派单清单（M1 并发启动顺序）

1. **立刻启动 `T1.0`（1 名 Worker，约 2h）**：落盘脚手架与冻结 `src/kernel/types.ts` + `storeContract.ts`。
2. **`T1.0` 合并后，立刻 4 路并行拉起 Workers**：
   - **Worker A（美术资产）**：执行 `T1.A1 → T1.A2 → T1.A3`（先看 3 张 Seed 风格板，一致后批量出完 M1 全部 20 张图）。
   - **Worker B（CRPG 内核）**：执行 `T1.B1 → T1.B2 → T1.B3 → T1.B4`（2d6/被动/思维阁/InkBridge/容灾存档/校验脚本）。
   - **Worker C（极乐 UI & 剧场）**：执行 `T1.C1 → T1.C2 → T1.C3 → T1.C4`（72/28 骨架、SVG 热点+推镜+微粒、深色竖流+双骰动画、左下 HUD+三抽屉）。
   - **Worker D（叙事 & 内容）**：执行 `T1.D1 → T1.D2 → T1.D3`（序章木马 + 洞穴 + 甲板完整 Ink 剧本与数据表）。
3. **四路合流执行 `T1.Int1 → T1.Int2`**：对照 3 张实图精校 16 个热点多边形，浏览器实机录屏/截屏提交老板审阅 **Gate G1**。
