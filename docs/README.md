# 《奥德赛：无名之舟》项目文档索引

本目录用于归档《奥德赛：无名之舟》的设计圣经、技术架构方案、历史方案与评审记录。当前项目以 **v3.0** 为单一事实源（SSOT）。

## 当前生效文档（v3.0 SSOT）

| 路径 | 定位 | 说明 |
| --- | --- | --- |
| [design/odyssey-gdd-v3.md](./design/odyssey-gdd-v3.md) | **正式游戏设计文档（GDD v3.0）** | 立项与开发唯一设计基准：第五把椅子框架、三动词、三态心声、8 槽位跨章旗标、序章 + 五章蓝图、4 并列终局、资产与禁词红线、M0~M4 里程碑。 |
| [architecture/tech-architecture-v3.md](./architecture/tech-architecture-v3.md) | **技术架构方案（v3.0）** | 与 GDD v3.0 1:1 对齐的纯 Web 工程架构：`inkjs` + 纯 TS 议席内核双层桥接、版本化 `.bak` 容灾存档、五章舞台机制、单 AudioContext 混音、CI 门禁与 10 个本地 Skill 协同矩阵。 |
| [plans/task-plan-v3.md](./plans/task-plan-v3.md) | **工程任务拆解计划（Task Plan v3.0）** | 覆盖 M0 白盒验证 → Stitch 公用 UI 定调 → M1~M4 研发发布的 36 项可执行任务清单（含依赖、产出路径、Skill 绑定、工时与 Go/No-Go 门禁）。 |

## 历史演进与评审归档（只读参考）

| 路径 | 定位 | 说明 |
| --- | --- | --- |
| [design/odyssey-gdd-source.md](./design/odyssey-gdd-source.md) | v1.0 原始设计原稿（快照） | 早期 Google Doc 共创全稿，保留原始视觉规范与高光剧本。 |
| [design/odyssey-gdd-source-v2.md](./design/odyssey-gdd-source-v2.md) | v2.1 审计与重制版 | 引入议席思想、证物推理与 6 结局探索。 |
| [design/odyssey-design-review.md](./design/odyssey-design-review.md) | 设计落地评审提案 | 收敛叙事节奏与单人可落地范围。 |
| [design/odyssey-versions-critique.md](./design/odyssey-versions-critique.md) | 跨版本对比评审 | 综合 v1 / v2.1 / Review 形成 v3.0 决策依据。 |
| [plans/dev-plan-v1.md](./plans/dev-plan-v1.md) | 开发方案 v1.0（已废止） | 基于 v1 的自研 JSON 引擎旧方案，已被 `tech-architecture-v3.md` 取代。 |
| [reviews/dev-plan-v1-review.md](./reviews/dev-plan-v1-review.md) | v1.0 开发方案评审报告 | 记录了 v1 架构中的 P0/P1 隐患（全局 filter 坑、读档错位、倒计时冲突等），已在 v3.0 架构中全部规避。 |

## 后续按里程碑补充

- `prototypes/m0-council/BRIEF.md`：M0 白盒验证简报与盲测结论（`prototype-fast`）。
- `docs/CREDITS.md`：M4 阶段补齐美术、音频、字体许可证与 itch.io AI 披露记录（`create-game-assets` + `itch-publish`）。
