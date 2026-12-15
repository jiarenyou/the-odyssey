// 《奥德赛：无名之舟》v4.0 — 0~5 章完整史诗闭环主入口剧本（M1 + M2 + M3）
// 模块化组织：序章木马腹舱 + 第一章独眼巨人 + 第二章喀耳刻 + 第三章冥界血坑 + 第四章塞壬与海峡 + 第五章伊塔卡与四大并列终局

// ============================================================================
// 外部引擎桥接函数声明（运行时由 Track B GameController 绑定覆盖，兜底函数在文末）
// ============================================================================
EXTERNAL thought_internalized(thoughtId)
EXTERNAL has_clue(clueId)
EXTERNAL has_item(itemId)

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

// 第四章 · 塞壬黑镜海与双海怪海峡全局状态
VAR sealed_attr = ""
VAR toldCrewTruth = false
VAR ch4_mast_bound = false
VAR ch4_rowers_seen = false
VAR ch4_mirror_read = false
VAR ch4_sirens_passed = false
VAR ch4_whirlpool_seen = false
VAR ch4_cliffs_seen = false
VAR ch4_philon_seen = false
VAR ch4_castor_steadied = false
VAR ch4_strait_shattered = false
VAR ch4_strait_resolved = false

// 第五章 · 伊塔卡无名乞丐与终幕状态
VAR greetedArgos = false
VAR ch5_gate_blind_spot = false
VAR ch5_gate_guards_passed = false
VAR ch5_argos_resolved = false
VAR ch5_argos_cold = false
VAR ch5_footstool_seen = false
VAR ch5_stool_resolved = false
VAR ch5_hall_bloodbath = false
VAR ch5_hall_brawl = false
VAR ch5_penelope_talked = false
VAR ch5_penelope_trusted = false
VAR ch5_bow_inspected = false
VAR ch5_bow_resolved = false
VAR ch5_hall_verdict = ""
VAR ch5_bed_window_seen = false
VAR ch5_bed_table_seen = false

// ============================================================================
// 章节剧本模块引入
// ============================================================================
INCLUDE m1_prologue_horse.ink
INCLUDE m1_ch1_cave.ink
INCLUDE m1_ch1_deck.ink
INCLUDE m2_ch2_circe.ink
INCLUDE m2_ch3_underworld.ink
INCLUDE m3_ch4_sirens.ink
INCLUDE m3_ch5_ithaca.ink
INCLUDE m3_endings.ink

// 开局直入序章木马腹舱
-> prologue_horse_entry

// ============================================================================
// 外部函数安全回退（供纯 inkjs 无头运行时兜底）
// ============================================================================
=== function thought_internalized(thoughtId) ===
~ return false

=== function has_clue(clueId) ===
~ return false

=== function has_item(itemId) ===
~ return false
