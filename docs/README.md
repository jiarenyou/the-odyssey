# 《奥德赛》项目文档索引

本目录用于归档《奥德赛》项目的游戏设计原稿、技术开发方案、评审记录及后续素材版权声明，作为仓库内的单一事实源（SSOT）。

## 目录结构

| 路径 | 定位 | 说明 |
| --- | --- | --- |
| [design/odyssey-gdd-source.md](./design/odyssey-gdd-source.md) | 原始设计圣经（快照） | 从 Google Doc《奥德赛游戏设计》拉取的完整共创记录、五关剧本大纲、视觉美学规范、状态机参数表与样板剧本。 |
| [design/odyssey-gdd-source-v2.md](./design/odyssey-gdd-source-v2.md) | **游戏设计文档 v2（审计 + 重制）** | 对 v1 的专业审计（12 项问题 + 证据）与重制设计：断言/证物推理循环、权重驱动的声音系统、五章蓝图、六结局、范围与验证计划。 |
| [plans/dev-plan-v1.md](./plans/dev-plan-v1.md) | 项目开发方案 v1.0 | 初版纯 Web 前端技术架构、剧本 Schema、状态机与业力系统、五关交互演出、分阶段路线图及本地 Skill 协同指南。 |
| [reviews/dev-plan-v1-review.md](./reviews/dev-plan-v1-review.md) | 开发方案 v1.0 评审报告 | 对照原始设计文档与 v1.0 开发方案完成的架构、数值、交互与排期评审（含 P0/P1/P2 问题清单与修复建议）。 |

## 后续规划文档（按阶段补充）

- `plans/dev-plan-v2.md`（或直接修订 `dev-plan.md`）：合并 v1.0 评审结论后的定稿开发方案。
- `design/branch-topology.md`：全五关节点与非最优选项分支兜底拓扑表（供 `validate-content.ts` 校验）。
- `CREDITS.md`：Phase 4 音频、字体与美术素材许可证及 AI 使用披露记录。
