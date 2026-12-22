// ============================================================================
// 序章 · 木马腹舱（scene_00_trojan_horse）
// 5 处热点：木缝火光 / 独臂老兵卡斯托 / 老舵手菲隆 / 年轻水手埃尔佩诺尔 / 头顶青铜舱门插销
// ============================================================================

=== prologue_horse_entry ===
黑暗像一块浸满松脂的湿布，死死捂在三十几个男人的口鼻上。 #id:h_entry_01 #spk:narrator #scene:scene_00_trojan_horse #amb:amb_horse_creak #objective:在木马腹舱内观察战友与火势，然后踹开舱门 #checkpoint:prologue_start
柏木肋骨在你头顶发出干涩的呻吟。汗水、生铁锈、陈年酸酒，还有特洛伊城外飘进来的烤羊肉味，在狭长的腹舱里捂成一锅滚烫的浊气。 #id:h_entry_02 #spk:narrator
木板缝隙斜斜切进几道暗红火光。外头那群赢了十年的蠢货刚刚停下狂欢的醉歌，只剩火把在城墙根噼啪爆裂。 #id:h_entry_03 #spk:narrator
膝盖已经麻得像两截泡透水的橡木桩。十年了，你的骨缝里塞满海风与铁屑，但今晚它还扛得住。 #id:h_entry_04 #spk:endurance #passive:endurance:6
闻见了吗？那是城门落锁之后、人把脖子仰给屠刀之前的甜味。你的右手已经贴上剑柄，连脉搏都在催你快点见血。 #id:h_entry_05 #spk:halflife #passive:halflife:8
可木头底下藏着另一种回声——很轻，像海浪撤退时拖着碎贝壳滑过沙岸。今夜过后，这座城连名字都会烧成白灰。 #id:h_entry_06 #spk:inland #passive:inland:9
现在还差最后半柱香的静默。按住 Tab 扫一眼这座闷热的木头棺材，看看你身边的活人，再决定何时踹开顶上的舱门。 #id:h_entry_07 #spk:system
-> DONE

// ----------------------------------------------------------------------------
// 热点 1：木缝火光（调查 + 洞察被动 + 首次内陆海白骰）
// ----------------------------------------------------------------------------
=== prologue_horse_hs_fire_slit ===
你挪动膝盖，把左眼贴向那道比指节略宽的柏木裂隙。滚烫的松木烟立刻熏得眼眶发酸。 #id:h_slit_01 #spk:narrator #cam:hs_horse_fire_slit
特洛伊的石板广场在橘红火盆下像一块烧透的铜板。空酒陶罐滚得到处都是，城墙下的长矛斜靠在柱子上，像一片倒伏的芦苇。 #id:h_slit_02 #spk:narrator
{ not horse_fire_seen:
    ~ horse_fire_seen = true
    火盆每隔三十步一盏，亮着的不足半数。巡逻哨至少缺了三班，剩下那两个正倚着青铜门环打盹——守备比你预估的还要空虚四成。 #id:h_slit_03 #spk:logic #passive:logic:6 #clue:clue_horse_fire_watch #xp:10
    看看这杰作吧！整整十年攻城锤砸不开的城墙，被你一具空心木偶骗得亲手拆了门楼。让荷马的竖琴手先别睡，今晚足够他们唱一百年。 #id:h_slit_04 #spk:rhetoric #passive:rhetoric:8
    别急着听赞歌。你听见木缝外面那股风没有？太安静了，安静得像暴风雨压在海面上。 #id:h_slit_05 #spk:authority #passive:authority:8
- else:
    城里的火盆又矮下去一寸。广场边缘那两个守卫彻底歪倒在石阶上，再过片刻，火光就会变成另一副模样。 #id:h_slit_06 #spk:narrator
}
{ not horse_inland_heard:
    火盆爆裂的噼啪声下面，似乎还混着一丝极细的、不属于兵器和酒坛的动静。你屏住呼吸，不知该不该再贴近半寸。 #id:h_slit_07 #spk:narrator
}

