# 《奥德赛：无名之舟》项目文档索引

本目录用于归档《奥德赛：无名之舟》的设计圣经、技术架构方案、工程计划与历史评审记录。当前项目以 **v4.0（极乐迪斯科带故事画面 CRPG 范式）** 为唯一事实源（SSOT）。

## 当前生效文档（v4.0 SSOT）

| 路径 | 定位 | 说明 |
| --- | --- | --- |
| [design/odyssey-gdd-v4.md](./design/odyssey-gdd-v4.md) | **正式游戏设计文档（GDD v4.0）** | 立项与开发唯一设计基准：全面仿照《极乐迪斯科》72/28 带故事画面 CRPG 范式——11 张厚涂油画场景、`Tab` 热点探索、4 属性×8 技能人格抽象油画肖像被动插嘴、2d6 白红检定（Fail Forward）、左下角 HUD/器物/思维阁与 4 并列终局。 |
| [architecture/tech-architecture-v4.md](./architecture/tech-architecture-v4.md) | **技术架构方案（v4.0）** | 与 GDD v4.0 1:1 对齐的纯 Web CRPG 架构：72/28 界面、1920×1080 SVG 热点 + GPU 镜头推镜 + Canvas 微粒层、`inkjs` 与 2d6 内核契约、三层 `.bak` 容灾存档、M1 20 张厚涂油画规格与 4 路 Worker 文件隔离矩阵。 |
| [plans/task-plan-v4.md](./plans/task-plan-v4.md) | **工程任务拆解计划（Task Plan v4.0）** | 取消无画面纯文字 M0；M1 垂直切片按 4 路并行 Worker（A 美术 / B 内核 / C 极乐 UI / D 剧本）直接交付带真实厚涂场景与肖像的「序章木马腹舱 + 第一章独眼巨人洞穴与离岸甲板」可玩版本，及 M2~M4 完整路线图。 |

## 历史演进与评审归档（只读参考）

| 路径 | 定位 | 说明 |
| --- | --- | --- |
| [design/odyssey-gdd-v3.md](./design/odyssey-gdd-v3.md) | GDD v3.0（已废止） | 无画面纯文字书页连线方案（Gate G0 否决，由 v4.0 取代）。 |
| [architecture/tech-architecture-v3.md](./architecture/tech-architecture-v3.md) | 技术架构方案 v3.0（已废止） | 对应 v3 纯文字双栏架构（由 v4.0 取代）。 |
| [plans/task-plan-v3.md](./plans/task-plan-v3.md) | 工程任务拆解计划 v3.0（已废止） | 含纯文字 M0 白盒计划（由 v4.0 取代）。 |
| [design/odyssey-gdd-source.md](./design/odyssey-gdd-source.md) | v1.0 原始设计原稿（快照） | 早期 Google Doc 共创全稿，保留原始主题高光与剧本。 |
| [design/odyssey-gdd-source-v2.md](./design/odyssey-gdd-source-v2.md) | v2.1 审计与重制版 | 引入议席思想、证物推理与 6 结局探索。 |
| [design/odyssey-design-review.md](./design/odyssey-design-review.md) | 设计落地评审提案 | 收敛叙事节奏与单人可落地范围。 |
| [design/odyssey-versions-critique.md](./design/odyssey-versions-critique.md) | 跨版本对比评审 | 综合 v1 / v2.1 / Review 的历史评审记录。 |
| [plans/dev-plan-v1.md](./plans/dev-plan-v1.md) | 开发方案 v1.0（已废止） | 基于 v1 的自研 JSON 引擎旧方案。 |
| [reviews/dev-plan-v1-review.md](./reviews/dev-plan-v1-review.md) | v1.0 开发方案评审报告 | 记录了 v1 架构中的 P0/P1 隐患。 |

## 后续按里程碑补充

- `assets-src/art-direction-brief.md` 与 `assets-src/asset-manifest.json`：M1 阶段由 Track A 建立厚涂表现主义风格 Seed 标杆与全量资产台账（`create-game-assets`）。
- `docs/CREDITS.md`：M1 起随资产批次持续登记美术、音频、字体来源、许可证与 itch.io AI 披露记录（`create-game-assets` + `itch-publish`）。
