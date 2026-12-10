// 《奥德赛：无名之舟》v4.0 — M1 垂直切片主入口剧本
// 模块化组织：序章木马腹舱 + 第一章独眼巨人洞穴 + 第一章离岸逃亡甲板

// ============================================================================
// 运行时检定桥接变量（由 Track B InkBridge / gameController 写入）
// ============================================================================
VAR last_check_passed = false
VAR last_check_crit = "none"

// ============================================================================
// 跨幕核心叙事旗标（与 RunState.storyFlags 同步）
// ============================================================================
VAR shoutedName = false
VAR m1_deck_outcome = ""

// 序章 · 木马腹舱局部状态（防重入重复发奖）
VAR horse_fire_seen = false
VAR horse_inland_heard = false
VAR horse_castor_talked = false
VAR horse_philon_talked = false
VAR horse_elpenor_talked = false

// 第一章 · 独眼巨人洞穴局部状态
VAR cave_boulder_seen = false
VAR cave_shield_seen = false
VAR cave_shield_taken = false
VAR cave_sheep_seen = false
VAR cave_wine_taken = false
VAR cave_crew_calmed = false
VAR cave_outis_failed_once = false
VAR cave_escaped_by_outis = false

// 第一章 · 离岸逃亡甲板局部状态
VAR deck_philon_seen = false
VAR deck_oar_taken = false
VAR deck_splash_seen = false
VAR deck_castor_calmed = false
VAR deck_elpenor_seen = false

// ============================================================================
// 章节剧本模块引入
// ============================================================================
INCLUDE m1_prologue_horse.ink
INCLUDE m1_ch1_cave.ink
INCLUDE m1_ch1_deck.ink

// 开局直入序章木马腹舱
-> prologue_horse_entry
