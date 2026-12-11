// ============================================================================
// 第二章 · 艾艾亚岛（喀耳刻庭院与猪圈 scene_03_circe_courtyard + 黄金晚宴长厅 scene_04_circe_banquet）
// 10 处热点：
//   庭院 5 处：石阶捧金杯喀耳刻 / 戴青铜脚环的肥猪 / 石缝黑根白花草 / 警惕按剑的菲隆与卡斯托 / 后方暖光宴厅拱门
//   晚宴 5 处：蜜酒黄金长桌与软榻（温水五步循环） / 抚琴喀耳刻 / 催眠甜香火盆 / 露台屋檐醉酒埃尔佩诺尔 / 窗外生藤壶黑船铁锚
// ============================================================================

=== ch2_courtyard_entry ===
黑船搁浅在艾艾亚岛白沙湾的第六个黄昏，你顺着林间那缕烤松木与蜂蜜酒的暖烟摸上了高坡。 #id:c2_entry_01 #spk:narrator #scene:scene_03_circe_courtyard #amb:amb_circe_hearth #circe_stage:0 #corrupt_objective:clear #objective:查清喀耳刻庭院的异状，寻回失踪的先遣船员 #checkpoint:ch2_courtyard_start
{ shoutedName:
    离开独眼巨人断崖的那一夜，波塞冬的黑风便像铁链一样死死咬住了你的船尾。连着六昼夜的狂浪撕裂了半面帆布，两根白蜡木桨齐根折断，一根甩脱的缆绳在你右肩抽出一道深紫血槽。 #id:c2_entry_02a #spk:narrator #flag:shoutedName:true #vital:health:-1 #feel:shake:light
    上岸前，老舵手菲隆默默把船舱底最后半罐橄榄油膏塞进你掌心，眉头拧成了死结：“先留着敷伤，船长。海神记仇，咱们这条破船经不起第二顿毒打了。” #id:c2_entry_03a #spk:philon #supply:give:health:1
    听见了吗？你在船头痛快吼出的那四个字，如今正顺着每块漏水的船板往里灌咸水。疼就对了，记着这笔账。 #id:c2_entry_04a #spk:endurance #passive:endurance:6
- else:
    离开独眼巨人断崖后，爱琴海反倒沉静得像一口没波纹的油井。海神没降雷暴，可甲板上那股憋屈劲儿却越酿越酸——卡斯托连磨了三天剑，眼神冷得像在嫌你太怂。 #id:c2_entry_02b #spk:narrator #flag:shoutedName:false
    吞下屈辱换来了几天太平海风，顺手还换来半船老兵暗地里撇嘴。无所谓，活人总比漂在海面上的尸首有资格发牢骚。 #id:c2_entry_03b #spk:rhetoric #passive:rhetoric:6
    半个时辰前，菲隆把一罐干净的橄榄油膏塞进你行囊：“岛上安静得不对劲，带点伤药防身。” #id:c2_entry_04b #spk:narrator #supply:give:health:1
}
半个时辰前，你派了半队船员探查林中升起炊烟的石屋。结果只有一名水手连滚带爬逃回海滩，脸色惨白地胡言乱语，说进了那道大理石拱门的人全没了声息。 #id:c2_entry_05 #spk:narrator
如今你推开斑驳的青铜院门，迎面撞进一片温暖如春的回廊。石板被夕阳晒得发烫，空气里浮着烤羊脂、野百里香与温热蜂蜜酒的甜气——没有血迹，也没有兵器交击，只有院角石槽边传来几声沉闷湿浊的猪哼。 #id:c2_entry_06 #spk:narrator
噢，闻闻这股味道！十天啃发霉麦饼、喝带铁锈的臭舱水之后，终于有地方飘出烤肉和陈年蜂蜜酒的香气了！我的胃都在打哆嗦，快坐下来喝两杯再问别的吧！ #id:c2_entry_07 #spk:electrochem #passive:electrochem:6
别被这股甜烟熏傻了！注意院墙阴影里那股藏在烤肉味底下的气味——湿铜锈、苦药渣，还有野兽伏低身子前的骚气。这里不是客栈，是猎场。 #id:c2_entry_08 #spk:halflife #passive:halflife:8
那道暖白大理石台阶尽头，赤足立着一位捧金杯的铜发女人。可你的目光总忍不住滑向石槽边那几头肥硕的猪——它们低垂的眼白里，藏着不该属于牲口的惊恐。 #id:c2_entry_09 #spk:inland #passive:inland:8
按住 Tab 扫描整座庭院。在贸然接过那只金杯之前，先查清猪圈、墙角野草与身后的战友。 #id:c2_entry_10 #spk:system
-> DONE

// ----------------------------------------------------------------------------
// 庭院热点 1：戴青铜脚环的肥猪（核心线索 clue_pig_bronze_ring）
// ----------------------------------------------------------------------------
=== ch2_courtyard_hs_pigs ===
你放轻靴步贴近左侧石槽。五六头壮硕得有些臃肿的灰黑肥猪挤在阴影里，本该大口拱食槽里拌着橡果与大麦的湿糊，此刻却全都把长吻埋在冷石板上，喉咙里滚出压抑而古怪的呜咽。 #id:c2_pigs_01 #spk:narrator #cam:hs_courtyard_pigs
其中一头肩背宽阔的大公猪听见你的皮靴声，猛地抬起头。浑浊湿润的小眼睛死死钉在你脸上，竟硬生生挤出了两行滚烫的浊泪。 #id:c2_pigs_02 #spk:narrator
{ not ch2_courtyard_pig_seen:
    ~ ch2_courtyard_pig_seen = true
    等等——别看它的脸，看它不断拿右后蹄反复刮擦地砖的脚踝！粗黑猪毛底下，死死勒着一只磨掉半层铜绿的青铜脚环，环面上刻着伊塔卡老兵才认得的山羊战印！ #id:c2_pigs_03 #spk:logic #passive:logic:6 #clue:clue_pig_bronze_ring #xp:10
    那脚环你再熟不过——半个时辰前，先遣队副手波吕忒斯离滩时，就是系着这枚在特洛伊河滩捡来的护踝铜环冲你挥手！ #id:c2_pigs_04 #spk:narrator
    嗅嗅它们粗硬的鬃毛吧。没有半分猪圈烂泥的臭味，全是爱琴海的粗盐味、松脂船漆味，还有船舱里烘不干的汗酸味！它们根本不是生来四脚着地的畜生！ #id:c2_pigs_05 #spk:logic #passive:logic:8
    它认出你了。你看它拼命想把前蹄抬起来敬礼，却只能发出难听的嘶哑哼叫。一颗活生生的人脑子，被硬生生塞进了这副沉重油腻的猪壳里——那比死在独眼巨人手里更让人发毛。 #id:c2_pigs_06 #spk:empathy #passive:empathy:8
    连个痛快仗都没打，就被一杯甜水变成了石槽边的肉畜！要是咱们刚才跟着先遣队一块儿进门，现在哼哼唧唧啃橡果的就轮到伊塔卡之王了！ #id:c2_pigs_07 #spk:authority #passive:authority:8
    石槽边缘的浆糊里还漂着几粒没化开的淡金药渣，气味与台阶上那女人手里的金杯如出一辙。 #id:c2_pigs_08 #spk:inland #passive:inland:9
- else:
    几头戴着旧铜饰的肥猪挤在一起轻轻发抖。那头系着山羊战印脚环的大公猪依然眼巴巴盯着你，用湿凉的鼻尖轻轻顶了顶你的靴头。 #id:c2_pigs_09 #spk:narrator
}

+ [蹲下身，压低声音唤一声先遣队副手的名字：“波吕忒斯，是你吗？”]
    大公猪浑身剧烈一颤，立刻拼命点了三下笨重的猪头，喉咙里憋出一串近乎哭腔的尖哼。其余几头猪也纷纷围拢过来，拿沾满麦糊的鼻子焦急地拱着你的膝盖。 #id:c2_pigs_a1 #spk:narrator
    别哭，老伙计。心里还是人，这身臭皮囊就还能扒下来。你看它们看你的眼神——全船人都把命挂在你下一句话上了。 #id:c2_pigs_a2 #spk:empathy #passive:empathy:6
    你伸手按了按那只冰冷的青铜脚环，低声道：“别乱叫，待在槽边。我把你们的皮讨回来。” #id:c2_pigs_a3 #spk:odysseus
    大公猪乖乖伏低身子，眼里闪过一丝近乎绝处逢生的亮光。你站起身退回廊下。 #id:c2_pigs_a4 #spk:narrator #cam:reset
    -> DONE
+ [凑近石槽边缘，细看那摊拌着橡果的湿糊]
    你用指尖蘸起一点温凉的槽泥搓开。大麦粉、奶酪、陈蜜，底下混着一种磨得极细的惨白浆果末——只要吞进肚里，舌根就会先麻，随即骨节发软。 #id:c2_pigs_b1 #spk:narrator
    好阴损的厨艺。先用甜香卸掉防备，再用药末改写血肉。记牢这股甜底下藏着的发涩余味，待会儿面对那只金杯，别让你的鼻子再犯傻。 #id:c2_pigs_b2 #spk:logic #passive:logic:8
    你在裙甲边擦净指尖，起身退开。 #id:c2_pigs_b3 #spk:narrator #cam:reset
    -> DONE
+ [不动声色地退回院中，免得打草惊蛇]
    台阶上的女巫似乎微微偏了偏头。你装作只是随口嫌弃猪圈的臭味，缓缓退回廊柱旁。 #id:c2_pigs_exit #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 庭院热点 2：石缝里的黑根白花草（item_moly_herb + bitterClarity + morale 补给）
