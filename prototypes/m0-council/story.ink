// 《奥德赛：无名之舟》M0 白盒验证剧本（序章 + 1.1 洞穴献酒 + 1.2 离岸五桨）
// 严格遵守：单气泡 ≤ 45 字、零东方禁词、全行 #id/#spk 标签、循环节点使用粘性 +

VAR shoutedName = false
VAR fact_cave_trap = false
VAR fact_wave_cover = false
VAR ch1_1_probed = false
VAR war_state = "agitated"
VAR flesh_state = "clear"
VAR strategist_state = "clear"
VAR homecomer_state = "dormant"
VAR shards = 4
VAR stele_id = ""
VAR verdict_1_2 = ""

-> prologue_horse

=== prologue_horse ===
#stage:prologue_gold_btn #theme:prologue
漆黑木马腹中，松脂焦味裹着滚烫火气。 #id:p0_01 #spk:narrator
城墙外火光从木缝透入，青铜甲在胸口发烫。 #id:p0_02 #spk:narrator
“门外就是特洛伊。让他们把你的名字刻进灰里。” #id:p0_03 #spk:war

* [推开舱门，让特洛伊记住我的名字 #action:open_hatch #voice:war]
    -> prologue_deck

=== prologue_deck ===
#stage:prologue_deck #theme:aegean
火光炸裂，号角吞没城墙。一晃已是十年后。 #id:p1_01 #spk:narrator
风浪暂歇。老舵手菲隆把磨出血泡的旧桨递来。 #id:p1_02 #spk:narrator
“船长，浪平了，兄弟们还够力气划回伊塔卡。” #id:p1_03 #spk:philon
独臂老兵卡斯托擦着砸瘪的青铜盾，咧嘴一笑。 #id:p1_04 #spk:narrator
“靠这面盾，咱们还抢得过特洛伊那帮软骨头。” #id:p1_05 #spk:castor
年轻水手埃尔佩诺尔晃着酒囊：“回家先喝三大碗！” #id:p1_06 #spk:elpenor
“闻见了吗？酒囊甜得发暖，老骨头早该歇了。” #id:p1_07 #spk:flesh
“前头孤岛有羊群，也有生火黑烟。靠岸前留神。” #id:p1_08 #spk:strategist
“海风变咸了，像伊塔卡的冬天。” #id:p1_09 #spk:homecomer #style:whisper

* [驶向孤岛烟柱，进入 1.1 洞穴献酒 #action:enter_ch1_1]
    -> ch1_1_cave_wine

=== ch1_1_cave_wine ===
#stage:enter_issue:ch1_1_cave_wine #theme:aegean
~ war_state = "agitated"
~ flesh_state = "clear"
~ strategist_state = "clear"
~ homecomer_state = "dormant"
~ shards = 4
~ ch1_1_probed = false
~ fact_cave_trap = false
巨石死死封住洞口，羊膻味混着未冷的血腥。 #id:c11_01 #spk:narrator
独眼巨人波吕斐摩斯刚吞下两名船员，灌完烈酒。 #id:c11_02 #spk:narrator
“小虫子，报上名字，我赏你最后一个死。” #id:c11_03 #spk:polyphemus
“报出破城者之名，这头畜生自会畏惧。” #id:c11_04 #spk:war #assert:a_ch1_1_war
“把船上财宝全献给他，求他放我们走。” #id:c11_05 #spk:flesh #assert:a_ch1_1_flesh
“他独居深洞怕引来同类，假名就是陷阱。” #id:c11_06 #spk:strategist #assert:a_ch1_1_strat
-> ch1_1_verdict_hub

=== ch1_1_verdict_hub ===
+ [高呼真名：我乃破城者奥德修斯 #verdict:c11_shout #voice:war]
    巨人狂笑，一掌拍碎山岩，又抓起一名船员吞下。 #id:c11_sf1_01 #spk:narrator #softfail:true
    “破城者？在我洞里，你连块羊骨头都不如！” #id:c11_sf1_02 #spk:polyphemus
    “别逞强了！先用脚边的证物照穿这些妄言。” #id:c11_sf1_03 #spk:strategist
    -> ch1_1_verdict_hub

+ [献出船上财宝，哀求巨人放行 #verdict:c11_beg #voice:flesh]
    巨人一脚踢翻银盏，狞笑着又捏死一名船员。 #id:c11_sf2_01 #spk:narrator #softfail:true
    “你们和财宝都在我洞里，何须你来赏我！” #id:c11_sf2_02 #spk:polyphemus
    “看清洞角的残骸，他不认金银。先用证物照见。” #id:c11_sf2_03 #spk:strategist
    -> ch1_1_verdict_hub

+ {ch1_1_probed} [微笑举杯：“我叫无名（Outis）。” #verdict:c11_outis #voice:strategist #requires:ch1_1_probed]
    -> ch1_1_escape

=== ch1_1_escape ===
#stage:exit_issue:ch1_1_cave_wine #theme:aegean
巨人醉倒打鼾。你们削尖橄榄木桩，趁夜刺瞎独眼。 #id:c11_esc_01 #spk:narrator
“无名杀了我！”洞外巨人听罢大笑，无人前来救他。 #id:c11_esc_02 #spk:narrator
黎明时分，你们吊在公羊腹下逃出石洞，抢船入海。 #id:c11_esc_03 #spk:narrator
~ homecomer_state = "clear"
“喊出‘无名’那刻，十年青铜甲好像轻了一两。” #id:c11_esc_04 #spk:homecomer #style:whisper

* [拔锚离岸，进入 1.2 离岸五桨 #action:enter_ch1_2]
    -> ch1_2_five_oars

=== ch1_2_five_oars ===
#stage:enter_issue:ch1_2_five_oars #theme:aegean #frame:ember-pulse
~ war_state = "agitated"
~ fact_wave_cover = false
木桨切开黑水，悬崖在船尾缩成锯齿黑影。 #id:c12_01 #spk:narrator
磨盘大的礁石砸在船尾十步外，咸浪劈头浇下。 #id:c12_02 #spk:narrator
“滚吧！钻在羊肚皮底下逃命的——无名鼠辈！” #id:c12_03 #spk:polyphemus
“咽下这口气，弟兄们这辈子都瞧不起你。” #id:c12_04 #spk:war #assert:a_ch1_2_war
“威望也是武器，丢了名声回乡镇不住贵族。” #id:c12_05 #spk:strategist #assert:a_ch1_2_strat
“别再斗气了，下一块石头就要砸碎船尾！” #id:c12_06 #spk:flesh #assert:a_ch1_2_flesh
“再划五桨，风就会把他的声音吹散。” #id:c12_07 #spk:homecomer
-> ch1_2_verdict_hub

=== ch1_2_verdict_hub ===
+ [站上船头，高呼真名与头衔！ #verdict:verdict_shout #voice:war #style:temptation]
    ~ shoutedName = true
    ~ verdict_1_2 = "verdict_shout"
    ~ stele_id = "stele_true_name"
    -> ch1_2_after_shout

+ [闭嘴，低头把桨插进海水 #verdict:verdict_silent #voice:homecomer #opposes:war]
    ~ shoutedName = false
    ~ verdict_1_2 = "verdict_silent"
    ~ stele_id = "stele_outis"
    -> ch1_2_after_silent

+ {fact_wave_cover} [喊起船工号子，让吼声盖过咒骂 #verdict:verdict_chant #voice:flesh #requires:fact_wave_cover]
    ~ shoutedName = false
    ~ verdict_1_2 = "verdict_chant"
    ~ flesh_state = "agitated"
    ~ stele_id = "stele_chant"
    -> ch1_2_after_chant

=== ch1_2_after_shout ===
#stage:exit_issue:ch1_2_five_oars
你踩上船舷，迎浪吼出真名：“破城者奥德修斯！” #id:c12_a_01 #spk:odysseus
卡斯托高举青铜盾狂呼，全船呐喊燃起整整三秒。 #id:c12_a_02 #spk:narrator
三秒后海面骤黑。巨人向波塞冬报出你的真名降咒。 #id:c12_a_03 #spk:narrator
“痛快。可下一场风暴，会先劈碎你的定神陶片。” #id:c12_a_04 #spk:strategist
记忆碑刻成：〈真名〉（战神·冲动）。 #id:c12_a_05 #spk:narrator #stele:stele_true_name
-> ch1_end_summary

=== ch1_2_after_silent ===
#stage:exit_issue:ch1_2_five_oars
你咽回喉头铁锈味，低头把木桨狠狠插进黑水。 #id:c12_b_01 #spk:narrator
悬崖上的咒骂被风撕碎，甲板陷入湿冷的沉默。 #id:c12_b_02 #spk:narrator
菲隆朝海里吐口血沫：“十年前的船长绝不忍这口气。” #id:c12_b_03 #spk:philon
“没人鼓掌。可船尾完好，风正把我们推向北面。” #id:c12_b_04 #spk:homecomer
记忆碑刻成：〈无名〉（归人·克制）。 #id:c12_b_05 #spk:narrator #stele:stele_outis
-> ch1_end_summary

=== ch1_2_after_chant ===
#stage:exit_issue:ch1_2_five_oars
你拍响船舷起调：“划啊，伙计们，甩开这片黑崖！” #id:c12_c_01 #spk:odysseus
全船号子炸响，借着三丈浪柱盖过巨人的咒骂。 #id:c12_c_02 #spk:narrator
埃尔佩诺尔笑得满脸浪花，弟兄们的脊背重新挺直。 #id:c12_c_03 #spk:narrator
“痛快！活着就该这样，下一站咱们找杯好酒！” #id:c12_c_04 #spk:flesh
记忆碑刻成：〈号子〉（凡躯·克制）。 #id:c12_c_05 #spk:narrator #stele:stele_chant
-> ch1_end_summary

=== ch1_end_summary ===
#stage:ending_summary
第一章白盒体验结束。你的裁决已写入跨章状态。 #id:c1_end_01 #spk:narrator
-> END

// ===== 照见成功反馈 Stitch（由运行时按 issues.json 索引读取） =====

=== ch1_1_react ===
= refute_war
盾面凹进半掌深，破城者的名号吓不住山岩。 #id:r11_war_01 #spk:narrator
“……行。这头独眼畜生不认特洛伊的规矩。” #id:r11_war_02 #spk:war
-> END

= refute_flesh
洞角碎骨还沾着血，他吃饱了还要抓活人。 #id:r11_flesh_01 #spk:narrator
“……你说得对，金银塞不满他的胃口。” #id:r11_flesh_02 #spk:flesh
-> END

= confirm_strat
封洞巨石重如山崖，唯独巨人自己能移开它。 #id:r11_strat_01 #spk:narrator
“这就对了。留他活口推石，再用假名堵死呼救。” #id:r11_strat_02 #spk:strategist
-> END

=== ch1_2_react ===
= refute_war
菲隆掌心血泡浸透桨柄，他只在乎划出射程。 #id:r12_war_01 #spk:narrator
“……哼。他们确实更想活着见到自家炉火。” #id:r12_war_02 #spk:war
-> END

= refute_strat
特洛伊旧盾被踩得扁平，刚才连石头都挡不住。 #id:r12_strat_01 #spk:narrator
“……算你眼尖。死人的威望，确实镇不住活人。” #id:r12_strat_02 #spk:strategist
-> END

= confirm_flesh
三丈浪柱砸在船尾十步外，轰鸣盖过了半片海面。 #id:r12_flesh_01 #spk:narrator
“就是现在！借着浪声起号子，把他的话全压下去！” #id:r12_flesh_02 #spk:flesh
-> END
