// 《奥德赛：无名之舟》v4.0 — 0~3 章连贯主入口剧本（M1 + M2）
// 模块化组织：序章木马腹舱 + 第一章独眼巨人洞穴与甲板 + 第二章喀耳刻之岛 + 第三章冥界血坑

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
VAR bitterClarity = false
VAR stayedLong = false
VAR gotSuitorsIntel = false
VAR letMotherGo = false
VAR circe_stay_stage = 0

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

// 第二章 · 喀耳刻之岛局部状态
VAR ch2_courtyard_pig_seen = false
VAR ch2_courtyard_moly_taken = false
VAR ch2_courtyard_crew_talked = false
VAR ch2_circe_exposed = false
VAR ch2_circe_sworn = false
VAR ch2_cup_taken = false
VAR ch2_banquet_hearth_seen = false
VAR ch2_banquet_elpenor_seen = false
VAR ch2_banquet_anchor_seen = false
VAR ch2_banquet_circe_talked = false
VAR ch2_banquet_suitors_asked = false
VAR ch2_banquet_anchor_persuaded = false

// 第三章 · 冥界血坑局部状态
VAR ch3_chill_shield_used = false
VAR ch3_pit_trench_seen = false
VAR ch3_pit_offering_taken = false
VAR ch3_pit_achilles_talked = false
VAR ch3_pit_achilles_replied = false
VAR ch3_pit_shade_talked = false
VAR ch3_pit_shade_resolved = false
VAR ch3_mother_reeds_seen = false
VAR ch3_mother_embrace_count = 0
VAR ch3_mother_heard_sweater = false
VAR ch3_mother_heard_father = false
VAR ch3_mother_resolved = false
VAR ch3_tiresias_talked = false
VAR ch3_tiresias_resolved = false

// ============================================================================
// 章节剧本模块引入
// ============================================================================
INCLUDE m1_prologue_horse.ink
INCLUDE m1_ch1_cave.ink
INCLUDE m1_ch1_deck.ink
INCLUDE m2_ch2_circe.ink
INCLUDE m2_ch3_underworld.ink

// 开局直入序章木马腹舱
-> prologue_horse_entry