// ----------------------------------------------------------------------------
=== ch2_courtyard_hs_moly ===
院门左下角的潮湿大理石缝间，挤着一株与满院暖香格格不入的野草。它只有半尺高，茎叶灰绿，顶端却顶着一朵牛奶般冷白的小花，花瓣在无风的庭院里微微轻颤。 #id:c2_moly_01 #spk:narrator #cam:hs_courtyard_moly
你刚蹲下身，一阵极其尖锐、清冽到近乎刺鼻的苦草香便直冲眉心，瞬间把空气里黏腻的蜂蜜甜味劈开一道冷口。 #id:c2_moly_02 #spk:narrator
{ not ch2_courtyard_moly_taken:
    方才在松林小径上，有个戴破草帽、鞋跟似沾着风尘的瘦削旅人与你擦肩而过。他什么也没求，只拿木杖不经意地敲了敲石阶这处暗角，轻笑了一句：“对付太阳的女儿，嘴里得含一点比海盐更苦的东西。” #id:c2_moly_03 #spk:inland #passive:inland:6
    看看它裸露在石缝外的根须——漆黑如焦炭，缠得像生铁丝一样紧。凡人若只知拿剑乱砍，连半寸土都刨不开，唯有认得它名字的人才能连根扯出。 #id:c2_moly_04 #spk:logic #passive:logic:8
    呕！别往嘴里塞那玩意儿！光闻一下就苦得我牙根发酸，连刚才那股烤羊脂的香味都被它熏跑了！留它在砖缝里烂掉不好吗？ #id:c2_moly_05 #spk:electrochem #passive:electrochem:8
    食髓越是讨厌它，就越说明它是救命药。拔起来，船长——在这座甜得发腻的宫殿里，清醒比黄金金贵。 #id:c2_moly_06 #spk:endurance #passive:endurance:8
- else:
    墙角那道石缝如今空空荡荡，只剩一点湿黑泥土，还残留着一丝清苦冷香。你的贴身皮囊里正藏着那株黑根白花草。 #id:c2_moly_07 #spk:narrator
}

+ { not ch2_courtyard_moly_taken } [扣住乌黑坚韧的草根硬生生拔出，掐一小截放进齿间细嚼]
    ~ ch2_courtyard_moly_taken = true
    ~ bitterClarity = true
    你两手发力，指节绷得发白，只听石缝深处传来一声细脆的绷断声——整株黑根白花草带着湿泥被你连根拽了出来。 #id:c2_moly_take_01 #spk:narrator #item:give:item_moly_herb #supply:give:morale:1 #flag:bitterClarity:true #clue:clue_moly_antidote #xp:15 #sfx:item_pickup
    你掐下半片指甲盖大小的黑根压在舌底。刹那间，一股宛如冰水灌顶般的尖锐苦汁在喉间炸开，呛得你眼眶发湿，却让连日风浪攒下的倦意一扫而空！ #id:c2_moly_take_02 #spk:narrator
    苦得要命！可头脑也亮得像刚磨好的青铜刃。只要这股苦劲还挂在你的舌根上，无论是女巫的金杯，还是日后更阴冷的鬼地方，都休想轻易把你的魂勾走。 #id:c2_moly_take_03 #spk:inland #passive:inland:6
    你把剩余的花茎仔细裹进衣襟，顺手摘下两片带着苦香的嫩叶放进应急袋，起身拍掉膝上青苔。 #id:c2_moly_take_04 #spk:narrator #cam:reset
    -> DONE
+ [暂不惊动这株奇草，记清位置后退开]
    你深深嗅了一口那股提神的苦香，缓缓退回廊下。 #id:c2_moly_exit #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 庭院热点 3：警惕按剑的菲隆与卡斯托（对话 + 线索 clue_courtyard_crew_warn）
// ----------------------------------------------------------------------------
=== ch2_courtyard_hs_crew ===
右侧大理石廊柱的阴影里，老舵手菲隆和独臂老兵卡斯托背靠石壁站成犄角。两人手指都死死扣在短剑铜柄上，脸色在满院暖光里反而显得紧绷发青。 #id:c2_crew_01 #spk:narrator #cam:hs_courtyard_crew
{ not ch2_courtyard_crew_talked:
    ~ ch2_courtyard_crew_talked = true
    “船长，这院子邪门得很。”菲隆压低嗓音，眼角余光死死锁着石阶上的女人，“先遣队十二个人，全是大嗓门的特洛伊老兵。真要是碰见埋伏，少说也得传出几声惨叫或刀剑响。可咱们在林外守了半个时辰，只听见女人的织布歌声，连半声兵器撞击都没有。” #id:c2_crew_02 #spk:philon #clue:clue_courtyard_crew_warn #xp:10
    { shoutedName:
        卡斯托闷哼一声，独臂把短剑往外拔出半寸：“刚被海神的大浪拍散半条船，如今又撞进一座连敌人在哪儿都摸不着的娘们院子。船长，你一句话，我冲上去一剑劈了她那只金杯！” #id:c2_crew_03a #spk:castor
    - else:
        卡斯托眼神阴沉，独臂把短剑攥得咔咔作响：“在独眼巨人崖下咱们忍了，现在进了这鬼院子可别再装哑巴！先遣队十二个活人凭空蒸发，总不能全被地缝吞了吧？” #id:c2_crew_03b #spk:castor
    }
    冷静点，别让这头独臂猛犬乱扑。对手若能不流一滴血就放倒十二名武装水手，靠的绝不是长矛，而是酒水、熏香或者某种咱们看不见的巫术。 #id:c2_crew_04 #spk:logic #passive:logic:8
    “对了，埃尔佩诺尔那小子呢？”你低声问。菲隆叹了口气：“我勒令他留在海滩看守小艇，可那小子隔着二里地就闻见山上的酒香，嘴馋得直咽口水，只怕盯不住多久。” #id:c2_crew_05 #spk:philon
    听见了吗？那个在木马腹舱里都要偷藏甜酒的少年，正离这满山蜜香越来越近。 #id:c2_crew_06 #spk:inland #passive:inland:9
- else:
    菲隆微微偏头冲石阶方向递了个眼色：“我跟卡斯托给你压着院门退路。要是那女人递吃的喝的，船长，千万先留个心眼。” #id:c2_crew_07 #spk:philon
}

+ { ch2_courtyard_pig_seen } [压低声音告诉他们猪圈里的青铜脚环：“弟兄们没死——他们就在左边石槽边。”]
    卡斯托猛地转头望向猪圈，独眼睁得滚圆，喉咙里挤出一声见了鬼般的低骂：“那……那头啃橡果的大肥猪是波吕忒斯？！她把咱们特洛伊的老兵变成牲口了？！” #id:c2_crew_a1 #spk:castor
    “嘘！”菲隆一把按住他的胳膊，脸色白得像石柱，“既然人还活着，就不能乱杀那女巫——杀了她，谁给弟兄们解咒？船长，得靠你把她的手按死，逼她自己吐出解药。” #id:c2_crew_a2 #spk:philon
    老舵手脑子永远比刀快半拍。先别见血，要拿住她的命门逼她起誓。 #id:c2_crew_a3 #spk:rhetoric #passive:rhetoric:6
    你点点头，拍拍菲隆的臂膀退回院中。 #id:c2_crew_a4 #spk:narrator #cam:reset
    -> DONE
+ [“守好院门，没听见我的口令谁也不许拔剑乱动。”]
    “明白，船长。”菲隆沉声应下，顺手按住了蠢蠢欲动的卡斯托，“我们在门后接应你。” #id:c2_crew_b1 #spk:philon
    你收回目光，转身面向暖白石阶。 #id:c2_crew_b2 #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 庭院热点 4：石阶上捧金杯的喀耳刻（核心交锋 + 白骰识破 / 苦草反制 / 变猪岔路 / 拔剑逼誓红骰）
