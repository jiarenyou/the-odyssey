// ============================================================================
// 第四章 · 铁律与边界（塞壬黑镜海 scene_07_siren_mast + 斯库拉海峡 scene_08_strait_scylla）
// 核心机制：
//   4.1 主桅立誓封口（#seal_attr:<ares|metis|soma|nostos> + item_mast_rope + th_wax_oath）
//   4.2 塞壬记忆攻心（动态读取 thought_internalized 与跨章旗标 + #detour:white_bone_reef）
//   4.3 双海怪海峡（chk_strait_impossible_chart 双 6 也碎骰 -> “此处无解。你不是神。” + th_mortal_boundary）
//       隐瞒线 vs 坦白并肩线（老舵手菲隆撞开你替死 + item_philon_chart）vs 冲向漩涡（#detour:all_knowing_hubris）
//   4.4 九日漂流（#hud_shatter:1 -> 2 -> 3 逐级剥落 HUD，冲上伊塔卡海滩）
// ============================================================================

=== ch4_siren_entry ===
原本鼓满亚麻帆的顺风在一息之间断得干干净净。爱琴海在船头前方突然停止了起伏，摊成一面漆黑、沉重、映得出云影裂纹的青铜古镜。 #id:c4_siren_e01 #spk:narrator #scene:scene_07_siren_mast #amb:amb_storm_sea #circe_stage:0 #corrupt_objective:clear #objective:在主桅立誓封口并给船员塞上蜂蜡，扛过塞壬黑镜海的记忆攻心 #checkpoint:ch4_siren_start
船帆软塌塌垂了下来，拍打松木桅杆的声响竟像某种沉闷的丧钟。百步之外的灰白水雾里，几座堆满晒干腿骨与碎船肋的荒礁静静浮出黑水。 #id:c4_siren_e02 #spk:narrator
老舵手菲隆一把抓起甲板木钵里晒软的蜜黄蜂蜡，用力掰成手指粗的蜡团塞进双耳，冲你嘶哑喊了最后一句话：“船长！把你绑死之前，先把你脑子里最管不住的那张嘴封上——过了这片海，咱们可听不见你喊停！” #id:c4_siren_e03 #spk:philon
{ not stayedLong:
    年轻水手埃尔佩诺尔脸色发白地把蜂蜡往耳孔里使劲按紧，手里的船桨微微打颤，却依然死死盯着菲隆的肩背等着起拍。 #id:c4_siren_e04a #spk:narrator
- else:
    右舷三号桨位空了一截，旧麻绳还松松系在桨架上。卡斯托默不作声地把那支空桨收进舱底，替自己塞实了双耳。 #id:c4_siren_e04b #spk:narrator
}
远方白骨礁上还未响起清唱，你的太阳穴却已经发紧——像是有什么极柔软、极熟悉的声音正贴着你的耳骨试探门缝。 #id:c4_siren_e05 #spk:inland #passive:inland:6
按住 Tab 扫视整块甲板。直面右上方白骨礁上的塞壬幻影之前，你必须先去中央主桅绑紧麻绳并立誓封口，也可以先查看划桨的船员与船舷下的黑镜水面。 #id:c4_siren_e06 #spk:system
-> DONE

// ----------------------------------------------------------------------------
// 塞壬海热点 1：中央粗麻绳主桅与蜂蜡木钵（4.1 立誓封口 + item_mast_rope + th_wax_oath）
// ----------------------------------------------------------------------------
=== ch4_siren_hs_mast ===
粗糙的松木主桅直插铅灰天穹，脚边木钵里还剩半块被掌心捂热的淡黄蜂蜡，几卷浸透海盐与焦油的粗麻缆绳正盘在桅杆底座旁。 #id:c4_mast_01 #spk:narrator #cam:hs_siren_mast
{ not ch4_mast_bound:
    你把后背重重贴上冰凉粗糙的桅杆木纹。菲隆与卡斯托默不作声走上前，拿指头粗的粗麻绳绕过你的双肘、胸肋与小腿，一圈接一圈死命收紧！麻绳粗糙的毛刺立刻咬进旧伤，勒出一串火辣辣的血印。 #id:c4_mast_02 #spk:narrator #item:give:item_mast_rope #thought:unlock:th_wax_oath #clue:clue_siren_mast_oath #xp:15 #sfx:item_pickup
    绑上麻绳之前，你用拇指在湿润的蜂蜡上按出深印，向全船比划出铁打的手势：待会儿不论我如何哀求、威胁、甚至破口大骂，你们只管把绳结再拉紧一寸，绝不准给我松绑！ #id:c4_mast_03 #spk:narrator
    绑住手脚容易，可塞壬唱进来的不是海风，是你脑子里自己养大的回音。趁着歌声还没彻底灌满耳廓，你必须亲手拿誓言封住四大心声中的一门——哪一门被封死，塞壬就撬不开它对应的旧伤口；可这门气力在冲出海峡前，也会随之暂时沉寂。 #id:c4_mast_04 #spk:logic #passive:logic:6
    选吧，船长。没有白捡的便宜——你最信不过哪一个自己，就先给哪一个戴上铁嘴套。 #id:c4_mast_05 #spk:endurance #passive:endurance:6

    + [立誓封口【战神】——锁死王者傲气与嗜血冲动，不准荣辱诱我跳海]
        ~ sealed_attr = "ares"
        ~ ch4_mast_bound = true
        你猛咬一下舌尖，把特洛伊破城者的架子与咆哮一并死死按进胸底深锁。青铜头盔般的炽热躁动骤然哑火，甲板上的风骤然冷了一截。 #id:c4_seal_ares #spk:narrator #seal_attr:ares #flag:sealedAttr:ares #xp:15 #cam:reset
        哼……行啊，船长。把刀鞘锁死了，待会儿冲进海峡碰到硬茬时，别怪我不替你先拔剑！ #id:c4_seal_ares_v #spk:authority #passive:authority:6
        -> DONE
    + [立誓封口【谋士】——锁死全知自负与算计杂念，不准求知欲诱我靠岸]
        ~ sealed_attr = "metis"
        ~ ch4_mast_bound = true
        你闭上眼，强行掐断脑子里永不停歇的推演与盘算。塞壬号称知晓大地万事，可你亲手把那双总想拆解一切谜题的冷眼蒙上了黑布。 #id:c4_seal_metis #spk:narrator #seal_attr:metis #flag:sealedAttr:metis #xp:15 #cam:reset
        你竟真舍得把这颗救过全船十次命的脑子按进黑暗里？好吧——但愿前面没有需要算计的死局。 #id:c4_seal_metis_v #spk:logic #passive:logic:6
        -> DONE
    + [立誓封口【凡躯】——锁死倦意贪欢与肉身痛嚎，不准软弱诱我松绳]
        ~ sealed_attr = "soma"
        ~ ch4_mast_bound = true
        你收紧腰腹肌肉，生生把骨缝里的酸痛、饥渴与对温床蜜酒的怀念压成一块没有知觉的冷礁。手腕上麻绳勒出的血痕似乎也不再那么烧人了。 #id:c4_seal_soma #spk:narrator #seal_attr:soma #flag:sealedAttr:soma #xp:15 #cam:reset
        哈，又拿这具破皮囊当石头使唤。封吧封吧，等会儿连船员发抖的喘息都感受不到时，你可别喊冷。 #id:c4_seal_soma_v #spk:electrochem #passive:electrochem:6
        -> DONE
    + [立誓封口【归人】——锁死思念亡魂与旧梦回响，不准柔情诱我回头]
        ~ sealed_attr = "nostos"
        ~ ch4_mast_bound = true
        你把母亲的旧毛衣、伊塔卡的晚风与所有不舍得松开的面孔统统收进铁匣，亲手扣上冰凉锁舌。胸口空了一大块，却再没半点潮湿水汽能透进来。 #id:c4_seal_nostos #spk:narrator #seal_attr:nostos #flag:sealedAttr:nostos #xp:15 #cam:reset
        ……连我也一起锁起来了吗？好。等你穿过白骨礁，记得把钥匙找回来。 #id:c4_seal_nostos_v #spk:empathy #passive:empathy:6
        -> DONE
- else:
    浸蜡的粗麻绳把你的双臂与肋骨牢牢钉在松木主桅上，绳结打得死紧，每一寸木纹都在随着黑船缓慢前行微微发颤。 #id:c4_mast_bound_rep #spk:narrator
    {
    - sealed_attr == "ares":
        你的【战神】誓言仍像冰水般压着胸口傲气；主桅已稳，只差直面右上方白骨礁上的塞壬幻影。 #id:c4_mast_r_ares #spk:system #cam:reset
    - sealed_attr == "metis":
        你的【谋士】誓言已蒙住过度推演的躁动；主桅已稳，只差直面右上方白骨礁上的塞壬幻影。 #id:c4_mast_r_metis #spk:system #cam:reset
    - sealed_attr == "soma":
        你的【凡躯】誓言已锁住贪欢与倦意；主桅已稳，只差直面右上方白骨礁上的塞壬幻影。 #id:c4_mast_r_soma #spk:system #cam:reset
    - else:
        你的【归人】誓言已暂且封存思念柔情；主桅已稳，只差直面右上方白骨礁上的塞壬幻影。 #id:c4_mast_r_nostos #spk:system #cam:reset
    }
    -> DONE
}