+ { not horse_inland_heard } [贴近木缝，仔细分辨火光深处的声音 #check:white:chk_horse_inland_listen]
    { last_check_passed:
        -> prologue_horse_slit_listen_success
    - else:
        -> prologue_horse_slit_listen_fail
    }
+ [趁眼眶还没被烟熏瞎，退回舱内暗处]
    你闭眼揉了揉刺痛的眉骨，把外头的橘红火海重新关在木板之外。 #id:h_slit_exit_01 #spk:narrator #cam:reset
    -> DONE

=== prologue_horse_slit_listen_success ===
~ horse_inland_heard = true
你把耳朵压在粗糙的柏木纹路上，听见了。不是号角，也不是磨刀声——是隔着两条石巷、从一扇紧闭木门后透出来的婴儿啼哭。 #id:h_slit_ok_01 #spk:narrator #clue:clue_horse_baby_cry #xp:15
一声接着一声，又尖又细，随后被一只惊慌的母亲手掌死死捂低，只剩闷在喉咙里的抽噎。那屋子离广场不过百步。 #id:h_slit_ok_02 #spk:inland #passive:inland:6
你造了一匹木马，却忘了木马肚子落地之后，火是从来不认军旗和摇篮的。今晚之后，这哭声会一直跟着你的船尾。 #id:h_slit_ok_03 #spk:empathy #passive:empathy:8
闭嘴！现在动恻隐之心，死的就会是舱里这三十个伊塔卡弟兄。战争没有干净的收尾，只有活下来的和埋进土里的。 #id:h_slit_ok_04 #spk:halflife #passive:halflife:8
你的指节在木板上停了一瞬，慢慢收成拳头。那道哭声沉进火光深处，再也没传出来。 #id:h_slit_ok_05 #spk:narrator #cam:reset
-> DONE

=== prologue_horse_slit_listen_fail ===
你把耳朵死死贴上木缝，结果一阵热风灌进来，卷起满嘴木屑和冷灰，呛得你险些咳出声。 #id:h_slit_fail_01 #spk:narrator
外头只有醉汉含糊的咒骂和铁甲摩擦的杂音。此刻你的脑子里装满厮杀与潮汐，压根静不下来去听别的什么。 #id:h_slit_fail_02 #spk:narrator
也许先跟舱里的老伙计说两句话，或者摸摸能让你想起故乡的东西，你的耳朵才能穿过这层木头。 #id:h_slit_fail_03 #spk:inland #passive:inland:6
你退回阴影里，用力咽下喉咙里的灰味。 #id:h_slit_fail_04 #spk:narrator #cam:reset
-> DONE

// ----------------------------------------------------------------------------
// 热点 2：独臂老兵·卡斯托（对话 + 首次权威 vs 共情双人格吵架）
// ----------------------------------------------------------------------------
=== prologue_horse_hs_castor ===
卡斯托缩在左侧木肋的阴影里。他空荡荡的左袖用粗麻绳死死打了个结，仅剩的右手攥着一面锃亮的青铜圆盾，指节捏得发青。 #id:h_castor_01 #spk:narrator #cam:hs_horse_castor
盾牌边缘抵着舱底木板，正发出几乎听不见的、细碎的哒哒颤音。 #id:h_castor_02 #spk:narrator
{ not horse_castor_talked:
    ~ horse_castor_talked = true
    “船长……”他听见你挪近，嗓子干得像两块砂纸互磨，“外头没声了。咱们是不是……该下去了？” #id:h_castor_03 #spk:castor #clue:clue_horse_castor_fear #xp:10
    看看他手里那面盾抖成什么鬼样子！再抖下去，特洛伊的守卫隔着半条街都能听见咱们在木马里敲铜锣。呵斥他，用你的声音把他的脊梁骨重新拧直！ #id:h_castor_04 #spk:authority #passive:authority:8
    别吼他，你这尊生锈的青铜雕像！你忘了他上船那年胡子都没长齐吗？他才刚满二十岁，去年在斯卡曼德洛斯河滩丢了左臂，今晚还要提着一面单手盾去跳火坑。 #id:h_castor_05 #spk:empathy #passive:empathy:8
    二十岁在特洛伊已经是老兵了！你给他端一碗温柔热汤，就能替他挡住长矛？让他怕你，总好过让他怕死！ #id:h_castor_06 #spk:authority #passive:authority:9
    他不是怕死，他是怕丢了你这个破城之王的脸。看看他额角那道疤——那是为了替你挡下流矢留下的。 #id:h_castor_07 #spk:empathy #passive:empathy:9
    卡斯托眨了眨眼，汗珠顺着那道发白的刀疤滑进眼角，他甚至不敢腾出手去擦。 #id:h_castor_08 #spk:narrator
- else:
    卡斯托靠在木壁上，独臂将圆盾抱在胸口，眼神在火缝微光里亮得像一头待扑的野犬。 #id:h_castor_09 #spk:narrator
    “插销一响，我就紧跟着你跳下去，船长。”他压低嗓音，牙齿咬得咯咯作响，“谁也别想挡咱们回伊塔卡。” #id:h_castor_10 #spk:castor
}

+ [压低声音训斥他：“把盾按稳了，卡斯托。你是伊塔卡的战士，别抖得像刚上船的新兵。”]
    卡斯托浑身一僵，随即猛地把青铜盾压死在膝盖上，那丝细碎的铜响瞬间消失。 #id:h_castor_a1 #spk:narrator
    “……是，船长。是我丢人了。”他低下头，肩背却真的重新绷成一张拉满的弓，“我绝不拖后腿。” #id:h_castor_a2 #spk:castor
    瞧见没有？干脆利落。战场只认铁律，眼泪留着回岛上再流。 #id:h_castor_a3 #spk:authority #passive:authority:8
    他嘴上答应得漂亮，可后槽牙咬得太狠，血腥味都快从齿缝里渗出来了。你又把一根绷紧的弦拧紧了半圈。 #id:h_castor_a4 #spk:empathy #passive:empathy:9
    你拍了拍他的肩甲，收回目光。 #id:h_castor_a5 #spk:narrator #cam:reset
    -> DONE
+ [伸手覆在他攥紧盾缘的右手上：“手心全是汗。待会儿跳下去别抢第一排，紧跟在我左边。”]
    卡斯托怔了半拍，灼热的手背在你掌心下渐渐止住了颤抖。 #id:h_castor_b1 #spk:narrator
    “我左边没胳膊了，船长……”他扯出一个比哭还难看的笑，声音却稳了许多，“但我右手的盾还硬得很。打完今晚，我真想回去摸摸家门口的石头墙。” #id:h_castor_b2 #spk:castor
    这才像话。一根绳子拧得太死会崩断，留半寸松口，他反而能为你拼命。 #id:h_castor_b3 #spk:empathy #passive:empathy:8
    哼，等特洛伊的铁矛刺过来时，但愿这几句暖心话能像青铜甲一样耐砍。 #id:h_castor_b4 #spk:halflife #passive:halflife:9
    你收回手，掌心里还留着他冰冷的汗意。 #id:h_castor_b5 #spk:narrator #cam:reset
    -> DONE
+ [什么也不说，只对他点点头后收回视线]
    卡斯托深吸一口浊气，冲你用力颔首，把颤抖死死按回胸腔里。 #id:h_castor_c1 #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 热点 3：老舵手·菲隆（对话 + 赠予磨损的橄榄木婚戒）
// ----------------------------------------------------------------------------
=== prologue_horse_hs_philon ===
老舵手菲隆半跪在腹舱中央，膝头摊着一块巴掌大的旧羊皮。他借着木缝漏下的那缕红光，用粗糙得像松树皮的拇指反复摩挲着上头的炭笔刻度。 #id:h_philon_01 #spk:narrator #cam:hs_horse_philon
十年风霜把他原本黑亮的络腮胡腌成了海盐般的灰白。满舱人都在摸剑，唯独他还在算水文。 #id:h_philon_02 #spk:narrator
{ not horse_philon_talked:
    ~ horse_philon_talked = true
    “子夜过后半刻，特洛伊海滩退潮。”菲隆头也没抬，嗓音沉得像压舱石，“咱们的黑船藏在礁石背面。只要天亮前抢出港口，顺着西北风，十天就能望见伊塔卡的海岸线。” #id:h_philon_03 #spk:philon #clue:clue_horse_philon_tide #xp:10
    十天海风。听起来多简单，像在雅典集市买一坛橄榄油一样轻松。 #id:h_philon_04 #spk:logic #passive:logic:8
    菲隆合上羊皮，从怀里贴肉的布袋中摸出一枚暗沉的木环，塞进你沾满灰尘的掌心。 #id:h_philon_05 #spk:narrator #item:give:item_olive_ring #sfx:item_pickup
    “去年你发高烧说胡话，差点把它扔进灶灰里，我替你收着。”他抬眼看你，眼里没有狂热，只有一种老水手才懂的倦意，“戴上吧，奥德修斯。打完这一仗，咱们就回伊塔卡。” #id:h_philon_06 #spk:philon
    磨损的橄榄木还带着体温。内圈刻着一道几乎磨平的浅痕——那是当年你亲手用修船的小刀给佩涅罗珀削出来的。 #id:h_philon_07 #spk:inland #passive:inland:8
    打开器物栏把它戴上吧。在满是青铜和血腥味的地方，你总得留一样东西提醒自己：你不是生来就为了烧城的。 #id:h_philon_08 #spk:empathy #passive:empathy:6
- else:
    菲隆把羊皮卷重新塞回贴身皮囊，抬头望了望头顶的青铜插销。 #id:h_philon_09 #spk:narrator
    “潮水不等英雄，船长。”他压低声音，“你下令，咱们就干完这最后一票回家。” #id:h_philon_10 #spk:philon
}

+ [“十天海风，一言为定，老伙计。回去后我请你喝光地窖里最老的那坛酒。”]
    菲隆咧开缺了半颗门牙的嘴，无声地笑了一下：“我闺女今年该长到我肩膀高了。我得省着点醉，别一进门认不出她。” #id:h_philon_a1 #spk:philon
    地窖里的老酒……葡萄皮晒透阳光之后酿出的蜜味，光想想就让你舌根发软。别磨蹭了，赶紧结束这该死的围城吧！ #id:h_philon_a2 #spk:electrochem #passive:electrochem:8
    你握紧那枚温热的橄榄木戒，退回原位。 #id:h_philon_a3 #spk:narrator #cam:reset
    -> DONE
+ [“海上的事向来算数不准。把水囊和干粮看紧了。”]
    “放心，我都清点过三遍。”菲隆点点头，眼神里闪过一丝赞许，“你脑子还清醒，比什么神谕都管用。” #id:h_philon_b1 #spk:philon
    算计补给、核对退潮——这才是一个船长该干的正事。别被外头那把大火冲昏头脑。 #id:h_philon_b2 #spk:logic #passive:logic:9
    你拍拍他的肩膀，收回视线。 #id:h_philon_b3 #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 热点 4：年轻水手·埃尔佩诺尔（对话 + 贪杯少年人设伏笔）
// ----------------------------------------------------------------------------
=== prologue_horse_hs_elpenor ===
腹舱最右端的暗角里，年轻水手埃尔佩诺尔像只瘦长的山猫般蜷成一团。他胸口鼓鼓囊囊的，空气里飘着一股极不合时宜的甜葡萄味。 #id:h_elpenor_01 #spk:narrator #cam:hs_horse_elpenor
{ not horse_elpenor_talked:
    ~ horse_elpenor_talked = true
    见你盯过来，少年慌忙拿胳膊捂住怀里的羊皮小袋，露出一个既心虚又发颤的傻笑。 #id:h_elpenor_02 #spk:narrator
    “船长，我就抿了一小口……真就一小口！”他小声辩解，喉结上下乱滚，“这舱里太闷了，我怕待会儿腿软，从木马肚子里直接栽进特洛伊人的矛尖上。” #id:h_elpenor_03 #spk:elpenor #xp:10
    噢，萨摩斯甜酒！隔着三步我都闻见蜂蜜和熟无花果的香气了！别训他，叫他分你一口润润嗓子——反正咱们下一刻就要跳进火海了！ #id:h_elpenor_04 #spk:electrochem #passive:electrochem:8
    记住这张脸和这个坏毛病。一个在伏击前夕都要靠甜酒壮胆的年轻人，往后在风平浪静的岛上，迟早会栽在杯底。 #id:h_elpenor_05 #spk:logic #passive:logic:10
    他才刚跟着补给船来前线半年，连像样的甲胄都没凑齐。他那双发亮的眼睛还在把战争当成一场冒险。 #id:h_elpenor_06 #spk:empathy #passive:empathy:8
    埃尔佩诺尔不好意思地挠挠乱发，从腰间摸出一小撮揉皱的干橄榄叶塞到你手里：“这是上船前阿姐给的，说晕船心慌时闻一闻管用……船长你比我更用得上。” #id:h_elpenor_07 #spk:narrator #supply:give:morale:1
- else:
    埃尔佩诺尔紧紧抱着那袋甜酒，眼睛眨也不眨地盯着头顶的舱门，双脚在木板上紧张地一颠一颠。 #id:h_elpenor_08 #spk:narrator
    “船长，等会儿真进城了，能不能顺手抢一坛正经的特洛伊蜂蜜酒回船上呀？”他小声嘟囔着。 #id:h_elpenor_09 #spk:elpenor
}

+ [“把酒塞拧死！今晚活着回到海滩，我赏你两坛。”]
    少年眼睛唰地亮起来，用力把皮囊塞进贴身衣襟：“成交！船长可不许反悔！” #id:h_elpenor_a1 #spk:elpenor
    空头支票最省钱，也最提士气。干得漂亮。 #id:h_elpenor_a2 #spk:rhetoric #passive:rhetoric:8
    你摇摇头，收回视线。 #id:h_elpenor_a3 #spk:narrator #cam:reset
    -> DONE
+ [“别喝了，下舱后紧贴着菲隆走，听见没有？”]
    “听见了，船长！”埃尔佩诺尔缩了缩脖子，老实地点头，“绝不乱跑，一定跟着老舵手。” #id:h_elpenor_b1 #spk:elpenor
    你把那撮带着清苦草木气的橄榄叶收进怀里，退回舱中。 #id:h_elpenor_b2 #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 热点 5：头顶青铜舱门插销（主线推进 + 全作首个红色检定 Fail Forward）
// ----------------------------------------------------------------------------
=== prologue_horse_hs_hatch ===
你仰起头。那道包着熟铁的青铜插销就横在头顶三尺处，像一截咬死命运咽喉的门闩。 #id:h_hatch_01 #spk:narrator #cam:hs_horse_hatch
外头最后的醉歌彻底熄了。整个腹舱里的呼吸在同一拍骤然停顿，三十双眼睛在漆黑里一齐转向你。 #id:h_hatch_02 #spk:narrator
就是此刻！十年风沙、十年血债、十年没合过眼的夜——全压在这块木板上面。一脚踹开它，让特洛伊记住是谁亲手拆了他们的城！ #id:h_hatch_03 #spk:authority #passive:authority:6
血液冲上耳膜，像海潮灌满暗礁。别再磨蹭了，拔出你的青铜短剑，把这具憋屈的木头壳子劈成碎片！ #id:h_hatch_04 #spk:halflife #passive:halflife:8
只要拔开插销，这扇门后面就没有回头路。确认舱里没有遗漏的事，再下脚。 #id:h_hatch_05 #spk:logic #passive:logic:8

+ [踹开木马舱门，让特洛伊记住你的名字！ #check:red:chk_horse_kick_hatch]
    { last_check_passed:
        -> prologue_horse_hatch_success
    - else:
        -> prologue_horse_hatch_fail
    }
+ [暂且按兵不动，再看一眼舱内众人]
    你放缓呼吸，把抬起半寸的靴底重新落回木板。还有几息时间。 #id:h_hatch_back_01 #spk:narrator #cam:reset
    -> DONE

=== prologue_horse_hatch_success ===
你一把拔开沉重的青铜插销，弓身蓄力，铁钉军靴狠狠踹上木门！ #id:h_hatch_ok_01 #spk:narrator #sfx:wood_break #feel:shake:medium
“咔嚓——！”厚重的柏木板连着铁铰链凌空炸裂，特洛伊城猩红滚烫的夜风轰然灌进腹舱！ #id:h_hatch_ok_02 #spk:narrator
{ last_check_crit == "crit_success":
    木屑如金雨漫天飞散。你单手攀住门框翻身跃出，青铜甲胄映着整座圣城的烈焰，宛如从火海降临的战神化身。 #id:h_hatch_ok_crit #spk:authority #passive:authority:6
}
“伊塔卡的弟兄们——！”你的声音劈开死寂的广场，像一柄烧红的铁犁划开夜色，“打开城门！今晚咱们回家！” #id:h_hatch_ok_03 #spk:odysseus
三十道怒吼在你身后炸响。卡斯托举起圆盾，菲隆拔出短刀，火光瞬间吞没了整片石阶。 #id:h_hatch_ok_04 #spk:narrator
-> prologue_to_ch1_transition

=== prologue_horse_hatch_fail ===
你拔开插销，憋足十年恶气狠狠一脚踹向舱门——偏偏靴底踩中了一滩温热的松脂与汗水！ #id:h_hatch_fail_01 #spk:narrator #sfx:wood_break #feel:shake:heavy #vital:health:-1
整个人瞬间脚底打滑，肩膀像攻城锤般直接撞碎了旁边一块脆裂的腹板，在三十名战友错愕的注视下，狼狈地翻滚着栽到了特洛伊冰凉的石板地上！ #id:h_hatch_fail_02 #spk:narrator
真精彩，伊塔卡之王！威震爱琴海的破城英雄，像一袋滚下货车的麦子一样砸进了敌军广场！你的膝盖和肋骨火辣辣地疼。 #id:h_hatch_fail_03 #spk:authority #passive:authority:6
“船长！”卡斯托第一个跳下来，独臂一把薅住你的披风把你拽起身，“小心左边！” #id:h_hatch_fail_04 #spk:castor
笑啊！谁敢笑就砍断谁的脖子！羞耻在血管里瞬间烧成白炽的怒火——你甚至没等站稳，反手一剑格开惊醒扑来的特洛伊守卫，野兽般咆哮着反扑进火海！ #id:h_hatch_fail_05 #spk:halflife #passive:halflife:6
滑稽得要命，可也凶狠得要命。你身后涌出的船员们被这股疯劲彻底点燃，吼叫着冲散了混乱的守军。 #id:h_hatch_fail_06 #spk:narrator
-> prologue_to_ch1_transition

=== prologue_to_ch1_transition ===
火光吞没了普里阿摩斯的宫墙，也吞没了你以为触手可及的归途。 #id:h_trans_01 #spk:narrator #xp:40 #cam:reset
十年血战终了。你以为归乡只需要十天海风。 #id:h_trans_02 #spk:narrator
直到一场来历不明的北风把你们的十二条黑船吹离航道，吹向一片连菲隆的海图上都没有标注的浓雾之海——吹进了一座漂满羊膻与血腥味的阴冷山洞。 #id:h_trans_03 #spk:narrator #scene:scene_01_cyclops_cave
-> ch1_cave_entry