// ----------------------------------------------------------------------------
=== ch2_courtyard_hs_circe ===
{ not ch2_circe_sworn:
    你踏上被阳光晒得温热的白石阶。女巫喀耳刻赤足立在高处，一袭蜜糖色的轻薄亚麻长裙垂落脚踝，铜红长发松松挽起，腰间斜插着一根削得极细的柳木短杖。 #id:c2_circe_01 #spk:narrator #cam:hs_courtyard_circe #checkpoint:ch2_before_cup
    她并不像海员醉话里那些尖牙利爪的妖婆。她美得从容、暖和，甚至带着几分长年独居者见到新鲜客人时的真诚愉悦。她纤长的指节托起一只錾刻狮纹的宽口金杯，杯里泛着奶白与琥珀交织的浓稠酒香。 #id:c2_circe_02 #spk:narrator
    “渡海而来的疲惫客人，欢迎踏上艾艾亚岛。”喀耳刻微笑着倾身，嗓音低柔得像温水漫过礁石，“风浪把你们的骨头泡冷了吧？先喝一口普拉姆诺斯烈酒拌白奶酪与金蜜——你的同伴们方才可是喝得一滴不剩呢。” #id:c2_circe_03 #spk:circe
    接过来吧！求你了！看看那层泛着金光的蜂蜜沫子，闻闻那股热乎乎的麦芽与甜奶酪味！你浑身都是盐痂和淤青，喝这一口又不会死，难道你真要跟一双这么温柔的眼睛摆臭脸？ #id:c2_circe_04 #spk:electrochem #passive:electrochem:6
    看她左手垂在裙褶里的那根细柳枝！哪有好客的主人递酒时另一只手死死攥着抽畜生的鞭杖？再看金杯内壁——蜂蜜泡底下挂着一圈发灰的药粉！ #id:c2_circe_05 #spk:logic #passive:logic:8
    她的眼睛是纯金色的，像把正午的太阳压进了两枚瞳仁里。别被她温和的嗓音哄骗——对太阳神的女儿来说，凡人跟石槽边那几头猪本来就没多少分别。 #id:c2_circe_06 #spk:inland #passive:inland:8
    她把你当成下一头乖乖钻进围栏的肥猪。要么当场揭穿她的把戏，要么就把那柄沾过特洛伊血的青铜剑架到她白皙的脖子上！ #id:c2_circe_07 #spk:authority #passive:authority:8
    金杯停在你唇前三寸，甜润的热气扑得鼻尖微微发麻。 #id:c2_circe_08 #spk:narrator

    + [盯住金杯酒面与她指尖药粉，冷笑拆穿她的魔药 #check:white:chk_circe_cup_see_through]
        { last_check_passed:
            -> ch2_circe_cup_exposed
        - else:
            -> ch2_circe_cup_expose_fail
        }
    + { ch2_courtyard_moly_taken } [舌底暗含黑根白花草的苦汁，接过金杯一饮而尽后拔剑反制！]
        -> ch2_circe_moly_counter
    + { not ch2_courtyard_moly_taken } [抵不住连日风浪的倦意，接过金杯痛快饮尽]
        -> ch2_detour_turned_to_pig
    + [微笑拱手暂且婉拒：“让我先在院里喘口气，再讨教女主人的美酒。”]
        喀耳刻眉梢微挑，嘴角笑意更深了一分：“请便，谨慎的客人。酒永远是温的，我有的是光阴等你。” #id:c2_circe_back #spk:circe #cam:reset
        -> DONE
- else:
    喀耳刻倚在大理石拱柱旁，指尖轻抚着那只已经倒净的狮纹金杯，唇边挂着一丝棋逢对手般的倦怠笑意。 #id:c2_circe_after_01 #spk:narrator #cam:hs_courtyard_circe
    “你的船员们已经在长厅里洗去盐垢、换上干爽亚麻袍了，伊塔卡的王。”她轻声道，“进来坐吧，灶火正旺，总不好叫救命恩人一直站在风口里。” #id:c2_circe_after_02 #spk:circe
    + { not ch2_cup_taken } [伸手拿走石案上那只曾用来算计你的蜜酒金杯：“留个纪念，免得我记性差。”]
        ~ ch2_cup_taken = true
        喀耳刻低笑出声，坦然松手把沉甸甸的金杯递入你掌心：“拿着吧。不过小心些——端惯了金杯的手，往后再去摸粗糙的船桨，可是会嫌扎手的。” #id:c2_circe_cup_take_01 #spk:circe #item:give:item_golden_cup #sfx:item_pickup
        多漂亮的金爵！哪怕空了，杯底的余香也足够叫人心头发痒。 #id:c2_circe_cup_take_02 #spk:electrochem #passive:electrochem:8
        你把金杯挂上腰带，退回庭院。 #id:c2_circe_cup_take_03 #spk:narrator #cam:reset
        -> DONE
    + [“我这就进厅。”转身面向后方的暖光拱门]
        她微微颔首，衣袂掠过暖白石阶。 #id:c2_circe_after_exit #spk:narrator #cam:reset
        -> DONE
}

// --- 分支 1：无防备饮下金杯 -> 《变猪的王》回溯岔路 ---
=== ch2_detour_turned_to_pig ===
你咽了口唾沫，接过沉甸甸的金杯仰头灌下。甘甜的普拉姆诺斯烈酒混着绵密奶酪滚过喉咙，那一瞬的暖意险些让你舒服得叹出声。 #id:c2_pig_detour_01 #spk:narrator #sfx:gulp_drink
下一息，杯底的甜味骤然化作冰冷黏稠的铁锈。喀耳刻嘴角弯起一抹毫无温度的微笑，抬起细柳杖在你肩头轻轻一点—— #id:c2_pig_detour_02 #spk:narrator #feel:shake:heavy
“好了，满嘴大话的英雄。去石槽边找你的同伴们啃橡果吧。” #id:c2_pig_detour_03 #spk:circe
你的膝盖猛地向后反折，五指在剧烈的麻痒中并拢成坚硬的暗色偶蹄！你拼命张嘴想喊出“拔剑”，喉咙里滚出的却是一声又湿又哑的粗重猪哼！ #id:c2_pig_detour_04 #spk:narrator
不！！站起来！你是攻陷特洛伊的奥德修斯！谁准你四脚趴在温热的石板上拖着肚子走路的？！把剑捡起来——该死的，我的手呢？！ #id:c2_pig_detour_05 #spk:authority #passive:authority:6
呃……别瞎嚎了。说实话，离地这么近闻起来，石槽里那堆拌着蜂蜜的大麦糊好像……确实比海上的发霉硬饼香多了？ #id:c2_pig_detour_06 #spk:electrochem #passive:electrochem:6
沉重的猪栏栅门在你身后吱呀合拢。一头曾令爱琴海闻风丧胆的谋士之王，如今正挤在几头老战友之间，用湿漉漉的鼻子拱开了一颗滚落的橡果。 #id:c2_pig_detour_07 #spk:narrator #detour:turned_to_pig
-> DONE

// --- 分支 2：白骰识破魔药失败（锁定等待调查/拔草） ---
=== ch2_circe_cup_expose_fail ===
你皱起眉指着金杯冷声道：“这酒里下了毒吧？你把我的船员藏哪儿去了？” #id:c2_expose_fail_01 #spk:odysseus
话出口太干瘪，连半点实据都拿不出来。喀耳刻非但没慌，反而掩唇轻笑，端着金杯轻轻晃出一圈金亮酒花。 #id:c2_expose_fail_02 #spk:narrator #vital:morale:-1
“真有趣。你们这些在特洛伊杀红了眼的男人，走到哪儿都疑神疑鬼。”她歪着头打量你，声音温柔得近乎讽刺，“若是我真想毒死客人们，还用得着费劲熬这么香的蜂蜜酒吗？你大可以去院里四处转转，等看出点像样的名堂再来指责主人吧。” #id:c2_expose_fail_03 #spk:circe
空口指控被她四两拨千斤地挡了回来，你的气势顿时矮了半截。先去院里查清肥猪脚上的印记、墙角的奇草或者与船员通通气，攒够实据再来拆穿她。 #id:c2_expose_fail_04 #spk:logic #passive:logic:6
你暗自咬牙，暂时退下石阶。 #id:c2_expose_fail_05 #spk:narrator #cam:reset
-> DONE

// --- 分支 3：白骰识破魔药成功 -> 拔剑逼誓 ---
=== ch2_circe_cup_exposed ===
~ ch2_circe_exposed = true
你没有接杯，反而上前半步，冷冷盯着杯口那层反常静止的蜂蜜泡沫，又扫了一眼她藏在亚麻裙褶后的细柳短杖。 #id:c2_expose_ok_01 #spk:narrator
“普拉姆诺斯酒烈得挂壁，蜂蜜拌奶酪更是浓稠——可你杯沿这圈灰白细粉压根没融进去。”你抬眼直视她纯金色的瞳仁，嗓音冷得像钢，“况且，石槽边那头右后踝箍着伊塔卡山羊铜环的大公猪，半个时辰前还是我船上的副手波吕忒斯。” #id:c2_expose_ok_02 #spk:odysseus
{ last_check_crit == "crit_success":
    漂亮绝伦！连她握着柳杖的那三根手指都僵了一瞬——三百年来，大概头一回有凡人没被她的蜜香熏晕，反而像查验私货的船长一样逐条点破了她的配方！ #id:c2_expose_crit #spk:logic #passive:logic:6
}
庭院里恒春般的暖风骤然一滞。喀耳刻脸上的温和笑意像薄冰般裂开半寸，随即化作某种近乎兴奋的锐利光彩。 #id:c2_expose_ok_03 #spk:narrator
“……了不起。”她缓缓垂下金杯，柳杖在掌心转出一道幽暗弧光，“你不是普通的粗鲁海盗。既看穿了我的待客礼，那你打算拿什么来换回你的船员？” #id:c2_expose_ok_04 #spk:circe
-> ch2_circe_blade_showdown

// --- 分支 4：暗嚼黑根白花草饮杯反制 -> 拔剑逼誓 ---
=== ch2_circe_moly_counter ===
~ ch2_circe_exposed = true
你把舌底那小截黑根狠狠咬碎，尖锐如冰刃的苦汁顺着咽喉先行铺开。接着，你面不改色地接过金杯，迎着喀耳刻含笑的目光一饮而尽！ #id:c2_moly_cnt_01 #spk:narrator #sfx:gulp_drink
甜腻药液刚滑进胃袋，就被黑根白花草的苦劲死死绞住、化作一阵翻涌的热气。喀耳刻眸中闪过一缕得逞的幽光，手腕一翻，细柳短杖轻快点在你肩头—— #id:c2_moly_cnt_02 #spk:narrator
“去吧，新来的猪猡，回石槽里找你的弟兄们！” #id:c2_moly_cnt_03 #spk:circe
一息过去。两息过去。你一动不动地站在暖白石阶上，手指稳稳按上腰间青铜剑柄，甚至还有闲心抹了抹嘴角的蜂蜜渍。 #id:c2_moly_cnt_04 #spk:narrator
喀耳刻瞳孔骤缩，第一次真正变了脸色：“不可能……我的药连神兽都能放倒！你是谁？你从哪座城来？难道你就是那个金杖信使曾预言过的、满脑子诡计的奥德修斯？！” #id:c2_moly_cnt_05 #spk:circe
趁她心神裂开的这一刹那，亮出你的青铜刃！对付神裔女巫，礼貌换不来活人，只有架在咽喉上的冷铁才算数！ #id:c2_moly_cnt_06 #spk:halflife #passive:halflife:6
-> ch2_circe_blade_showdown

// --- 共同汇流：逼迫喀耳刻立誓归还船员人形（红骰 Fail Forward） ---
=== ch2_circe_blade_showdown ===
你手腕一震，三尺青铜短剑呼啸出鞘，寒光斜指喀耳刻颈侧跳动的脉搏！走廊尽头的菲隆与卡斯托同时跨出阴影，剑锋封死退路。 #id:c2_oath_01 #spk:narrator #sfx:sword_draw #feel:shake:light
别只叫她放人——叫她以冥河与永生诸神之名起誓！若她不起大誓，等进了她的屋子、卸了甲胄，她照样有千百种法子把你变成没牙的软虫！ #id:c2_oath_02 #spk:rhetoric #passive:rhetoric:6
压住她！让太阳神的女儿知道，特洛伊的破城者站在这儿，不是为了讨一杯残羹！ #id:c2_oath_03 #spk:authority #passive:authority:6

+ [寒光抵住她的咽喉，逼她立下诸神大誓归还船员并永不加害 #check:red:chk_circe_oath_blade]
    { last_check_passed:
        -> ch2_circe_oath_success
    - else:
        -> ch2_circe_oath_fail
    }

=== ch2_circe_oath_success ===
~ ch2_circe_sworn = true
剑尖稳得没有半分颤抖，冰凉的青铜刃离她白皙的喉结仅剩半指。你的目光沉如黑海，一字一句压下去：“放下柳杖，女巫。以永生诸神与冥河黑水起誓——还我船员人形，并且在我离岛之前，绝不再对我和我的弟兄动半点歹念。” #id:c2_oath_ok_01 #spk:odysseus
喀耳刻凝视着你满是盐霜与战痕的脸，忽地松手让细柳杖滚落石阶，发出清脆的哒响。她竟缓缓屈膝半跪下来，仰起头，金色眼里燃起一种危险而炽热的欣赏。 #id:c2_oath_ok_02 #spk:narrator
“我以浩瀚苍穹、广袤大地与幽暗冥河之水起誓，”她轻声念出古老誓词，尾音带着奇异的震颤，“在艾艾亚岛上，我绝不再谋害奥德修斯与他麾下任何一名水手。收起剑吧，英雄——你的铁器太冷了。” #id:c2_oath_ok_03 #spk:circe
她起身取来一只白玉药膏盒，走下石阶逐一抹在几头肥猪的额间。刹那间，粗黑的鬃毛如潮水般褪尽，弯曲的四蹄舒展成布满老茧的手脚——波吕忒斯与十一名先遣船员赤身跌坐在地，先是茫然摸着自己的脸，随即抱着彼此痛哭失声！ #id:c2_oath_ok_04 #spk:narrator #xp:25
干得漂亮！既救回了弟兄，又按住了一位半神女巫的脖子。连你的肋骨都觉得舒坦了三分。 #id:c2_oath_ok_05 #spk:authority #passive:authority:6
“好了，我履行了誓言。”喀耳刻转身指向后方溢满暖金灯火的宴厅拱门，“长途跋涉的王，你们的衣服已经烤干，热汤和蜂蜜酒都备好了。进来歇歇脚吧——这一次，杯子里没有半点毒药。” #id:c2_oath_ok_06 #spk:circe #objective:穿过暖光拱门步入黄金晚宴长厅，切记在休整中守住归乡之心
你归剑入鞘。庭院已无杀机，可那道暖光拱门后面，隐约飘着比刀剑更难招架的香气。 #id:c2_oath_ok_07 #spk:narrator #cam:reset
-> DONE

=== ch2_circe_oath_fail ===
~ ch2_circe_sworn = true
你猛步上前横剑逼压，不料喀耳刻竟不闪不避，反手并指在你的青铜剑脊上轻轻一敲——一股灼热如正午烈日般的神力顺着剑柄轰然炸进虎口！ #id:c2_oath_fail_01 #spk:narrator #feel:shake:medium #vital:health:-1
短剑脱手飞出，叮当摔在三步外的大理石板上。你踉跄半步稳住身形，虎口震得发麻渗血，却依然死死挡在船员与女巫之间没有退缩半寸。 #id:c2_oath_fail_02 #spk:narrator
喀耳刻低头看了一眼自己微红的指尖，又抬头盯着你毫不退让的眼睛，忽地爆发出一阵清亮舒畅的大笑。 #id:c2_oath_fail_03 #spk:narrator
“好硬的骨头！明明握不住剑了，脖子还不肯弯半分。”她随手折断那根细柳杖扔进石槽，“罢了，三百年来头一回见着这么有意思的凡人。我以冥河之水起誓，不再暗算你们——把你那群吵闹的水手还给你便是。” #id:c2_oath_fail_04 #spk:circe
她挥袖洒出一片带着清苦月桂味的银白药粉。石槽边的肥猪们惨哼着翻滚两圈，鬃毛退散，波吕忒斯等十二名水手浑身发抖地变回人形，扑过来抱着你的靴子泣不成声。 #id:c2_oath_fail_05 #spk:narrator #xp:20
不算体面，甚至有点丢人——但人活下来了，誓也立下了。记住你虎口这道麻劲，她不是普通女人，往后每句话都得留三分神。 #id:c2_oath_fail_06 #spk:endurance #passive:endurance:6
“捡起你的剑，随我进宴厅吧，奥德修斯。”喀耳刻转身走向后方亮着琥珀柔光的拱门，“今晚不谈刀剑，先洗掉你身上这层特洛伊的死灰。” #id:c2_oath_fail_07 #spk:circe #objective:穿过暖光拱门步入黄金晚宴长厅，切记在休整中守住归乡之心
你弯腰拾起青铜短剑，揉着发麻的手腕退回院中。 #id:c2_oath_fail_08 #spk:narrator #cam:reset
-> DONE

// ----------------------------------------------------------------------------
// 庭院热点 5：后方暖光宴厅拱门（推进至黄金晚宴长厅 scene_04_circe_banquet）
// ----------------------------------------------------------------------------
=== ch2_courtyard_hs_arch ===
暖金色的光浪从高大的大理石拱门里缓缓漫出，伴随着壁炉松木爆裂的轻响，以及一阵撩人发困的竖琴低音。 #id:c2_arch_01 #spk:narrator #cam:hs_courtyard_arch
{ not ch2_circe_sworn:
    站住！台阶上那女巫还端着毒酒看着你，石槽里的弟兄们还没变回人形呢——你现在一头扎进她的后屋，是嫌自己变猪的速度不够快吗？ #id:c2_arch_block_01 #spk:logic #passive:logic:6
    先去石阶上直面喀耳刻，把船员的皮讨回来再说。 #id:c2_arch_block_02 #spk:system #cam:reset
    -> DONE
- else:
    先遣队弟兄们已经被女仆领进偏厅沐浴更衣。这时院门外传来一阵慌慌张张的脚步声——负责看守小艇的年轻水手埃尔佩诺尔一路小跑冲进来，看见大家安然无恙，咧嘴笑得像捡了金砖：“船长！菲隆让我来报信，船泊稳了！屋里头是不是开席了？我隔着松树林就闻见蜂蜜烤羊腿啦！” #id:c2_arch_go_01 #spk:elpenor
    菲隆无奈地瞪了他一眼，却也没忍住深吸了一口拱门里飘出来的暖香。十年征战，连老舵手的眼窝都深陷得发黑了。 #id:c2_arch_go_02 #spk:narrator
    + [带着重聚的船员穿过拱门，步入黄金晚宴长厅 ▸]
        你迈过高门槛。海风的咸腥被彻底关在了门外，蜜糖与炭火的暖意瞬间裹住了你的双肩。 #id:c2_arch_go_03 #spk:narrator #cam:reset #scene:scene_04_circe_banquet
        -> ch2_banquet_entry
    + [先在庭院里再留步片刻]
        你停在门槛外，最后回头看了一眼恢复寂静的石槽与廊柱。 #id:c2_arch_stay #spk:narrator #cam:reset
        -> DONE
}

// ============================================================================
// 第二章 · 第二幕：黄金晚宴长厅（scene_04_circe_banquet）
// 核心机制：「再留一天」五步温水循环 + 琥珀滤镜加深 + 任务志静默篡改 + 埃尔佩诺尔生死分水岭
// ============================================================================
=== ch2_banquet_entry ===
黄金晚宴长厅像一只被夕阳泡透的琥珀酒盏。高挑的雪松梁柱间悬满铜油灯，长桌上堆满滴油的烤羊腿、无花果干、白奶酪与永不见底的蜂蜜酒坛，墙边铺着厚得能把人整个吞进去的米利都羊毛软榻。 #id:c2_banq_01 #spk:narrator #scene:scene_04_circe_banquet #amb:amb_circe_hearth #circe_stage:0 #objective:休整船员并向喀耳刻打探归途，切莫在温柔乡里忘掉伊塔卡 #checkpoint:ch2_banquet_day1
铜盆里的热水冒着薰衣草与橄榄油的清气。连平日最爱绷着脸的卡斯托，此刻都靠在墙角大口嚼着热面包，额角那道疤在暖光下显得没那么狰狞了。 #id:c2_banq_02 #spk:narrator
听见了吗？那是你浑身两百块骨头齐声发出的叹息！没有巨石，没有毒箭，没有咸水蛰破虎口的痛——这才是人该过的日子啊，奥德修斯！ #id:c2_banq_03 #spk:electrochem #passive:electrochem:6
确实该让弟兄们吃顿热饭、睡个整觉。你自己的肩膀也快散架了。只是记住：热汤泡久了，刀刃会卷口，水手会忘掉怎么看星象。 #id:c2_banq_04 #spk:endurance #passive:endurance:8
窗外黑船静静浮在浅湾里，潮水温柔地舔着船底。在这里，黑夜和白昼的界线似乎比爱琴海别处要模糊得多。 #id:c2_banq_05 #spk:inland #passive:inland:8
按住 Tab 扫视长厅。你可以在中央软榻休整恢复体格与定神，也可以趁头脑还清醒时调查火盆、与喀耳刻或埃尔佩诺尔深谈，或者望向窗外停泊的黑船铁锚。 #id:c2_banq_06 #spk:system
-> DONE

// ----------------------------------------------------------------------------
// 晚宴热点 1：蜜酒黄金长桌与软榻（温水五步留宿核心循环 + #detour:happy_pig）
// ----------------------------------------------------------------------------
=== ch2_banquet_hs_table ===
{
- circe_stay_stage == 0:
    长桌上的蜜酒冒着细密暖泡，厚实的羊毛软榻就铺在你手边。刚洗去十年烟灰的身躯沉甸甸地发软，只待你歪身靠上去，便能把整片爱琴海的恶浪关在眼皮之外。 #id:c2_tab_s0_01 #spk:narrator #cam:hs_banquet_table #checkpoint:ch2_banquet_day1
- circe_stay_stage == 1:
    你已经在艾艾亚岛歇了五天。烤羊肉的油香比第一夜更熟稔，弟兄们脸上的青紫淤伤都消了大半，大伙儿正捧着大木杯拍桌说笑。软榻陷出的那个窝，恰好贴合你的肩背。 #id:c2_tab_s1_01 #spk:narrator #cam:hs_banquet_table
- circe_stay_stage == 2:
    半个月不知不觉滑进了蜜酒坛底。长厅里的琥珀灯火像是从没熄过，海湾外下着细密温热的秋雨。谁也不再提修补帆索的事，连菲隆都把海图卷起来垫了酒杯。 #id:c2_tab_s2_01 #spk:narrator #cam:hs_banquet_table
- circe_stay_stage == 3:
    两个月过去，两轮圆月在雪松屋顶外悄无声息地胖了又瘦。你的腰带松了一扣，手掌的老茧泡得发白变软。伊塔卡的海风听起来像一个太遥远、太费劲的冷笑话。 #id:c2_tab_s3_01 #spk:narrator #cam:hs_banquet_table
- circe_stay_stage == 4:
    半年了。壁炉里的松木永远烧不完，杯子里的蜂蜜酒永远不会冷。你偶尔想拼出佩涅罗珀眼角的细纹，脑子里浮出来的却只有暖金色的灯影和柔缓琴音。 #id:c2_tab_s4_01 #spk:narrator #cam:hs_banquet_table
- else:
    整整一年。三百六十五个一模一样的黄昏重叠成一池滚烫蜜糖。你已经彻底想不起自己为什么要去扛那把冰冷沉重的船桨，也想不起那座只有石头与山羊的小岛有什么值得拼命回去。 #id:c2_tab_s5_01 #spk:narrator #cam:hs_banquet_table
}

{ circe_stay_stage < 5:
    + [在羊毛软榻上再休整一天，端起温热蜜酒歇歇骨头]
        -> ch2_banquet_stay_one_more_day
- else:
    + [闭上眼，在软榻里再多留最后一个黄昏……]
        -> ch2_detour_happy_pig
}
+ { not ch2_cup_taken } [顺手把长桌主位那只錾纹蜜酒金杯收进怀里]
    ~ ch2_cup_taken = true
    沉甸甸的金杯贴着掌心发暖，好似把整座黄金晚宴的松弛都铸进了金属里。 #id:c2_tab_cup_01 #spk:narrator #item:give:item_golden_cup #sfx:item_pickup
    带在身边吧！哪怕以后再回黑船吹冷风，摸一摸它也能想起今晚有多舒服。 #id:c2_tab_cup_02 #spk:electrochem #passive:electrochem:6
    你把金杯收好，起身退离长桌。 #id:c2_tab_cup_03 #spk:narrator #cam:reset
    -> DONE
+ [撑着桌沿站起身，把酒杯放回木盘]
    { circe_stay_stage >= 3:
        你费了点劲才把发沉的膝盖从羊毛垫里拔出来，眼皮还黏着一股挥之不去的暖倦。 #id:c2_tab_exit_heavy #spk:narrator #cam:reset
    - else:
        你抹去嘴角酒渍，重新环视灯火摇曳的长厅。 #id:c2_tab_exit_light #spk:narrator #cam:reset
    }
    -> DONE

// --- 五步温水推进逻辑 ---
=== ch2_banquet_stay_one_more_day ===
~ circe_stay_stage = circe_stay_stage + 1
{
- circe_stay_stage == 1:
    你松开腰间沉重的剑带，整个人陷进温热的羊毛软榻。热汤滑进胃里，疲惫的船员们终于不用轮流守夜，鼾声此起彼伏地响满偏厅。体格与定神彻底回满。 #id:c2_stay1_01 #spk:narrator #vital:restore:all #circe_stage:1 #corrupt_objective:让伤兵养好筋骨，下旬起锚回伊塔卡 #sfx:warm_chime
    太对了！五天而已，能耽误什么大事？你连打十年仗都没睡过一个囫囵觉，养好筋骨才有力气划船回家嘛！ #id:c2_stay1_02 #spk:electrochem #passive:electrochem:6
    话是没错。伤势全愈了，大伙儿脸色也红润起来。只记着见好就收，别把五天拖成一整个季度。 #id:c2_stay1_03 #spk:logic #passive:logic:8
    你翻了个身，听着炉火噼啪轻响，眼前的光影镀上了一层极舒服的蜜糖色。 #id:c2_stay1_04 #spk:narrator #cam:reset
    -> DONE
- circe_stay_stage == 2:
    ~ stayedLong = true
    又一个十天如温水般滑过指缝。海湾外起了一阵细雨，你顺理成章地摆手推迟了起锚。烤肉与甜酒源源不断，身上的旧创彻底消失，体格与定神满溢得叫人昏昏欲睡。 #id:c2_stay2_01 #spk:narrator #vital:restore:all #circe_stage:2 #flag:stayedLong:true #thought:unlock:th_warm_nest #corrupt_objective:雨季风急，先在艾艾亚岛安顿下来 #sfx:warm_chime
    噢——你听见雨点打在雪松屋檐上的声音了吗？外面那么冷、那么湿，谁会在这个鬼天气出海受罪？再来一坛蜂蜜酒，叫卡斯托别板着脸了！ #id:c2_stay2_02 #spk:electrochem #passive:electrochem:6
    喂……你刚才是不是忘了问船锚的事？怎么感觉我的声音……像隔着一层厚毛毯一样传不过去了…… #id:c2_stay2_03 #spk:authority #passive:authority:8
    屋檐露台那边传来埃尔佩诺尔含糊的醉笑声。那个少年越喝越凶，而你连站起来去拉他一把都懒得动弹。你在温柔乡里扎下了第一截软根。 #id:c2_stay2_04 #spk:inland #passive:inland:8
    你懒洋洋地放下空杯，满厅琥珀光又浓重了一层。 #id:c2_stay2_05 #spk:narrator #cam:reset
    -> DONE
- circe_stay_stage == 3:
    第六十天。没人再数日子，也没人再擦剑。你的体格与定神始终满得发胀，可心里那根绷了十年的弦却彻底泡松了。 #id:c2_stay3_01 #spk:narrator #vital:restore:all #circe_stage:3 #corrupt_objective:伊塔卡的石头太冷了，别辜负今夜的蜜酒与琴声 #sfx:warm_chime
    伊塔卡有什么好？满山扎脚的碎石、瘦巴巴的山羊、还有不知道认不认得你的老屋子！看看这儿——暖风、金爵、永不老去的女主人，你打完十年仗还不配歇一歇吗？！ #id:c2_stay3_02 #spk:electrochem #passive:electrochem:6
    不对……任务……你原本想干什么来着？脑子里那张海图……边缘怎么全被蜂蜜粘糊住了…… #id:c2_stay3_03 #spk:logic #passive:logic:9
    长厅的光线暖得像凝固的松脂。你不自觉地把佩涅罗珀那枚橄榄木戒从指腹转到了掌心背面。 #id:c2_stay3_04 #spk:narrator #cam:reset
    -> DONE
- circe_stay_stage == 4:
    第一百八十天。半年海潮在窗外白白涨落，你的体格饱满、神思甜腻，却连昨天说过什么都记不大真切。 #id:c2_stay4_01 #spk:narrator #vital:restore:all #circe_stage:4 #corrupt_objective:佩涅罗珀是谁？模糊得像上辈子的梦…… #sfx:warm_chime
    别费劲去想那个名字了，听起来冷冰冰的，像块硌牙的干面饼。靠在软垫上听琴声吧，明天……明天永远跟今天一样暖和。 #id:c2_stay4_02 #spk:electrochem #passive:electrochem:6
    醒一醒……哪怕睁开半只眼看看窗外那艘船……你的声音已经细得像一根快断的蛛丝…… #id:c2_stay4_03 #spk:inland #passive:inland:10
    壁炉的橙光把整座大厅烘得近乎发烫。你满足地叹了口气，退离软榻时脚步轻飘飘的。 #id:c2_stay4_04 #spk:narrator #cam:reset
    -> DONE
- else:
    第三百六十五天。整整一年过去，艾艾亚岛的四季连一片树叶都没掉过。你彻底沉进这锅滚烫的蜜糖温水里，连左手无名指曾经戴过什么都快想不起来。 #id:c2_stay5_01 #spk:narrator #vital:restore:all #circe_stage:5 #corrupt_objective:留在这里。这里就是你唯一的家。 #sfx:warm_chime
    终于想通了！什么王冠，什么破城者，什么回不去的破石岛——留在这里吧！再多睡一个黄昏，咱们就再也不必怕海神、怕老去、怕任何人死了！ #id:c2_stay5_02 #spk:electrochem #passive:electrochem:6
    ……再躺下去，就真的醒不过来了。用你最后一点残存的痛觉，去看看窗外那把长满藤壶的铁锚吧…… #id:c2_stay5_03 #spk:inland #passive:inland:11
    你眼神迷蒙地扶住桌沿，再往软榻里沉一步，就会把整个人生都化在这杯蜜酒里。 #id:c2_stay5_04 #spk:narrator #cam:reset
    -> DONE
}

// --- 留宿至第 365 天再点留宿 -> 《快乐的猪》回溯岔路 ---
=== ch2_detour_happy_pig ===
你微笑着挥退了想开口劝你的老舵手菲隆，顺从地倒回那张温暖柔软的米利都羊毛榻，让喀耳刻指尖最后一缕蜜香滑过额角。 #id:c2_happy_pig_01 #spk:narrator #feel:shake:light
这一次，没有人拿细柳杖敲你的肩膀，也没有人往酒里下毒。是你自己一口一口喝光了时间，亲手把特洛伊的铁锈、伊塔卡的呼唤、妻子织布机的咔哒声全塞进了炉灰底下。 #id:c2_happy_pig_02 #spk:narrator
十年过去，二十年过去。黑船在浅湾里彻底烂成一堆爬满白藤壶的沉木。你胖了、软了、皮肤光滑得像没见过风浪的贵族，每天最关心的事，是今晚的烤羊腿刷不刷迷迭香。 #id:c2_happy_pig_03 #spk:narrator
真舒坦啊……谁说非得四条腿走路才算猪呢？有肉吃、有酒喝、不用再记住任何死人的名字，这难道不是凡人梦寐以求的福气？ #id:c2_happy_pig_04 #spk:electrochem #passive:electrochem:6
远方伊塔卡的灯火在无人知晓的冬夜里彻底熄灭了。你翻了个身，在永恒的蜜糖黄昏里心满意足地闭上了眼睛。 #id:c2_happy_pig_05 #spk:narrator #detour:happy_pig
-> DONE

// ----------------------------------------------------------------------------
// 晚宴热点 2：中左抚琴的喀耳刻（对话 + 归途真相 + 追问伊塔卡求婚者白骰）
// ----------------------------------------------------------------------------
=== ch2_banquet_hs_circe ===
长厅左侧的高榻上，喀耳刻怀抱一架镀金龟甲竖琴，赤足垂在厚毯边。她指尖拨出的琴音不急不缓，像一双温热的手，正一下一下抚平你眉心拧了十年的死结。 #id:c2_bcirce_01 #spk:narrator #cam:hs_banquet_circe
{ not ch2_banquet_circe_talked:
    ~ ch2_banquet_circe_talked = true
    见你走近，她并未停手，只抬起那双纯金色的眼眸笑望你：“你比我想的更难放松，奥德修斯。你的船员们一碗热汤就忘了风浪，你却连坐着喝蜜酒，腰杆都还留着拔剑的弧度。” #id:c2_bcirce_02 #spk:circe
    “因为我见过院子里的猪圈。”你淡淡回她。 #id:c2_bcirce_03 #spk:odysseus
    喀耳刻低低笑了一声，琴弦忽地滑出一个微凉的尾音：“我活了太久，久到连山峰塌成碎石都看腻了。那些蠢货水手踏上我的岛，心里装的只有贪嘴与蛮横，变成猪反而让他们活得更诚实些。” #id:c2_bcirce_04 #spk:circe #clue:clue_banquet_circe_loneliness #xp:10
    听出她笑声底下那股漫长到发冷的空洞了吗？永生并不像凡人以为的那样热闹——三百年对着一院子哑巴野兽和不会变老的树叶，她是真的寂寞，也是真的想把一个聪明的活人永远留在枕边。 #id:c2_bcirce_05 #spk:empathy #passive:empathy:8
    “不过我答应过不强留你。”她垂下睫毛，声音沉静下来，“只要你真想走，我就把回家的路告诉你——只是那条路，比你以为的更黑。” #id:c2_bcirce_06 #spk:circe
    “先别急着把船头调向伊塔卡。海神波塞冬的怒意还压在水面上，你们必须先顺着北风驶过世界尽头的洋流，去浓雾笼罩的冥河岸边挖坑祭血，向忒拜的盲眼先知特瑞西阿斯求问归程。” #id:c2_bcirce_07 #spk:circe
    去死人国问路？！疯了吧，好端端的活人为什么要把船划进冥河？！留在这儿喝蜜酒不好吗？！ #id:c2_bcirce_08 #spk:electrochem #passive:electrochem:8
    她说的是实话，没有半句虚言。但你注意到没有——刚才她提起“伊塔卡”三个字时，拨弦的拇指极轻微地停顿了半拍。她知道你家里的某些事，却故意没往下说。 #id:c2_bcirce_09 #spk:logic #passive:logic:9
- else:
    { circe_stay_stage >= 2:
        喀耳刻歪着头拨弄琴弦，眼神温柔得近乎怜惜：“又过了这么多天，你的船锚都没动过一下。怎么，伊塔卡的石头是不是已经没那么挂心了？” #id:c2_bcirce_repeat_warm #spk:circe
    - else:
        喀耳刻轻轻按住琴弦，微笑着看你：“决定好什么时候去见那位盲眼先知了吗？或者，还有什么话想趁炉火暖着问我？” #id:c2_bcirce_repeat_cool #spk:circe
    }
}

+ { not ch2_banquet_suitors_asked } [借着举杯的势头追问她：“刚才提到伊塔卡，你停了半拍——我宫里到底出什么事了？” #check:white:chk_banquet_suitors_intel]
    { last_check_passed:
        -> ch2_banquet_suitors_success
    - else:
        -> ch2_banquet_suitors_fail
    }
+ [“为什么要把我们送去冥河？你明知道活人很难从那儿全身而退。”]
    喀耳刻轻轻拨响一根低音弦，余音像寒潮掠过暖厅：“因为我不掌管死者的命运，奥德修斯。太阳只照亮白昼的海岸，而你欠下的血债与神罚，早已流进了照不见光的海底。只有喝过黑羊血的盲眼先知，才看得清你在雾里的活路。” #id:c2_bcirce_why_01 #spk:circe
    “我会在你们起锚那日，把两头漆黑祭羊拴在船头，再赠你们一阵直抵冥岸的顺风。至于敢不敢砍断缆绳——那是你的事。” #id:c2_bcirce_why_02 #spk:circe
    你记下她的承诺，退回长厅。 #id:c2_bcirce_why_03 #spk:narrator #cam:reset
    -> DONE
+ [什么也不再多问，听完这节琴音后退开]
    镀金竖琴发出绵长温润的震颤，目送你转身离去。 #id:c2_bcirce_exit #spk:narrator #cam:reset
    -> DONE

=== ch2_banquet_suitors_success ===
~ ch2_banquet_suitors_asked = true
~ gotSuitorsIntel = true
你没有逼问，反而端起空杯轻碰她的琴框，放缓嗓音：“你是太阳神的女儿，世上哪只海鸥飞过你的海面，都会把岸上的闲话带给你。告诉我吧，喀耳刻——若伊塔卡早就塌了，我留在这儿反而省心，不是吗？” #id:c2_suitors_ok_01 #spk:odysseus
喀耳刻指尖猛地按停所有琴弦。长厅里甜腻的嗡鸣骤然一清。她盯着你看了三息，轻轻叹了口气，眼里第一次褪去了捉弄与诱哄。 #id:c2_suitors_ok_02 #spk:narrator #flag:gotSuitorsIntel:true #clue:clue_banquet_suitors_intel #xp:25
“真讨厌，骗不过你。”她声音低下去，“听好了——你离开整整十几年，伊塔卡的宫殿早就不是安静的后院了。上百名邻岛的傲慢贵族盘踞在你的橡木长桌旁，日日宰杀你的牛羊、痛饮你的地窖陈酒，逼着佩涅罗珀从他们中间挑一个新王。” #id:c2_suitors_ok_03 #spk:circe
“你妻子用一张永远织不完的寿衣布拖住了他们，可廊柱的暗影里全是盯着宫门的恶犬。将来你若真能活着踏上伊塔卡的石头，千万别像傻瓜一样大摇大摆敲开正门——先看清廊柱阴影下的死角。” #id:c2_suitors_ok_04 #spk:circe
滚烫的杀气瞬间刺穿了你浑身发软的酒意！一百头野狗正在你的大厅里啃你的牛羊、逼你的妻子改嫁！ #id:c2_suitors_ok_05 #spk:halflife #passive:halflife:6
这条消息比十袋黄金还重。把它锁进脑子深处——不管是冥河还是伊塔卡宫门，你都不能再闭着眼睛往前走了。 #id:c2_suitors_ok_06 #spk:logic #passive:logic:6
你郑重向喀耳刻颔首致谢，转身离开高榻。 #id:c2_suitors_ok_07 #spk:narrator #cam:reset
-> DONE

=== ch2_banquet_suitors_fail ===
你试图套她的话，可连日酒香让你的语气显得急躁又生硬：“少卖关子，老实告诉我伊塔卡现在怎么样了！” #id:c2_suitors_fail_01 #spk:odysseus
喀耳刻挑起细眉，重新拨出一串绵软催眠的琶音，笑得像在哄一个闹脾气的孩子：“急什么呢，船长？风浪之外的事离这儿远着呢。多喝两杯，把火盆的烟闻匀了，那些烦心事自然就不重要了。” #id:c2_suitors_fail_02 #spk:circe #vital:morale:-1
你被她四两拨千斤地顶了回来，胸口反倒憋上一股无名烦闷。先去查查火盆里的门道，或者戴上能让你保持清醒的黑根白花草，再回来跟她过招吧。 #id:c2_suitors_fail_03 #spk:rhetoric #passive:rhetoric:6
你压下心火，暂时退开。 #id:c2_suitors_fail_04 #spk:narrator #cam:reset
-> DONE

// ----------------------------------------------------------------------------
// 晚宴热点 3：右侧催眠甜香火盆（线索 clue_banquet_hearth_smoke）
// ----------------------------------------------------------------------------
=== ch2_banquet_hs_hearth ===
长厅右侧立着一只半人高的青铜三足火盆。紫红色的松木炭烧得极旺，却几乎不见呛人的黑烟，只有一缕缕乳白带金的温热轻烟顺着雕花铜盖袅袅散满整座屋子。 #id:c2_hearth_01 #spk:narrator #cam:hs_banquet_hearth
{ not ch2_banquet_hearth_seen:
    ~ ch2_banquet_hearth_seen = true
    别深吸！屏住气，凑近那圈暗红的炭灰细看——松脂和月桂叶底下，混着一把烘得发油的淡灰紫杉籽与干罂粟壳！ #id:c2_hearth_02 #spk:logic #passive:logic:6 #clue:clue_banquet_hearth_smoke #xp:10
    高明得令人脊背发凉。喀耳刻确实守了誓，没在酒里下毒把你们变成猪——她只是在火盆里烧了一点不伤性命、却能把思念和羞耻慢慢泡软的安神迷香。 #id:c2_hearth_03 #spk:logic #passive:logic:8
    难怪每在这儿多睡一天，脑子里那些锋利的声音就越发困倦！她压根不用强绑你，只要火盆一直燃着，你就会自己把回家的念头烧成一撮温吞灰！ #id:c2_hearth_04 #spk:inland #passive:inland:8
    别说得那么难听嘛……不过是一点助眠的香料而已！总比在船舱里闻臭鱼干和呕吐物强一万倍吧？ #id:c2_hearth_05 #spk:electrochem #passive:electrochem:8
- else:
    青铜火盆里的炭火安静地吐着甜烟。识破了其中的紫杉与罂粟末后，你只觉得那股暖香越发像一层套在口鼻上的丝绸。 #id:c2_hearth_06 #spk:narrator
}

+ [抓一把盆边冰凉的干灰抹在鼻下，硬逼自己醒醒神]
    呛人的草木灰味冲得你猛打了个喷嚏，眼眶微微发涩，原本沉重发甜的太阳穴却清亮了不少。 #id:c2_hearth_a1 #spk:narrator
    好样的。清醒往往不怎么好闻，但它能救命。 #id:c2_hearth_a2 #spk:endurance #passive:endurance:6
    你拍净手灰，转身离开火盆。 #id:c2_hearth_a3 #spk:narrator #cam:reset
    -> DONE
+ [不动声色地退回长厅中央]
    甜烟依然无声无息地缠绕着每一根廊柱。你放轻呼吸退开了。 #id:c2_hearth_exit #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 晚宴热点 4：右上露台屋檐醉酒的埃尔佩诺尔（动态反映留宿阶段 + 伏笔）
// ----------------------------------------------------------------------------
=== ch2_banquet_hs_elpenor ===
你顺着石阶望向右上方的露台屋檐。平顶泥瓦没有修护栏，年轻水手埃尔佩诺尔正敞着亚麻衣领坐在高高的檐口边，怀里死死抱着一只快比他胸口还宽的蜂蜜酒陶罐，两条瘦长的小腿悬在夜风里一晃一晃。 #id:c2_elp_01 #spk:narrator #cam:hs_banquet_elpenor
{ not ch2_banquet_elpenor_seen:
    ~ ch2_banquet_elpenor_seen = true
    “嘿！船长！”少年满脸通红，冲你举起沉重的陶罐傻笑，“屋里头火盆太热了，我上屋顶吹吹风！这里的蜂蜜酒真绝了，比咱们在特洛伊抢的那点酸货强出十条街！” #id:c2_elp_02 #spk:elpenor #clue:clue_banquet_elpenor_roof #xp:10
    看看他身后那截陡峭光滑的石砌屋檐，再看看通往露台那架又窄又暗的木梯。一个喝得东倒西歪的少年睡在这儿，只要半夜听见一声急哨猛地爬起来…… #id:c2_elp_03 #spk:inland #passive:inland:8
    你还记得离岸甲板上掠过你眼前那道转瞬即逝的冷影吗？平坦的屋顶，清脆的骨裂——你此刻正站在这道预兆的正下方。 #id:c2_elp_04 #spk:inland #passive:inland:10
    别吓唬自己了，小伙子贪几口杯而已，哪有那么巧摔死？叫他别睡太死就行。 #id:c2_elp_05 #spk:electrochem #passive:electrochem:8
- else:
    { circe_stay_stage >= 2:
        埃尔佩诺尔已经彻底喝瘫在冰凉的檐口边，空酒罐滚在一旁，整个人斜歪在离石阶落差两丈高的边缘打着细碎的呼噜。嘴里含糊不清地念着“船长……阿姐……船桨”。 #id:c2_elp_late_01 #spk:narrator
        你的心口没来由地猛揪了一下。留得太久了——连这孩子都快忘了自己还是一条战船上的水手。 #id:c2_elp_late_02 #spk:empathy #passive:empathy:6
    - else:
        埃尔佩诺尔还在檐口上晃着腿哼小调，嘴里嚼着半颗无花果，冲你傻呵呵地挥手。 #id:c2_elp_early_01 #spk:narrator
    }
}

+ [仰头喝令他把酒罐放下：“别靠着檐口睡！喝醉了踩空连神明都捞不住你！”]
    { circe_stay_stage >= 2:
        少年翻了个身，在梦呓里胡乱摆了摆手：“嗯……知道了船长……吹完这阵凉风我就顺梯子下去……”可他压根没挪动半寸。 #id:c2_elp_a1_late #spk:elpenor
    - else:
        埃尔佩诺尔吐了吐舌头，慌忙往屋顶内侧挪回两尺：“遵命，船长！我醒着呢，只要你吹起锚号，我第一个跑回船上抓桨！” #id:c2_elp_a1_early #spk:elpenor
    }
    你皱眉盯了他片刻，心里那丝不安却怎么也散不干净。你转身走回大厅。 #id:c2_elp_a2 #spk:narrator #cam:reset
    -> DONE
+ [暗自叹口气，退回长厅暖光里]
    风从露台掠过，带回少年断断续续、跑了调的伊塔卡牧羊小曲。 #id:c2_elp_exit #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 晚宴热点 5：左远景窗外生藤壶的黑船铁锚（起锚离岛推进 + 埃尔佩诺尔生死分水岭）
// ----------------------------------------------------------------------------
=== ch2_banquet_hs_anchor ===
你穿过暖洋洋的人群，走到长厅左侧高大的石窗边。推开半扇木百叶，爱琴海微咸的凉风立刻像一记巴掌拍在你发烫的脸颊上。 #id:c2_anch_01 #spk:narrator #cam:hs_banquet_anchor
浅湾里，你们那条陪你杀出特洛伊、逃离独眼巨人的黑船正静静浮在水面。一道粗重的铁锚链斜斜沉进浅滩，链环和水线交界处，已经爬满了一层密密麻麻、惨白坚硬的藤壶与绿锈。 #id:c2_anch_02 #spk:narrator
{ not ch2_banquet_anchor_seen:
    ~ ch2_banquet_anchor_seen = true
    看那层白花花的藤壶吧！船一停下不动，大海就开始悄悄长壳把你封死在岸边。铁锚锈进泥沙里，船员的骨头软进软榻里——再不拔锚，咱们就真要在这座岛上发芽生根了！ #id:c2_anch_03 #spk:endurance #passive:endurance:6 #clue:clue_banquet_barnacles #xp:10
    看看你腰间那枚磨损的橄榄木婚戒，再听听身后屋里叮叮当当的酒杯碰撞声。你不是为了当女巫的宠物才熬过特洛伊十年的。 #id:c2_anch_04 #spk:empathy #passive:empathy:8
- else:
    { circe_stay_stage >= 3:
        铁锚链上的白藤壶已经厚得像裹了一层死骨，黑船的帆布垂头丧气地叠在甲板上，几乎快认不出它曾是一艘战船。 #id:c2_anch_05a #spk:narrator
    - else:
        黑船在浅湾里随潮汐轻轻叩击着锚链，船头那只旧白蜡木桨在余晖里泛着冷硬的哑光。 #id:c2_anch_05b #spk:narrator
    }
}

{ circe_stay_stage < 2:
    // --- 早醒离岛分支（stayedLong = false，埃尔佩诺尔存活！） ---
    你转身朝长厅里的船员扬声下令准备起锚。话音刚落，原本闹哄哄的桌子顿时一静——好几名水手抓着半根羊腿面露哀色，连卡斯托都皱起眉嘀咕：“船长，大伙儿刚洗净身子，这才歇了几天？外头风浪还没摸准，就不能再多留半个月吗？” #id:c2_anch_early_01 #spk:castor
    菲隆虽然慢慢站起身，眼里却也带着掩不住的疲态。你若此刻强行起航，必须压住满屋子贪恋暖床的人心。 #id:c2_anch_early_02 #spk:narrator

    + [指着窗外生满藤壶的黑船铁锚，立下即刻起锚的军令 #check:white:chk_banquet_weigh_anchor]
        { last_check_passed:
            -> ch2_depart_early_persuade_ok
        - else:
            -> ch2_depart_early_persuade_fail
        }
    + [懒得费口舌，硬扛着船员的哀怨与胸口刺痛强令砍缆起航]
        你猛地把佩剑拍在橡木窗台上，冷着脸一字一顿：“不想留在猪圈里烂掉的，半刻后船滩集合！” #id:c2_anch_force_01 #spk:odysseus #vital:morale:-1
        长厅里顿时响起一片低低的怨气与叹息。船员们垂头丧气地放下酒杯，你的心口也像被人拧了一把般发涩，但没人敢违抗伊塔卡之王的死命令。 #id:c2_anch_force_02 #spk:narrator
        -> ch2_depart_early_clean
    + [暂且关上木窗，回长厅再看看喀耳刻或查清四周]
        暖气重新裹上你的脊背。你松开窗栓，退回厅中。 #id:c2_anch_early_back #spk:narrator #cam:reset
        -> DONE
- else:
    // --- 久留惊醒分支（circe_stay_stage >= 2，stayedLong = true，埃尔佩诺尔坠亡！） ---
    窗外的冷风像一根银针狠狠扎进你昏沉的眉心。你的四肢依然沉重得像灌了温热蜂蜜，身后长厅的琴声、烤肉香与软榻正死死拉扯着你的脚后跟。 #id:c2_anch_late_01 #spk:narrator
    老舵手菲隆不知何时走到了你身旁。他头发比初上岛时更白了些，浑浊的眼里藏着压抑许久的焦灼：“船长……再不走，咱们谁也想不起家门朝哪边开了。铁锚快拔不动了。” #id:c2_anch_late_02 #spk:philon
    别走啊！外面是冥河，是死雾，是波塞冬的恶浪！留在这儿吧，你看你的手多暖和，你的伤全都好了！ #id:c2_anch_late_03 #spk:electrochem #passive:electrochem:6
    你必须把这层温水亲手撕破——哪怕扯得满嘴是血。 #id:c2_anch_late_04 #spk:endurance #passive:endurance:6

    + [咬破舌尖，在温水淹过头顶前硬生生砍断滞留的念想，下令起锚！ #check:red:chk_banquet_break_spell]
        { last_check_passed:
            -> ch2_depart_late_break_ok
        - else:
            -> ch2_depart_late_break_fail
        }
    + [手掌无力地滑落窗棂，退回暖融融的长厅]
        “再等一晚……”你含糊地低声道。菲隆盯着你看了两秒，什么也没说，缓缓低下了头。 #id:c2_anch_late_back #spk:narrator #cam:reset
        -> DONE
}

// --- 早醒起锚成功说服 ---
=== ch2_depart_early_persuade_ok ===
~ ch2_banquet_anchor_persuaded = true
你一把推开两扇木窗，让咸涩凛冽的海风直接灌进暖腻的宴厅，抬手直指浅湾里锈迹斑斑的铁锚链。 #id:c2_dep_eok_01 #spk:narrator #xp:20
“都给我醒醒！”你的声音像青铜撞击船钟，震得铜灯轻颤，“看清楚外面那条黑船！咱们刚从猪槽里把自己的皮讨回来，难道现在要自己躺进软榻里、乖乖长成下一批肥猪吗？卡斯托，你的剑生锈了吗？菲隆，你闺女还在伊塔卡岸边等你呢！” #id:c2_dep_eok_02 #spk:odysseus
卡斯托浑身猛地一震，狠狠摔下手里的烤羊骨，一把抄起倚在墙边的短剑：“操！我差点真让蜜酒泡傻了！大伙儿抄家伙，起锚！” #id:c2_dep_eok_03 #spk:castor
菲隆眼里骤然亮起神采，冲你用力一点头，转身大喝着把懒散的水手们一个个从软榻上拽起来。 #id:c2_dep_eok_04 #spk:narrator
-> ch2_depart_early_clean

// --- 早醒起锚白骰失败 ---
=== ch2_depart_early_persuade_fail ===
你冲长厅里喊了一嗓子“收拾东西回船”，声音却被嘻笑声和竖琴乐淹了一半。几名刚死里逃生的水手苦着脸围上来求情，说再多歇两日养足气力。 #id:c2_dep_efail_01 #spk:narrator #vital:morale:-1
你一时竟压不住这股满屋子弥漫的松懈劲。先去查清露台或火盆的隐患，或者换上能提醒众人的旧船桨与婚戒，再来把这群快泡软的兵拉回甲板吧——或者干脆忍着痛直接强令拔锚。 #id:c2_dep_efail_02 #spk:authority #passive:authority:6
你暗叹一声，暂时退离窗边。 #id:c2_dep_efail_03 #spk:narrator #cam:reset
-> DONE

// --- 早醒收束：埃尔佩诺尔平安随船！ ---
=== ch2_depart_early_clean ===
~ stayedLong = false
次日破晓，薄雾还未散尽，全船水手已扛着水囊和干粮齐聚白沙湾。喀耳刻履行诺言，悄无声息地将一公一母两头漆黑祭羊拴在了船头系缆桩旁。 #id:c2_dep_clean_01 #spk:narrator #flag:stayedLong:false
临推舟入海前，山坡石径上忽然滚下一串慌乱的脚步声——年轻水手埃尔佩诺尔顶着一头乱草似的头发、怀里还死抱着半块偷揣的干奶酪，气喘吁吁地扑上甲板！ #id:c2_dep_clean_02 #spk:narrator
“等……等我一下，船长！”少年擦了一把额头冷汗，咧嘴憨笑，“昨晚听了你的话没敢睡在檐口边，幸亏没睡过头！我的桨还在右舷吧？” #id:c2_dep_clean_03 #spk:elpenor
菲隆顺手照着他后脑勺轻拍了一巴掌，笑骂着把他推回桨位。清点人数——除了葬身独眼巨人洞穴的弟兄，踏上艾艾亚岛的活人，一个都没少！ #id:c2_dep_clean_04 #spk:narrator
这一回，你没有把任何人的命留在温柔乡的泥瓦地上。握紧舵把吧，船长，至少你还能干干净净地驶进下一片海。 #id:c2_dep_clean_05 #spk:empathy #passive:empathy:6
-> ch2_sail_to_underworld

// --- 久留惊醒红骰成功 ---
=== ch2_depart_late_break_ok ===
你狠狠一咬舌尖，尖锐腥咸的铁锈味瞬间炸开，把那股缠在脑海里的甜腻烟雾生生劈成两半！ #id:c2_dep_lok_01 #spk:narrator #feel:shake:light #xp:25
“够了！”你反手推翻手边那只盛满蜂蜜酒的银壶，酒液泼在羊毛毯上冒出冷气，“菲隆，吹起锚号！把还在软榻里装死的人全泼冷水浇醒——天亮之前，黑船必须离开这片鬼水湾！” #id:c2_dep_lok_02 #spk:odysseus
你的嗓音沙哑却重回铁石般的冷硬。卡斯托打了个寒颤，终于从迷醉里挣脱出来，跟着菲隆疯了似地挨个踹醒沉睡的弟兄。 #id:c2_dep_lok_03 #spk:narrator
-> ch2_depart_late_tragedy

// --- 久留惊醒红骰失败（Fail Forward：跌跌撞撞被拽上船，仍离岛） ---
=== ch2_depart_late_break_fail ===
你想吼出起锚的军令，喉咙却被蜜糖与火盆甜烟糊得发涩，声音抖得连自己都觉得羞耻。双脚像陷在温热泥沼里一样迈不动半步。 #id:c2_dep_lfail_01 #spk:narrator #vital:morale:-1 #xp:20
“船长，醒醒吧！”老舵手菲隆再也顾不得尊卑，一把攥住你发软的衣领，将一瓢冰冷的海水狠狠泼在你脸上，“再不走，咱们全得烂死在这张热床上！卡斯托，架着船长回船！” #id:c2_dep_lfail_02 #spk:philon
冰水顺着脖颈灌进胸口，刺得你浑身一激灵。羞愧与清醒同时淹了上来——你抹了一把湿漉漉的脸，哑声嘶吼：“松手……我自己能走！全员集合，起锚！” #id:c2_dep_lfail_03 #spk:odysseus
-> ch2_depart_late_tragedy

// --- 久留悲剧收束：埃尔佩诺尔醉酒屋檐坠亡！ ---
=== ch2_depart_late_tragedy ===
~ stayedLong = true
黎明前的起锚号角刺破了艾艾亚岛温吞的薄雾。水手们跌跌撞撞地从宫殿里涌出，有的连靴带都没系紧，嘴里还残留着昨夜发酸的酒气。 #id:c2_dep_trag_01 #spk:narrator #flag:stayedLong:true
就在你们拼死撬起长满白藤壶的沉重铁锚、猛地拉起风帆的刹那，高坡露台屋檐下方忽然传来一声极闷、极短促的坠地重响——像一袋湿透的麦子砸碎在硬石板上。 #id:c2_dep_trag_02 #spk:narrator #sfx:impact_heavy #feel:shake:medium
“埃尔佩诺尔呢？！”卡斯托扫视桨位，突然变了嗓音，“右舷三号桨是空的！” #id:c2_dep_trag_03 #spk:castor
波吕忒斯惨白着脸指着高坡回廊：“我……我刚才跑出大门时听见楼顶有瓦片响……那小子昨晚醉死在露台檐口，听见号角惊醒，忘了找木梯，一脚踩空直接摔下去了！脖子……脖子折得歪到肩头上了！” #id:c2_dep_trag_04 #spk:narrator
你想喊“停船回去收尸”，可喀耳刻赠予的凄厉北风已如巨掌般轰然撞满船帆！黑船失控般劈开白浪窜出港湾，转瞬间就把那座暖金色的宫殿连同石阶下一具尚带余温的年轻尸骨甩进了浓雾深处。 #id:c2_dep_trag_05 #spk:narrator
连一把遮脸的土都没盖上，连一句哭丧的话都没来得及喊。他在你沉迷软榻的那些黄昏里越喝越沉，最后替你的耽搁付了全款。 #id:c2_dep_trag_06 #spk:empathy #passive:empathy:6
你死死扣住湿冷的船舷，指节泛白。这一笔债，海雾前面会有人亲口向你讨。 #id:c2_dep_trag_07 #spk:inland #passive:inland:6
-> ch2_sail_to_underworld

// ----------------------------------------------------------------------------
// 离岛过渡：彻底清除温水滤镜与任务志篡改，驶向第三章冥河祭血坑
// ----------------------------------------------------------------------------
=== ch2_sail_to_underworld ===
顺着喀耳刻呼来的恒定北风，黑船如离弦冷箭般航行了一整日，越过温暖的爱琴海蓝水，直抵太阳永不照耀的大洋尽头。 #id:c2_to_c3_01 #spk:narrator #circe_stage:0 #corrupt_objective:clear #cam:reset #xp:40
温热的蜜酒余味在咸冷的北风里一寸寸剥落。天空迅速褪成一片死气沉沉的铅灰，海面不再起浪，只浮着一层散不去的惨白冰雾。拴在船头的两头黑羊发出不安的低咩，毛皮在寒气里阵阵发抖。 #id:c2_to_c3_02 #spk:narrator
前方焦黑的冻土滩头在雾中显露轮廓。这里没有鸟叫，没有树叶，只有冥河暗流拍击碎冰的空洞回声。你拎起青铜剑与祭羊，独自涉过刺骨的铅灰浅水，踏上死人国的岸边。 #id:c2_to_c3_03 #spk:narrator #scene:scene_05_underworld_pit
-> ch3_pit_entry