// ----------------------------------------------------------------------------
// 塞壬海热点 2：左下耳塞蜂蜡机械划桨的菲隆与卡斯托（线索 clue_siren_rowers_wax + 定神补给）
// ----------------------------------------------------------------------------
=== ch4_siren_hs_rowers ===
船舱左下方，老舵手菲隆与独臂老兵卡斯托并肩坐在湿滑的桨凳上。两人耳孔里塞满淡黄厚实的蜂蜡，连一丝多余的表情都没有，只盯着船头铅灰海面，一下接一下机械地推拉白蜡木桨。 #id:c4_row_01 #spk:narrator #cam:hs_siren_rowers
木桨切开黑镜般的水面，竟连半点清脆浪花也没溅起来，只翻出一圈圈沉闷迟缓的墨纹。 #id:c4_row_02 #spk:narrator
{ not ch4_rowers_seen:
    ~ ch4_rowers_seen = true
    你冲他们试着咳嗽了一声。菲隆连眼皮都没抬一下，唯有卡斯托余光扫见你腰间绳结略松，立刻腾出独臂把那股粗麻绳又狠狠拽紧半圈，顺手把一小包用油布裹好的盐渍橄榄叶塞进你领口提神。 #id:c4_row_03 #spk:narrator #clue:clue_siren_rowers_wax #supply:give:morale:1 #xp:10
    看清了吧——此刻整条船上，聋子才是最安全的人。他们听不见白骨礁上的靡靡之音，只认你刚才用血手印立下的死规矩。 #id:c4_row_04 #spk:logic #passive:logic:6
    你甚至没法责怪卡斯托勒得太狠。那双满是旧疤的手把你捆成一捆柴火，恰恰是因为他们还信得过那个清醒时的船长。 #id:c4_row_05 #spk:empathy #passive:empathy:8
    有他们在底下咬牙划桨，只要你自己别疯到挣断腕骨，黑船总能一寸一寸把你拖出这片死海。 #id:c4_row_06 #spk:endurance #passive:endurance:8
- else:
    菲隆与卡斯托仍在无声划桨。两对宽厚的脊背一起一伏，像两堵替你挡住深渊的旧城墙。 #id:c4_row_07 #spk:narrator
}
+ [向无声划桨的老伙计们轻轻颔首，收回视线]
    木桨沉重划过黑水，船身稳稳往前挪动了一丈。 #id:c4_row_exit #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 塞壬海热点 3：右下黑曜石镜面静水（白骰 chk_siren_mirror_read -> clue_siren_mirror_flaw）
// ----------------------------------------------------------------------------
=== ch4_siren_hs_mirror_water ===
右舷下方，死寂的海水黑得像一块刚磨光的黑曜石镜面。你低头望去，水面清晰映出你缠满麻绳的肩背、发青的眼窝，以及水底隐约交错的惨白沉船龙骨。 #id:c4_mir_01 #spk:narrator #cam:hs_siren_mirror_water
奇怪的是，远处白骨礁明明还未见有人张口，那黑镜般的水面却正以极细密的频率轻轻震颤，把你自己的喘息声放大成一缕若有似无的幽怨回音。 #id:c4_mir_02 #spk:narrator

+ { not ch4_mirror_read } [凝视黑曜石镜面静水，从扭曲倒影里辨出塞壬歌声的暗潮漏洞 #check:white:chk_siren_mirror_read]
    { last_check_passed:
        -> ch4_siren_mirror_ok
    - else:
        -> ch4_siren_mirror_fail
    }
+ [移开视线，别让漆黑水影吸走神智]
    你闭眼深吸一口冷咸空气，把目光从黑水里硬拽回甲板。 #id:c4_mir_exit #spk:narrator #cam:reset
    -> DONE

=== ch4_siren_mirror_ok ===
~ ch4_mirror_read = true
你死死盯住黑镜里不断扭曲的涟漪，忽然看穿了整片死海最阴损的把戏！ #id:c4_mir_ok_01 #spk:inland #passive:inland:6 #clue:clue_siren_mirror_flaw #xp:20
塞壬根本不是什么无所不知的神明——这片死镜海面就像一只巨大的青铜共鸣碗，把水手心底早已裂开的旧伤口与悔恨映成回声，再原封不动地唱回你耳朵里！她们唱出来的每一个字，其实都是你自己在夜里偷偷念过的怨词。 #id:c4_mir_ok_02 #spk:logic #passive:logic:6
看破了这层把戏，那股贴着后颈爬上来的寒意顿时矮了半截。待会儿她们再开口直戳你痛处时，你至少知道——你不是在和全知妖禽对抗，而是在和自己未曾放下的影子对峙。 #id:c4_mir_ok_03 #spk:narrator #cam:reset
-> DONE

=== ch4_siren_mirror_fail ===
你越是死盯着黑曜石水面，水底那张憔悴的倒影就越像在冲你露出疲惫的冷笑，连带着你自己的呼吸也跟着乱了节拍。 #id:c4_mir_fail_01 #spk:narrator #vital:morale:-1
别硬盯了！去看看左下角耳塞蜂蜡的船员，或者先在主桅绑稳麻绳、握紧先知的黄金木杖再回头看水。 #id:c4_mir_fail_02 #spk:logic #passive:logic:6
你晃了晃发沉的脑袋，暂时收回视线。 #id:c4_mir_fail_03 #spk:narrator #cam:reset
-> DONE

// ----------------------------------------------------------------------------
// 塞壬海热点 4：右上白骨荒礁与塞壬羽翼幻影（4.2 动态记忆攻心 + #detour:white_bone_reef）
// ----------------------------------------------------------------------------
=== ch4_siren_hs_phantoms ===
{ not ch4_mast_bound:
    远方白骨荒礁间忽然升起一阵令头皮发麻的细微和声。你刚想迈步扶住右舷细听，脚下的菲隆已脸色铁青地一把拽住你的衣摆，死命指着中央主桅！ #id:c4_sir_need_mast #spk:narrator #cam:hs_siren_phantoms
    连麻绳都没绑、誓言都没立就敢硬听塞壬的歌？你想替礁石添一副新骸骨吗！先去中央主桅绑紧粗麻绳并立誓封口！ #id:c4_sir_need_mast_2 #spk:endurance #passive:endurance:6 #cam:reset
    -> DONE
}
黑船缓缓滑近白骨荒礁的阴影。浓雾散开一线，几道生着苍白海鸟羽翼、却长着素净女子面庞的模糊剪影伏在晒白的船骨堆上。 #id:c4_sir_01 #spk:narrator #cam:hs_siren_phantoms #sfx:ghost_whisper
她们甚至没有唱那些传闻中甜腻的俗调。三道清越、空灵、直接绕过耳廓钻进骨髓的合声贴着黑镜海面滑过来——每一个音节，都精准咬住了你一路走来最隐秘的旧痂。 #id:c4_sir_02 #spk:narrator

// --- 第一重攻心：战神/谋士（特洛伊真名与无名之身） ---
{
- thought_internalized("th_city_breaker_curse") or thought_internalized("th_unruly_tongue") or shoutedName:
    “来吧，光辉的奥德修斯，特洛伊的破城者呀——你曾在悬崖下怒吼真名，换来半船血浪，如今却像一条待宰的鱼一样被绑在朽木上。靠岸吧，白骨礁上有人记得你每一场胜仗，我们把被海神偷走的王冠亲手戴回你头顶……” #id:c4_sir_v1_pride #spk:sirens
- thought_internalized("th_outis") or thought_internalized("th_swallowed_salt"):
    “多可怜的‘无名’呀……你吞下独眼巨人的唾沫，咽干爱琴海的苦盐，把自己磨成一团谁也不必记住的影子。靠岸吧，只要听完这一曲，全希腊都会重新高声传唱你的真名，再不用低着头装作鼠辈……” #id:c4_sir_v1_outis #spk:sirens
- else:
    “多谋的船长呀，你以为躲在假名背后就能瞒过诸神？靠岸来吧，我们知晓特洛伊城下每一场未了的战局，知晓大地尽头所有你没算透的机关……” #id:c4_sir_v1_default #spk:sirens
}
{ sealed_attr == "ares" or sealed_attr == "metis":
    歌声狠狠撞在你的心口，却像铁钉撞上了提前铸死的冷铁门！你在主桅前立下的封口重誓轰然生效，把那股勾起傲气与算计的毒音死死挡在了门外！ #id:c4_sir_v1_blocked #spk:endurance #passive:endurance:6
- else:
    那句唱词像一把细针，顺着耳蜗狠狠挑开你最不想承认的不甘！手腕的麻绳瞬间被你挣得咯吱作响，一股酸痛直冲额角。 #id:c4_sir_v1_hit #spk:narrator #vital:morale:-1 #feel:shake:light
}

// --- 第二重攻心：凡躯（喀耳刻温水与肉身倦意） ---
{
- thought_internalized("th_warm_nest") or stayedLong:
    “你身上还沾着艾艾亚岛蜂蜜酒的余温呢，疲惫的旅人……何必再啃发霉的麦饼、让粗盐啃烂指骨？停下桨吧，沙洲后头有烤得滚烫的松木火盆，有不会摔死少年的长夜，睡下去就再也不会醒来受苦了……” #id:c4_sir_v2_warm #spk:sirens
- else:
    “看看你那双磨出血泡、结满厚痂的掌心吧……十年战争，又添几年黑海风浪。肉身不是青铜铸的，何苦为了座穷酸石头岛把骨头熬干？靠岸歇一晚吧，只歇一晚……” #id:c4_sir_v2_tired #spk:sirens
}
{ sealed_attr == "soma":
    你提前锁死了【凡躯】的哀嚎。那股勾人沉睡的蜜糖音调滑过皮肤，却找不到半寸发软的缝隙，只能无功而返。 #id:c4_sir_v2_blocked #spk:endurance #passive:endurance:6
- else:
    一阵排山倒海的倦意猛地压上你的膝盖，好似连呼吸都成了一种徒劳的苦役。你的脊背重重滑靠在主桅上。 #id:c4_sir_v2_hit #spk:narrator #vital:morale:-1
}

// --- 第三重攻心：归人（母亲安提克勒亚与失去的岁月） ---
{
- thought_internalized("th_half_sweater") or letMotherGo:
    “你在冥河边乖乖松开了手，可你心里真的甘心吗？靠岸吧，孩子——白雾深处那件没织完的暗红毛衣还暖着，只要你迈下船舷，就能再听母亲唤你一声乳名，把错过的所有冬天全都补回来……” #id:c4_sir_v3_sweater #spk:sirens
- thought_internalized("th_ungraspable_ash") or (ch3_mother_resolved and not letMotherGo):
    “你指缝里那捧抓碎的冷灰，至今还冻得你夜里睡不着觉吧？来吧，黑镜海能把碎掉的影子重新拼圆——只要停船，你就能再抱住她一次，这一次绝不会扑空……” #id:c4_sir_v3_ash #spk:sirens
- else:
    “二十年了，佩涅罗珀连你的眉眼都快记不清，老父早已被海风吹弯了腰。回去也只剩满屋陌生人——不如留在歌声里，留住你记忆里那座永远年轻的伊塔卡……” #id:c4_sir_v3_home #spk:sirens
}
{ sealed_attr == "nostos":
    你亲手锁进铁匣里的【归人】思念纹丝未动。哪怕嗓音酷似母亲低语，你的眼眶也干冷得没有落下一滴水。 #id:c4_sir_v3_blocked #spk:inland #passive:inland:6
- else:
    你的喉咙彻底失声了。眼泪滚烫地砸在粗糙麻绳上，脚底板不受控制地发力往前蹬，只想立刻扑向那片惨白的礁石堆！ #id:c4_sir_v3_hit #spk:narrator #vital:morale:-1 #feel:shake:light
}

三重合声在黑镜海面上汇成一道透明漩涡，将你的理智一点点往礁石边拖拽。耳塞蜂蜡的菲隆与卡斯托根本听不见歌声，只见你面色青紫、青筋暴起，便死命加快了划桨节拍。 #id:c4_sir_peak #spk:narrator

+ [死咬麻绳勒出的血味，扛住塞壬直刺记忆缝隙的合声 #check:red:chk_siren_endure_song]
    { last_check_passed:
        -> ch4_siren_endure_ok
    - else:
        -> ch4_siren_endure_fail
    }
+ [彻底屈服！扯裂喉咙向船员嘶吼“松开绳索！靠上白骨礁！”]
    -> ch4_detour_white_bone_reef
+ [屏住最后一口气，先稳住呼吸再环顾甲板]
    你把下巴死死抵在胸骨上，暂时压下翻涌的杂念。 #id:c4_sir_pause #spk:narrator #cam:reset
    -> DONE

=== ch4_siren_endure_ok ===
~ ch4_sirens_passed = true
你把干裂的嘴唇咬破，任由咸腥的铁锈血味在舌尖炸开，冲淡了那缕甜得发疯的旧梦回音！ #id:c4_sir_ok_01 #spk:narrator #xp:30
“唱吧……”你抵着松木主桅，从牙缝里挤出沙哑的笑声，“你们唱的全是真的——我傲慢过，我贪睡过，我没赶上母亲最后一面。可那是我的伤疤，不是你们用来钓鱼的饵！” #id:c4_sir_ok_02 #spk:odysseus
三十桨急水之后，白骨荒礁的惨白轮廓终于被甩进了船尾浓雾。那缕几乎把人魂魄抽空的歌声渐渐细成一线，最终断在骤然卷起的冷海风里。 #id:c4_sir_ok_03 #spk:narrator
菲隆看准了风向恢复，一把抠出耳中蜂蜡，抓起小刀飞快割断你腕上浸透血迹的麻绳。你脱力跪在甲板上剧烈喘息，可眼睛亮得惊人。 #id:c4_sir_ok_04 #spk:narrator
还没来得及庆幸，前方海面陡然传来地裂般的沉闷轰鸣——两座刀削般的漆黑峭壁正夹出一条烟雾腾腾的窄海峡。 #id:c4_sir_ok_05 #spk:narrator #cam:reset
-> ch4_strait_entry

=== ch4_siren_endure_fail ===
~ ch4_sirens_passed = true
塞壬最后的合声像一把烧红的钩子狠狠拽住了你的喉骨！你疯了似的撞向主桅，双腕在粗麻绳里磨得血肉模糊，嘶哑破音地冲甲板咆哮：“松绑！给我松绑！我是伊塔卡之王，我命令你们掉头靠岸！” #id:c4_sir_fail_01 #spk:odysseus #vital:health:-1 #feel:shake:medium #xp:20
可菲隆与卡斯托耳中塞满厚蜡，连你半个字都没听见。卡斯托只冷着脸看你发疯，反手抓起一条备用麻绳把你的双肩又多死捆了两圈，回身吼着号子催动全船拼命加速！ #id:c4_sir_fail_02 #spk:narrator
你像一头落网的野兽在主桅上嘶吼到彻底失声，直到白骨礁终于退成天边一线白影、黑风重新灌满船帆。菲隆抠出蜂蜡替你割断绳索时，你瘫倒在湿滑甲板上，满手鲜血，羞耻与庆幸在胸口绞成一团。 #id:c4_sir_fail_03 #spk:narrator
幸亏你提前替清醒时的自己打好了死结。否则今天这艘船，早就折在你的“王者命令”里了。 #id:c4_sir_fail_04 #spk:logic #passive:logic:6
前方黑岩峭壁的怒涛轰鸣已扑面而来，你抹了一把脸上冷汗，摇摇晃晃站起身。 #id:c4_sir_fail_05 #spk:narrator #cam:reset
-> ch4_strait_entry

// --- 可回溯岔路 4.2：《白骨礁》（#detour:white_bone_reef） ---
=== ch4_detour_white_bone_reef ===
你拼着肩胛脱臼的剧痛硬生生扯松了一截滑扣，翻身扑倒在最近一名桨手身旁，一把抠出他耳中蜂蜡，双目赤红地怒吼：“右满舵！靠上白骨礁——那是我的母亲与伊塔卡在唤我！” #id:c4_reef_01 #spk:odysseus #feel:shake:heavy
桨手听见你的狂喊，又顺着你的手指望向雾中那群张开羽翼的身影，瞬间丢掉了手里船桨。下一息，黑船龙骨狠狠撞上了锋利如锯齿的惨白暗礁！ #id:c4_reef_02 #spk:narrator
木板炸裂，冰冷黑水吞没了船舱。你跌跌撞撞爬上白骨堆成的岸边，伸手去抱那道温柔呼唤你的影子——怀里却只搂住一堆晒得发脆、散发海腥腐臭的枯白肋骨与空眼眶。 #id:c4_reef_03 #spk:narrator
歌声戛然而止，只剩苍白羽翼在头顶发出干涩冷笑。你打赢了特洛伊十年铁血，却死在了自己不肯咽下的回音里。 #id:c4_reef_04 #spk:narrator #detour:white_bone_reef
-> DONE

// ============================================================================
// 第四章 · 第二幕：斯库拉与卡律布狄斯海峡（scene_08_strait_scylla）
// 全作 Meta 巅峰：双 6 也碎骰 -> “此处无解。你不是神。” + 菲隆替死 / 隐瞒线 / 九日漂流
// ============================================================================
=== ch4_strait_entry ===
刚出黑镜海不足三里，海天之间骤然暗如地窖。两堵高耸入云的湿黑悬崖直劈下来，把整片爱琴海挤成一条不足十丈宽的咽喉海峡！ #id:c4_str_e01 #spk:narrator #scene:scene_08_strait_scylla #amb:amb_storm_sea #objective:查清左舷漩涡、右舷峭壁与船员站位，在船首罗盘台做出穿过海峡的最终指令 #checkpoint:ch4_strait_start
左边海面发出如千口沸锅炸裂般的恐怖咆哮，漆黑海水正疯狂向下塌陷，露出一道吞噬天地的巨型漩涡；右边湿黑峭壁半腰被浓重湿雾锁死，雾层深处传来野狗幼崽般尖利诡异的吠叫——六道修长阴暗的巨影正贴着岩缝缓缓探头。 #id:c4_str_e02 #spk:narrator #feel:shake:light
船员们手里的白蜡木桨全都停住了，一张张沾满海水与海盐的脸齐刷刷转向船首指挥台。 #id:c4_str_e03 #spk:narrator
{ not stayedLong:
    年轻水手埃尔佩诺尔死死抱着右舷三号桨，牙关磕得咯咯直响，却依然拼命睁大眼睛望向你：“船长，听你的！往哪边划？” #id:c4_str_e04a #spk:elpenor
- else:
    老兵们彼此交换着沉重的眼神，没人多问半句，只把沾满老茧的手掌重新压紧桨柄，等待船长的最后一道航向。 #id:c4_str_e04b #spk:narrator
}
先知特瑞西阿斯在冥河岸边的话此刻如冷铁般压在后颈：没有全员生还的巧法。可你脑海深处的【洞察】仍不服气地嗡嗡作响——先按住 Tab 看清左舷漩涡、右舷峭壁、菲隆与卡斯托，再去中央罗盘指挥台下令。 #id:c4_str_e05 #spk:system
-> DONE

// ----------------------------------------------------------------------------
// 海峡热点 1：左侧吞海黑水大漩涡 · 卡律布狄斯（clue_strait_whirlpool）
// ----------------------------------------------------------------------------
=== ch4_strait_hs_whirlpool ===
左舷不到五丈外，整片海面像被一只无形巨口狠狠吸进海底。浑浊黑水旋转着塌成深不见底的漏斗，漏斗底部甚至露出了发黑的海床淤泥与被绞成木渣的远古沉船。 #id:c4_whirl_01 #spk:narrator #cam:hs_strait_whirlpool
三息之后，巨涡猛地反吐出一道遮天蔽日的咸水黑柱，碎浪像铅弹一样劈头盖脸砸在左舷甲板上！ #id:c4_whirl_02 #spk:narrator #feel:shake:light
{ not ch4_whirlpool_seen:
    ~ ch4_whirlpool_seen = true
    你默数着浪柱涨落的间隙，指节死死扣住湿滑船舷：卡律布狄斯每一次吸吞覆盖整整七丈水径——只要黑船被拖进去半个船身，连同龙骨、桅杆和全船活人会在三息内绞得连一根木片都不剩。 #id:c4_whirl_03 #spk:logic #passive:logic:6 #clue:clue_strait_whirlpool #xp:10
    那不是怪物，那是大海张开的胃。拿青铜剑去砍它？拿船桨去跟它较劲？你连给它塞牙缝都不够格。 #id:c4_whirl_04 #spk:halflife #passive:halflife:6
- else:
    黑水大漩涡仍在左舷发出震耳欲聋的吮吸轰鸣。绝不能让龙骨滑进那道死亡漏斗的边缘。 #id:c4_whirl_05 #spk:narrator
}
+ [记牢漩涡吸吞的边界，收回视线]
    咸冷浪沫顺着眉骨流进眼里，刺得生疼。你抹去海水退回甲板。 #id:c4_whirl_exit #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 海峡热点 2：右上湿黑峭壁浓雾中的六道巨影 · 斯库拉（clue_strait_cliffs）
// ----------------------------------------------------------------------------
=== ch4_strait_hs_cliffs ===
右舷刀削般的黑岩直插云雾，岩壁光溜溜的，连海鸟都不敢落脚。约莫三丈高的湿黑雾洞里，六道粗如松树干、长满三排密齿的暗影脖颈正无声游弋。 #id:c4_cliff_01 #spk:narrator #cam:hs_strait_cliffs
空气里飘下一股令人反胃的腐鱼与旧血腥气。那东西盯上的不是整条船，而是右舷甲板上每一个暴露在天光下的活人。 #id:c4_cliff_02 #spk:narrator
{ not ch4_cliffs_seen:
    ~ ch4_cliffs_seen = true
    你眯起眼默算悬崖高度与黑影垂落的长度：六颗头颅，一次扑击，刚好对应右舷甲板一排桨位。哪怕黑船贴着崖壁飞箭般冲过去，那六张嘴也必定能在三息之间从甲板上精准衔走活人。 #id:c4_cliff_03 #spk:logic #passive:logic:6 #clue:clue_strait_cliffs #xp:10
    贴左舷，全船葬身漩涡；贴右舷，峭壁必取人命。这是诸神摆在海峡里的一道血肉算术题——而无论你怎么挪动船桨，答案都浸透了血。 #id:c4_cliff_04 #spk:inland #passive:inland:6
- else:
    浓雾深处那六道湿冷黑影仍在缓慢盘旋，像六根悬在弟兄们头顶的绞索。 #id:c4_cliff_05 #spk:narrator
}
+ [咽下一口冷风，把目光从悬崖雾洞移回甲板]
    你的手指无意识攥紧了腰间短剑。 #id:c4_cliff_exit #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 海峡热点 3：左前死压舵柄的菲隆（clue_strait_philon_helm + 体格补给）
// ----------------------------------------------------------------------------
=== ch4_strait_hs_philon ===
左前方舵位上，老舵手菲隆双脚死死卡进甲板防滑木槽，两条布满青筋与旧伤的胳膊像铁钳一样压住剧烈震颤的橡木舵柄。 #id:c4_phi_01 #spk:narrator #cam:hs_strait_philon
见你走近，老伙计在雷鸣般的浪声里偏过头，满脸海水顺着花白胡茬往下滴，眼底却异常平静：“船长，从特洛伊海滩到现在，这条龙骨听了我十年使唤。你往哪儿指，我就拼死把船头扳往哪儿！” #id:c4_phi_02 #spk:philon
{ not ch4_philon_seen:
    ~ ch4_philon_seen = true
    他腾出一只手拍了拍舵台边备好的伤药油布包，冲你咧嘴露出一口缺了半颗的牙：“左边那口黑井吞下去可是一个不剩；右边那堵湿崖嘛……我看雾里藏着东西。别替我省力气，拿稳主意就喊！” #id:c4_phi_03 #spk:philon #clue:clue_strait_philon_helm #supply:give:health:1 #xp:10
    他早就看出来前面是一道要填活命的死关了。他什么也没求你保证，只是安安静静把后背和整条船的转向交到了你掌心。 #id:c4_phi_04 #spk:empathy #passive:empathy:6
    { sealed_attr == "soma":
        （你的【凡躯】仍处于主桅誓言封口状态，老舵手压在喉底的那一丝轻微疲惫与发抖，此刻被冷硬的铁律隔在了感知之外。） #id:c4_phi_sealed #spk:system
    - else:
        你分明看见他按在舵柄上的虎口已经崩裂渗血，可他一寸也没松开。 #id:c4_phi_em #spk:endurance #passive:endurance:8
    }
- else:
    菲隆死死压住舵柄，花白头发被海风吹得凌乱不堪，只等船首指挥台落下一声号令。 #id:c4_phi_05 #spk:narrator
}
+ [用力拍一下老舵手湿透的肩膀，退回甲板中央]
    菲隆重重点了一下头，舵柄在暗流中发出尖锐的吱呀声。 #id:c4_phi_exit #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 海峡热点 4：右舷按剑护人的卡斯托（白骰 chk_strait_steady_castor -> clue_strait_castor_shield）
// ----------------------------------------------------------------------------
=== ch4_strait_hs_castor ===
右舷栏杆旁，独臂老兵卡斯托把残破的青铜盾死死套在左臂残端上，右手反握青铜短剑，双目赤红地仰头死盯峭壁浓雾：“船长！雾里那帮畜生要扑下来了！给弟兄们发长矛吧，咱们跟它拼了！” #id:c4_cas_01 #spk:castor #cam:hs_strait_castor
几名年轻桨手听见他的喊声，手一抖差点松开船桨——一旦船速在峡口降下来，左舷的大漩涡立刻就会把整条船扯成碎木。 #id:c4_cas_02 #spk:narrator

+ { not ch4_castor_steadied } [喝住右舷按剑发红眼的卡斯托，让他在迷雾扑下前稳住盾阵 #check:white:chk_strait_steady_castor]
    { last_check_passed:
        -> ch4_strait_castor_ok
    - else:
        -> ch4_strait_castor_fail
    }
+ [低声安抚右舷水手稳住桨频，暂时退回船首]
    卡斯托闷哼一声，虽满脸不甘，仍强按剑柄替身旁水手挡住横飞的冷浪。 #id:c4_cas_exit #spk:narrator #cam:reset
    -> DONE

=== ch4_strait_castor_ok ===
~ ch4_castor_steadied = true
你一把按住卡斯托发抖的剑腕，压低声音直刺他的眼底：“收起虚张声势，卡斯托！那东西躲在三丈高的雾崖里，桨手一丢桨全船都得进左边的黑井！把盾抬平护好身侧，听我口令齐划！” #id:c4_cas_ok_01 #spk:odysseus #clue:clue_strait_castor_shield #xp:20
卡斯托僵了一息，随后重重呼出一口白气，反手把盾缘敲在右舷木板上低吼：“全员按紧船桨！没听见船长口令，谁也不准回头看崖！”右舷顿时重新稳住了阵脚。 #id:c4_cas_ok_02 #spk:castor
你稳住了这头特洛伊老兵的脾气，也为罗盘台前争取到了最后几息宝贵的冷静。 #id:c4_cas_ok_03 #spk:authority #passive:authority:6 #cam:reset
-> DONE

=== ch4_strait_castor_fail ===
你刚开口想喝住他，一道巨浪恰好砸上右舷，把你的命令淹进了咸水轰鸣里。卡斯托只顾着挥剑冲崖顶怒骂，反倒激得旁边水手脸色更白。 #id:c4_cas_fail_01 #spk:narrator #vital:morale:-1
先去看看右舷峭壁的雾影、和菲隆核对船速，再回来把卡斯托压住吧。 #id:c4_cas_fail_02 #spk:authority #passive:authority:6
你抹去脸上水珠，暂时退开。 #id:c4_cas_fail_03 #spk:narrator #cam:reset
-> DONE

// ----------------------------------------------------------------------------
// 海峡热点 5：船首罗盘海图指挥台（4.3 双 6 也碎骰 -> “此处无解。你不是神。” + 终极抉择）
// ----------------------------------------------------------------------------
=== ch4_strait_hs_helm ===
船首木台上，湿漉漉的羊皮海图被四枚铅坠死死压住，黄铜指星盘在狂暴海流里疯狂打转。海峡两壁已逼到船桨几乎能触碰黑岩的死距——再不落令，黑船就会被暗流硬生生拍碎！ #id:c4_helm_01 #spk:narrator #cam:hs_strait_helm
{ not ch4_strait_shattered:
    你的目光死死钉在海图、漩涡间隙与右崖六影之间。十年来，特洛伊城墙你算破了，独眼巨人你骗过了，喀耳刻的魔药你拆穿了——这世上怎么可能有一道连奥德修斯都算不出活路的死题？！ #id:c4_helm_02 #spk:logic #passive:logic:6
    只要把水流、桨频、舵角精确到半指之内，一定有一条谁也不用死的完美缝隙！ #id:c4_helm_03 #spk:rhetoric #passive:rhetoric:6

    + [调动全部海图经验，算出零伤亡穿过海峡的完美航线 #check:white:chk_strait_impossible_chart]
        -> ch4_strait_shatter_moment
    + [放弃寻找奇迹航线，直面眼前的血肉抉择]
        -> ch4_strait_final_verdict
- else:
    羊皮海图被雨水泡烂了一角，黄铜指星盘的指针已然折断。你再也没有借口拖延——海峡就在船头三丈外张开了嘴。 #id:c4_helm_after #spk:narrator
    -> ch4_strait_final_verdict
}

// --- 全作 Meta 巅峰：双骰半空炸裂 -> “此处无解。你不是神。” ---
=== ch4_strait_shatter_moment ===
~ ch4_strait_shattered = true
你猛地俯身扑向海图，指尖疯狂划过暗礁、季风与漩涡半径，拼命在脑海里绞尽二十年全部机智与海战经验—— #id:c4_shat_00 #spk:narrator
咔嚓一声脆响，犹如命运在你掌心干脆利落地拧断了一根骨头。不论你刚才多接近神佑的极致推演，海图上的所有线条都在一息间断成死灰。 #id:c4_shat_00b #spk:narrator
此处无解。你不是神。 #id:c4_shat_01 #spk:system #sfx:dice_shatter #feel:shake:heavy #thought:unlock:th_mortal_boundary #xp:25
……我也希望自己算错了。可左舷水径七丈，右舷崖影三丈，整道海峡一共只有九丈宽。就算把我的脑子劈成两半，也凑不出一条全员生还的路。 #id:c4_shat_02 #spk:logic #passive:logic:6
听见了吗，特洛伊的破城者？头一回，没有机关，没有话术，没有神助，也没有不流血的聪明办法。你只是条漏水木船上的凡人船长。 #id:c4_shat_03 #spk:inland #passive:inland:6
-> ch4_strait_final_verdict

// --- 海峡终极抉择：坦白并肩（菲隆替死） vs 隐瞒强冲 vs 硬冲漩涡岔路 ---
=== ch4_strait_final_verdict ===
浪墙高过桅杆，黑船已经一头扎进了峡口咽喉！全船水手瞪着眼睛等你最后一句号令—— #id:c4_verd_01 #spk:narrator
{ sealed_attr == "nostos":
    （主桅前封住【归人】的誓言像一层冷冰冰的铁壳裹住胸口，但站在生死的悬崖边，你依然有权撕开冷漠去面对并肩十年的弟兄。） #id:c4_verd_seal_note #spk:system
}

+ [向全船坦白无人能全身而退，抓起双矛站上右舷最前排替弟兄们挡风口]
    -> ch4_strait_truth_philon
+ [听从冷酷算计——绝不告诉水手峭壁上有六头巨怪，冷声下令贴右崖全速强冲]
    -> ch4_strait_conceal_crew
+ [谁也不准死！满帆冲向左舷卡律布狄斯大漩涡，赌一次全员生还！]
    -> ch4_detour_all_knowing_hubris

// --- 坦白并肩线：老舵手菲隆撞开你替死，留下染血海图 item_philon_chart ---
=== ch4_strait_truth_philon ===
~ toldCrewTruth = true
~ ch4_strait_resolved = true
你一把扯掉湿透的披风，反手抓起舱壁上两支白蜡木重矛，大步跨上右舷最暴露的船头高台，迎着呼啸的黑风冲整条船嘶声怒吼—— #id:c4_truth_01 #spk:narrator #flag:toldCrewTruth:true #xp:35
“听好了，弟兄们！我骗不了你们，也算不出奇迹！左边是吞船的死井，右边浓雾里藏着六张吃人的嘴——今天咱们冲过去，一定会有人留在这里！但我绝不躲在后面看着你们送命——全员死咬船桨紧贴右崖，最前头这口风，我来替你们挡！” #id:c4_truth_02 #spk:odysseus
甲板上死寂了整整两息。没有任何一个人丢掉船桨。卡斯托红着眼眶把青铜盾猛砸在胸甲上，发出沉闷的战吼；水手们齐声咬牙，二十根船桨如一道黑箭猛切进狂浪！ #id:c4_truth_03 #spk:narrator
就在黑船擦过湿黑峭壁的一刹那，头顶浓雾轰然撕裂！六道腥臭冰冷的漆黑长影如雷霆般直扑甲板，其中最粗壮的一道张开三排锯齿，精准咬向站在最前排举矛的你的肩颈！ #id:c4_truth_04 #spk:narrator #feel:shake:heavy
你甚至来不及挥出第二矛——斜刺里猛然冲出一道宽厚、熟悉、带着满身松脂与旧海盐气味的脊背！ #id:c4_truth_05 #spk:narrator
老舵手菲隆松开了他握了十年的橡木舵柄，用尽平生最后一把力气，狠狠一肩把你撞回主甲板中央！ #id:c4_truth_06 #spk:narrator
你重重滚倒在湿木板上，抬头只看见那道漆黑巨影死死扣住老舵手的双肩，将他连同几名右舷弟兄一起拖向翻涌的峭壁高雾。菲隆在半空里拼命扭过头，冲你扯出一个比哭更硬气的笑，把怀里那卷用油布裹紧的旧羊皮朝甲板狠狠甩下—— #id:c4_truth_07 #spk:narrator
“回伊塔卡去，船长……替我看看港口的橄榄树！” #id:c4_truth_08 #spk:philon #vital:morale:-1
呼喊声在三丈高的浓雾里骤然断绝。你的掌心死死压住那卷落回脚边、还带着老舵手体温与温热鲜血的羊皮海图，喉咙里滚出一声像野兽般的干嚎。 #id:c4_truth_09 #spk:narrator #item:give:item_philon_chart #sfx:item_pickup
海图边角沾着一道深暗的血掌印，伊塔卡的港口礁石被他用炭笔描了整整三遍。他用命替你买下了剩下的路。 #id:c4_truth_10 #spk:empathy #passive:empathy:6 #cam:reset
-> ch4_nine_days_drift

// --- 隐瞒线：冷酷调人强冲，同伴在惊恐与背叛中被拖入浓雾 ---
=== ch4_strait_conceal_crew ===
~ toldCrewTruth = false
~ ch4_strait_resolved = true
你把所有不忍与颤抖强行压回喉底，面色冷得像一块刚从海底捞出的黑铅。你知道，只要此刻说出右崖藏着六头巨怪，怕死的水手瞬间就会弃桨乱窜——届时全船都得滑进左边的黑水漩涡。 #id:c4_conc_01 #spk:narrator #flag:toldCrewTruth:false #xp:30
“右舷贴崖，全速冲过去！谁也不准抬头，只管盯着脚下木板死划！”你的声音锋利得不带半丝波澜，“前面只有一阵急浪，冲过去就是开阔海！” #id:c4_conc_02 #spk:odysseus
水手们信了你十年积累下的船长威信，齐齐低头把吃奶的力气全压在白蜡木桨上。黑船如一支冷箭擦着右舷黑岩猛窜出去。 #id:c4_conc_03 #spk:narrator
三息之后，浓雾炸裂。毫无防备的右舷桨手们甚至来不及发出一声像样的呼救，六道湿冷黑影便从头顶直贯而下，像老鹰抓雏鸡一样死死攫住六个还在卖力划桨的活人！ #id:c4_conc_04 #spk:narrator #feel:shake:heavy #vital:morale:-1
{ not stayedLong:
    年轻水手埃尔佩诺尔半个身子已被拖出船舷，手里还死死攥着那根没舍得扔的木桨，惊恐绝望地朝你伸出手：“船长……你不是说只有急浪吗——救我——！”他的哭喊瞬间被浓雾掐断。 #id:c4_conc_05a #spk:elpenor
- else:
    六名同船熬过特洛伊十年的水手在半空疯狂蹬腿，浑浊惊恐的目光直到被拖入雾洞的最后一瞬，都死死钉在船首一言不发的你身上。 #id:c4_conc_05b #spk:narrator
}
黑船冲出了峡口。甲板上只剩湿淋淋的空桨位和几只滚落的草鞋。卡斯托缓缓放下举了一半的青铜盾，转过头死死盯了你三息——从那一刻起，这名老兵看你的眼神里，彻底多了一层刮不掉的寒霜。 #id:c4_conc_06 #spk:narrator
你做对了那道算术题，保住了剩下的船壳与大半性命。可你再也听不见弟兄们喊你“船长”时的热乎气了。 #id:c4_conc_07 #spk:logic #passive:logic:6 #cam:reset
-> ch4_nine_days_drift

// --- 可回溯岔路 4.3：《全能的傲慢》（#detour:all_knowing_hubris） ---
=== ch4_detour_all_knowing_hubris ===
“去他的先知神谕！我的船上，一个活人也不许留给海怪！”你一把抢过舵柄，双目充血地将船头狠狠扳向左舷，妄图借漩涡边缘的离心急流一口气甩过整座海峡！ #id:c4_hubris_01 #spk:odysseus #feel:shake:heavy
只差半丈——可大海从不给傲慢的凡人留那半丈余地。卡律布狄斯陡然发出地崩山摧般的吸吼，黑水漏斗像一只张开百丈的巨碗，连帆带桅把黑船垂直拽向海底！ #id:c4_hubris_02 #spk:narrator
龙骨在惨叫声中断成两截，菲隆、卡斯托与所有你发誓一个也不放弃的弟兄，连同你引以为傲的罗盘与海图，在一息之间被漆黑狂流彻底绞成碎沫。 #id:c4_hubris_03 #spk:narrator
因为不肯承受任何失去，你亲手埋葬了所有人。冰冷海水灌满肺叶的那一刻，你终于听懂了什么叫凡人的边界。 #id:c4_hubris_04 #spk:narrator #detour:all_knowing_hubris
-> DONE

// ============================================================================
// 第四章 · 尾声演出：九日漂流（4.4 HUD 逐级碎裂 #hud_shatter:1 -> 2 -> 3）
// ============================================================================
=== ch4_nine_days_drift ===
冲出海峡不过半日，积蓄了十年的雷暴终于劈碎了这片被诅咒的天穹。一道刺目惨白的宙斯雷霆直劈主桅，整艘陪你从特洛伊一路熬过来的黑船在轰鸣中裂成漫天焦黑碎木。 #id:c4_drift_01 #spk:narrator #feel:shake:heavy #sfx:thunder_crack #objective:抱紧断桅在黑海漂流九日夜，撑到伊塔卡黎明海岸
海浪瞬间吞没了残存的战友与呼喊。你在漆黑冰冷的波谷里盲目抓扯，十指指甲翻裂，终于死死抱住了一截漂浮在浪尖上的断裂主桅与龙骨残木。 #id:c4_drift_02 #spk:narrator
第一日，第二日，第三日。没有淡水，没有麦饼，没有船员，也没有方向。咸涩的海水把你的嘴唇泡得发白溃烂，昔日挂在腰间的英雄头衔、战功与规矩像潮湿的纸页一样一片片剥落沉入海底。 #id:c4_drift_03 #spk:narrator #hud_shatter:1 #feel:shake:light
第四日，第五日，第六日。烈日与冷雨轮番抽打你的脊背，你开始分不清浪声到底是特洛伊的战鼓，还是母亲灶膛里的柴火声。手腕上那点紧攥不放的念头与骄傲，也随着失温一块块从边缘碎裂、褪色。 #id:c4_drift_04 #spk:narrator #hud_shatter:2 #feel:shake:light
第七日，第八日，第九日。你连“奥德修斯”这四个字都快拼不圆了。视野边缘的框格、数字与一切用来丈量强弱的尺度彻底化作黑海浪沫——在这片无边夜水里，你不再是破城者，不再是谋士，甚至不再是船长，只剩一具靠本能吸气的枯瘦凡躯。 #id:c4_drift_05 #spk:narrator #hud_shatter:3
第十日黎明。一阵温柔而熟悉的冷风吹过你的耳廓，带着干百里香、湿石灰岩与山坡老橄榄树的清苦气味。一道微弱的晨浪轻轻把你推上一片满是鹅卵石的寂静海滩。 #id:c4_drift_06 #spk:narrator
你趴在冰凉潮湿的碎石上咳出两口咸水，颤抖着抬起发白起皱的手掌。晨雾散开一线——前方山坡上，那座你魂牵梦绕了整整二十年的多石小岛正安静地卧在海风里。 #id:c4_drift_07 #spk:narrator
伊塔卡。你赤手空拳，一无所有地漂上岸了。 #id:c4_drift_08 #spk:inland #passive:inland:6 #xp:40

+ [撑开灌满海盐的眼皮，披上牧猪人留下的粗麻破布走向伊塔卡宫门 ▸]
    -> ch5_gate_entry
