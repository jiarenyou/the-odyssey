// ============================================================================
// 第一章 · 第二幕：离岸逃亡甲板（scene_02_cliff_deck）
// 5 处热点：船尾十步外的浪柱 / 菲隆磨出血泡的船桨 / 卡斯托通红的双眼 / 发抖的埃尔佩诺尔 / 船头火把与悬崖方向
// ============================================================================

=== ch1_deck_entry ===
暴风雨前的爱琴海黑得像一锅翻滚的柏油。你们的黑船正拼死劈开浪谷，离那片沾血的碎石滩越来越远。 #id:d_entry_01 #spk:narrator #scene:scene_02_cliff_deck #amb:amb_storm_sea #objective:借着黑海风浪稳住全船，决定如何回应悬崖上的诅咒 #checkpoint:ch1_deck_start
“轰隆——！”一块山头般撕裂下来的黑礁石从后方悬崖砸进海面，就在船尾十步之外炸起一道惨白冰冷的滔天浪柱！回落的巨浪把船身狠狠拍歪，咸涩的海水兜头浇透了整块甲板。 #id:d_entry_02 #spk:narrator #sfx:splash_heavy #feel:shake:medium
远方墨蓝色的断崖剪影上，满脸黑血的波吕斐摩斯正高举双臂，嘶哑的咆哮顺着狂风狠狠抽在你耳膜上—— #id:d_entry_03 #spk:narrator
{ cave_escaped_by_outis:
    “躲在臭羊肚底下的懦夫！连姓氏都不敢报的——无名鼠辈！有种把你的真名喊出来，别像条夹尾野狗一样逃跑！” #id:d_entry_04a #spk:polyphemus
- else:
    “奥德修斯！只敢乘醉捅瞎我眼珠的卑鄙贼人！别划了，回来让我亲手撕碎你这所谓的伊塔卡之王！” #id:d_entry_04b #spk:polyphemus
}
听见他在骂你什么吗？！“无名鼠辈”！你可是让特洛伊城墙化作焦炭的男人，难道真要背着这句脏话灰溜溜滚回爱琴海？！ #id:d_entry_05 #spk:authority #passive:authority:8
你的下颌已经咬得发酸，胸口像塞进了一块烧红的煤炭。船头那支火把就在你手边，只要跨上去一步，全海面都能听见你的声音！ #id:d_entry_06 #spk:halflife #passive:halflife:8
按住你那条不值钱的自尊心吧，老兄。先看看还在替你卖命划桨的这群活人，再掂量掂量船尾那道十步外的死线。 #id:d_entry_07 #spk:endurance #passive:endurance:8
狂风卷着浪沫横扫甲板。按住 Tab 扫视甲板上的战友与浪柱，等你拿定主意，再去船头直面悬崖上的咆哮。 #id:d_entry_08 #spk:system
-> DONE

// ----------------------------------------------------------------------------
// 热点 1：菲隆磨出血泡的船桨（对话 + 隐忍红骰修正 +2 + 血泡旧船桨）
// ----------------------------------------------------------------------------
=== ch1_deck_hs_philon_oar ===
老舵手菲隆弓着背坐在左舷，一双粗糙龟裂的大手死死扣在湿滑的白蜡木桨柄上。海风吹开他手腕缠着的破麻布，虎口磨破的血泡正被冰冷的盐水蛰得不住渗血。 #id:d_philon_01 #spk:narrator #cam:hs_deck_philon_oar
每一次拉桨，他肩胛骨上的旧伤都跟着发出一声极轻的闷响，可他压根没往悬崖方向多看一眼。 #id:d_philon_02 #spk:narrator
{ not deck_philon_seen:
    ~ deck_philon_seen = true
    “别回头看那瞎子，奥德修斯。”菲隆咬着牙吐出一口咸水，浑浊却沉静的目光落在你脸上，“十年前在特洛伊海滩，我认识的那个船长绝不忍这口气——谁敢骂他半句，他能把整条船调头杀回去。” #id:d_philon_03 #spk:philon #clue:clue_deck_philon_oar #xp:10
    老舵手喘了口粗气，低头看了一眼自己沾满血痂的指节：“可现在……咱们已经丢了六个弟兄。我老了，船长，我不想再听什么狗屁英雄传说。我只想活着回去见闺女。” #id:d_philon_04 #spk:philon
    听见了吗？那不是怯懦，是一个陪你熬过十年尸山血海的老伙计，把最后一点活下去的指望摊在了你面前。你的英雄梦，拿的是他们的命去填。 #id:d_philon_05 #spk:empathy #passive:empathy:8
    看看他虎口上翻卷的死皮和盐粒。真正硬的骨头从不在船头放狠话，而是在血泡磨烂之后，还肯闷头再划出一千桨。 #id:d_philon_06 #spk:endurance #passive:endurance:8
    菲隆脚边横着一根缠满旧麻布的备用白蜡木桨——正是他刚才磨破手换下来的那把，木柄上还带着他掌心的余温与暗红血印。 #id:d_philon_07 #spk:narrator
- else:
    菲隆闷着头跟涌浪角力，每一下划水都稳得像钉在海面上的铁楔。他用下巴冲远方漆黑的开阔海域点了点：“再划出两箭之地，那瞎子就算搬空山头也砸不到咱们。” #id:d_philon_08 #spk:philon
}

+ { not deck_oar_taken } [弯腰抄起脚边那把血泡旧船桨：“借我使使，老伙计。这回咱们一起划。”]
    ~ deck_oar_taken = true
    木柄又粗又涩，渗进麻布里的海盐立刻扎进你掌心的旧茧。握住它的那一刻，特洛伊青铜剑柄的滚烫错觉竟奇异地退去了几分。 #id:d_philon_take_01 #spk:narrator #item:give:item_blistered_oar #sfx:item_pickup
    菲隆愣了一下，花白胡须底下露出一丝近乎宽慰的笑：“这才像伊塔卡的船长。” #id:d_philon_take_02 #spk:philon
    记得在器物栏换上这把旧桨——如果你真想压住心头那股傲气，手里最好别再攥着那面破铜盾了。 #id:d_philon_take_03 #spk:endurance #passive:endurance:6
    你把船桨靠在舷边，起身退开。 #id:d_philon_take_04 #spk:narrator #cam:reset
    -> DONE
+ [按住菲隆湿透的肩膀，无声地点点头后退开]
    老舵手低哼一声，重新把全身重量压上船桨，带起一片沉重的黑水。 #id:d_philon_exit #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 热点 2：船尾十步外的浪柱（洞察被动 + 解锁第三条隐藏路“船工号子”）
// ----------------------------------------------------------------------------
=== ch1_deck_hs_splash ===
你扶住剧烈摇晃的船舷，眯着眼望向船尾十步之外。那块巨石砸出的深坑正在黑海中缓缓合拢，惨白的沫子像一圈张开的大嘴，差一点就把你们的舵叶整个咬碎。 #id:d_splash_01 #spk:narrator #cam:hs_deck_splash
{ not deck_splash_seen:
    ~ deck_splash_seen = true
    别光顾着发呆，立刻测算弹道！刚才那一石落点偏短十步，是因为瞎眼巨人只能凭声音辨位——他在等船上再传出一点人声，好校准下一块礁石的方位！ #id:d_splash_02a #spk:logic #passive:logic:8 #clue:clue_deck_splash #xp:10
只要你多磨蹭一息或者单独在船头吼一嗓子，下一块黑礁石就会顺着你的嗓音精准劈开船尾龙骨！ #id:d_splash_02b #spk:logic #passive:logic:8
    等等……你听见风向了吗？西北风正从海面斜斜吹上悬崖。如果只有一个人在船头报真名，悬崖上能听得一清二楚；可要是全船一起按着浪涌的节拍吼起老船工号子呢？ #id:d_splash_03 #spk:rhetoric #passive:rhetoric:8
    妙啊！全船乱吼一通粗野的划桨号子——既能把弟兄们憋在胸口那股窝囊火狠狠泄出去，又能让风声和浪声把话糊成一团，叫那瞎子既听不清姓名、又摸不准航向！ #id:d_splash_04 #spk:rhetoric #passive:rhetoric:9
    拿船工号子去堵海神儿子的嘴？够刁钻，也够不要脸。我喜欢这主意。 #id:d_splash_05 #spk:electrochem #passive:electrochem:9
    你已摸清浪柱与风声的窍门——此刻前往船头直面悬崖时，你将多出一条全新的破局思路。 #id:d_splash_06 #spk:system
- else:
    碎浪顺着船尾滑过，远处的悬崖阴影正重新俯下身摸索新的岩石。风正顺着浪脊往岸上刮，每一息都是拿命换来的距离。 #id:d_splash_07 #spk:narrator
}

+ [记清这道浪距与风向，转身回到甲板]
    冰冷的浪沫打湿了你的眉睫，你的头脑反而清醒了几分。 #id:d_splash_exit #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 热点 3：卡斯托通红的双眼（对话 + 权威白骰 DC 10 稳住军心）
// ----------------------------------------------------------------------------
=== ch1_deck_hs_castor ===
独臂老兵卡斯托半跪在甲板中央，本该划桨的右手却死死按在腰间短剑的铜柄上。海风吹开他额角湿透的乱发，那双布满血丝的眼睛正死死瞪着悬崖方向，牙床咬得发白。 #id:d_castor_01 #spk:narrator #cam:hs_deck_castor
{ not deck_castor_calmed:
    “听见那畜生怎么骂咱们的吗？船长！”卡斯托喘得像一头刚从血池里拖出来的公牛，“钻在羊肚子底下的鼠辈！咱们攻破特洛伊的时候，什么时候受过这种鸟气！你一句话，我现在就替你冲崖上骂回去！” #id:d_castor_02 #spk:castor
    他浑身都在冒火，跟你血管里那股战神残焰一模一样。他不是在找死，他只是怕特洛伊留下的最后一点尊严，也随着死在洞里的弟兄一起沉了底。 #id:d_castor_03 #spk:authority #passive:authority:8
    可你要是不现在把他的火压回船桨上，待会儿无论你喊不喊名字，这张发疯的嘴都会替你把船招来祸端！ #id:d_castor_04 #spk:logic #passive:logic:8
    压住他——不是靠低声下气劝说，他此刻只认船长和军令。 #id:d_castor_05 #spk:authority #passive:authority:6
- else:
    卡斯托已经松开剑柄，独臂死死卡住桨杆，跟着菲隆的节拍一下一下猛划，嘴里只剩低沉的喘息。 #id:d_castor_06 #spk:narrator
    “听你的，船长。”他头也不回地嘶声道，“先出这片鬼海，账以后再算。” #id:d_castor_07 #spk:castor
}

+ { not deck_castor_calmed } [抬手死死按住他的肩甲，用军令把他的目光拽回船桨 #check:white:chk_deck_steady_castor]
    { last_check_passed:
        -> ch1_deck_castor_success
    - else:
        -> ch1_deck_castor_fail
    }
+ [暂且不与他争执，退回甲板中央]
    卡斯托喉咙里滚出一声压抑的低吼，眼睛依然没有离开悬崖上那个晃动的巨影。 #id:d_castor_exit #spk:narrator #cam:reset
    -> DONE

=== ch1_deck_castor_success ===
~ deck_castor_calmed = true
你一步跨到他面前，五指如铁钳般扣住他湿冷的青铜肩甲，迫使他迎上你的视线。 #id:d_castor_ok_01 #spk:narrator #clue:clue_deck_castor_steady #xp:20
“手从剑柄上拿开，卡斯托。”你的声音比海风更冷，“你用左臂换来的命，不是让你站在这儿跟一头瞎眼野兽对骂的。拿稳你的桨——这是伊塔卡之王的军令。” #id:d_castor_ok_02 #spk:odysseus
卡斯托通红的眼眶猛地一缩，剧烈起伏的胸膛在三息之间硬生生压了下去。他狠狠啐了一口带血的唾沫到海里，松开剑柄，独臂一把抄起木桨卡在腋下！ #id:d_castor_ok_03 #spk:narrator
“……遵命，船长！”他吼了一声，双脚死死抵住船肋，把满腔邪火全砸进了黑漆漆的海浪里。 #id:d_castor_ok_04 #spk:castor
干得漂亮。威严不是用来向悬崖炫耀的，是用来在风暴里钉住船员脊梁骨的。 #id:d_castor_ok_05 #spk:authority #passive:authority:6
你松开手，转身望向摇晃的船头。 #id:d_castor_ok_06 #spk:narrator #cam:reset
-> DONE

=== ch1_deck_castor_fail ===
你冲他低喝了一声“闭嘴，去划桨”，可海风太大，你自己的声音在浪声里反而显得底气不足。 #id:d_castor_fail_01 #spk:narrator #vital:morale:-1
卡斯托猛地甩开你的手，满脸难以置信地盯着你：“船长，你在怕什么？洞里那俩弟兄的血还没干呢！难道进了这片海，连特洛伊破城者都要夹着尾巴做人了吗？！” #id:d_castor_fail_02 #spk:castor
这句质问像一记耳光扇在你脸上。先去甲板别处查查浪柱和船员们的状况，或者换上能压得住场面的家伙，再回来把这头红了眼的老兵按回座位吧。 #id:d_castor_fail_03 #spk:authority #passive:authority:6
你攥紧拳头，暂时退开一步。 #id:d_castor_fail_04 #spk:narrator #cam:reset
-> DONE

// ----------------------------------------------------------------------------
// 热点 4：发抖的埃尔佩诺尔（对话 + 共情被动 + 内陆海伏笔）
// ----------------------------------------------------------------------------
=== ch1_deck_hs_elpenor ===
右舷缆绳旁，年轻的埃尔佩诺尔像一只被雨水浇透的雏鸟般死死抱着桅索。他嘴唇发紫，湿漉漉的乱发贴在额角，整个人随着船身颠簸止不住地打颤。 #id:d_elpenor_01 #spk:narrator #cam:hs_deck_elpenor
{ not deck_elpenor_seen:
    ~ deck_elpenor_seen = true
    见你走近，少年慌忙把脸埋进袖子里胡乱抹了一把，抬头挤出一个快碎掉的笑：“船……船长，我没吐，也没丢掉船桨……我只是有点冷。” #id:d_elpenor_02 #spk:elpenor #clue:clue_deck_elpenor_fear #xp:10
    别被那副冻僵的样子骗了。仔细看他死死抓着桅索的眼睛——他看的根本不是海里的暗礁，而是你腰间的剑和船头那支火把。 #id:d_elpenor_03 #spk:empathy #passive:empathy:8
    他怕的不是死在海浪里。他怕的是你一时血气上头，真的冲悬崖吼出名字、或者掉头杀回去，把大伙儿全带进万劫不复的深渊。 #id:d_elpenor_04 #spk:empathy #passive:empathy:6
    一阵毫无来由的冷意掠过少年的后颈。在你眨眼的瞬间，海雾在他身后短促地拼出了一截平坦干燥的泥瓦屋顶，还有一声清脆的骨裂——转瞬即逝，只剩风声。 #id:d_elpenor_05 #spk:inland #passive:inland:10
    “船长……”埃尔佩诺尔声音细得几乎要被浪吞掉，“咱们……不回去了吧？就一直往家划，好不好？” #id:d_elpenor_06 #spk:elpenor
- else:
    埃尔佩诺尔依然死死抱着缆绳，眼睛一眨不眨地盯着你的背影，像在等待一场宣判。 #id:d_elpenor_07 #spk:narrator
}

+ [蹲下身替他把缆绳在手腕多绕一圈：“坐稳了。今夜我们只往家划，谁也不回头。”]
    少年的肩膀猛地垮了下来，像是卸掉了千斤重担。他用力点了点头，眼里终于重新有了点活气：“嗯！听船长的！” #id:d_elpenor_a1 #spk:elpenor
    记住此刻他看你的眼神。这份信任很轻，却也重得能压住你喉咙里那口不服气的烈火。 #id:d_elpenor_a2 #spk:empathy #passive:empathy:8
    你拍拍他的后背，转身站起。 #id:d_elpenor_a3 #spk:narrator #cam:reset
    -> DONE
+ [“别抖了，拿稳你手里的绳子。风浪才刚开始。”]
    埃尔佩诺尔缩了缩脖子，不敢再多问半句，只把双臂箍得更紧。 #id:d_elpenor_b1 #spk:elpenor
    你收回目光，退回甲板中央。 #id:d_elpenor_b2 #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 热点 5：船头火把与悬崖方向（M1 终极命运红骰裁决）
// ----------------------------------------------------------------------------
=== ch1_deck_hs_prow_cliff ===
你踩着湿滑倾斜的船板走到船头。松脂火把在狂风里被吹成一道乱舞的猩红火舌，把你的半边脸映得宛如熔铜。 #id:d_prow_01 #spk:narrator #cam:hs_deck_prow_cliff #checkpoint:ch1_deck_before_red
海面另一端，瞎眼波吕斐摩斯立在墨黑的悬崖顶，正摸索着把第二块巨岩搬上肩头。他的咒骂像生锈的铁钩，一字一句往你胸腔里硬拽—— #id:d_prow_02 #spk:narrator
“逃吧！无名鼠辈！等你这辈子烂死在阴沟里，连海风都不会记得你曾来过我的山洞！” #id:d_prow_03 #spk:polyphemus
别忍了！站上船头栏杆！你辛辛苦苦磨穿了十年青春、熬白了双鬓，才把“奥德修斯”四个字刻进爱琴海的石头里——难道最后要被一头独眼畜生抹成“无名”？！喊出来！让他知道是谁赢了他！ #id:d_prow_04 #spk:authority #passive:authority:6
吼死他！我的肺都要炸了！火光在跳，海浪在炸，你的喉咙已经张开了——把名字当成标枪掷到他那张流血的蠢脸上！ #id:d_prow_05 #spk:halflife #passive:halflife:6
闭嘴！两个蠢货！看看头顶聚起来的乌云，那头巨兽的亲爹掌管着这整片黑海！你现在吐出半个真名，就是在拿全船活人的脖子去换三秒钟的痛快！ #id:d_prow_06 #spk:endurance #passive:endurance:8
回头看看菲隆渗血的手，看看卡斯托，看看发抖的埃尔佩诺尔。忍下来，或者另想办法——别把这艘船卖给你的虚荣心。 #id:d_prow_07 #spk:empathy #passive:empathy:8
{ deck_splash_seen:
    风势正好往崖顶吹。如果你想把尊严和性命都攥在手里，现在就是起船工号子的最佳拍点！ #id:d_prow_08 #spk:rhetoric #passive:rhetoric:6
}
海浪托起船头，又狠狠砸落。全船人的呼吸都停在了你的嘴唇边。 #id:d_prow_09 #spk:narrator

+ [站上船头，冲悬崖高呼你的真名与全部头衔！]
    -> ch1_deck_choice_boast
+ [咬紧牙关，低头沉默划桨 #check:red:chk_deck_silent_row]
    { last_check_passed:
        -> ch1_deck_silent_success
    - else:
        -> ch1_deck_silent_fail
    }
+ { deck_splash_seen } [喊起船工号子，用全船怒吼淹没悬崖咒骂 #check:red:chk_deck_sea_chantey]
    { last_check_passed:
        -> ch1_deck_chantey_success
    - else:
        -> ch1_deck_chantey_fail
    }
+ [暂且按住喉头，回头再看一眼甲板上的船员与海浪]
    你死死扣住湿冷的船头木栏，把几乎冲出齿缝的那口气硬按回胸腔，退回甲板。 #id:d_prow_back #spk:narrator #cam:reset
    -> DONE

// --- 结局路线 A：顺从权威，主动高呼真名（3 秒狂欢 -> 海神诅咒） ---
=== ch1_deck_choice_boast ===
~ shoutedName = true
~ m1_deck_outcome = "boast"
你一把抓起船头烈火熊熊的松脂火把，右脚踏上湿滑的船舷横木，任由冰冷的狂风把破旧披风吹得猎猎炸响！ #id:d_boast_01 #spk:narrator #feel:shake:medium #vital:health:1 #vital:morale:1
“听好了，波吕斐摩斯！”你的吼声撕开黑浪，比雷声更锋利，“往后若有任何凡人问起，是谁戳瞎了你那只丑陋的独眼——告诉他，是破城者奥德修斯！拉厄耳忒斯之子，伊塔卡之王！” #id:d_boast_02 #spk:odysseus #sfx:thunder_crack
整整三秒钟，甲板上爆发出了自特洛伊陷落以来最滚烫的狂呼！卡斯托举起单臂嘶吼，几名老兵疯狂拍打船舷，滚烫的荣耀瞬间灌满你冰冷的四肢，连肋骨的旧痛都忘了个一干二净！ #id:d_boast_03 #spk:narrator
太痛快了！听见了吗？这才叫活着，这才叫英雄！哪怕地狱张开大口，也得先念清楚咱们的名号！ #id:d_boast_04 #spk:authority #passive:authority:6
三秒过去了。欢呼声突然卡死在每个人的喉咙里。 #id:d_boast_05 #spk:narrator #sfx:storm_omen #feel:shake:heavy
远方悬崖上，波吕斐摩斯丢开了手里的礁石。他双膝跪倒在黑岩边缘，把沾满血污的巨掌高高伸向漆黑如铁的苍穹，一字一顿地念出了你刚才亲手奉上的全部姓名与父系——向环抱大地的海神波塞冬祈降诅咒。 #id:d_boast_06 #spk:narrator
天空像一块沉重的铅板轰然合拢。船底的海水骤然冷如死铁，菲隆面如土色地停下了船桨。 #id:d_boast_07 #spk:narrator #thought:unlock:th_city_breaker_curse #xp:35
你赢回了那口气，也亲手把整片爱琴海变成了你的仇敌。 #id:d_boast_08 #spk:inland #passive:inland:6
-> m1_epilogue_summary

// --- 结局路线 B 成功：咬牙隐忍，沉默划桨（吞下屈辱，保全全船） ---
=== ch1_deck_silent_success ===
~ m1_deck_outcome = "silent_success"
{ cave_escaped_by_outis:
    ~ shoutedName = false
}
你的嘴唇张开了半寸，那个滚烫的真名已经顶在舌尖，几乎要撞破齿关。你狠狠一咬舌侧，温热腥咸的血味瞬间在口腔里炸开。 #id:d_silent_ok_01 #spk:narrator
疼痛把疯狂叫嚣的战神嗓音生生掐断。你松开火把，默不作声地转过身，屈膝坐回湿冷的船板，一把抓起粗涩的船桨插进漆黑的海水。 #id:d_silent_ok_02 #spk:narrator
“划。”你只吐出这一个字，低沉得像沉底的铁锚，“谁也不准回头。” #id:d_silent_ok_03 #spk:odysseus
{ last_check_crit == "crit_success":
    一滴冷汗顺着你的颧骨滑落。连一向桀骜的权威都在这一刻彻底哑了火——因为你此刻展现出的铁石克制，比任何一声咆哮都更像真正的王者。 #id:d_silent_crit #spk:endurance #passive:endurance:6
}
菲隆深深看了你一眼，用力点头，带着全船船员拼命加速。悬崖上波吕斐摩斯的咒骂越飘越远，狂风把那些冲着“无名”喊出的诅咒撕成碎絮，消散在无边黑浪里。 #id:d_silent_ok_04 #spk:narrator
真憋屈啊，像生吞了一整捧带着铁锈的粗海盐，烧得胃袋发疼。可你数了数甲板上还在喘气的脑袋——今晚，没有谁再因为你的名声送命了。 #id:d_silent_ok_05 #spk:endurance #passive:endurance:6
卡斯托虽然仍有些不甘地紧咬牙关，但风帆已经稳稳吃住了外海的顺风。黑船彻底滑出了投石与神怒的射程。 #id:d_silent_ok_06 #spk:narrator #thought:unlock:th_swallowed_salt #xp:40
-> m1_epilogue_summary

// --- 结局路线 B 失败（Fail Forward）：血勇夺舍，失控喊出真名！ ---
=== ch1_deck_silent_fail ===
~ shoutedName = true
~ m1_deck_outcome = "silent_slip"
你命令自己闭嘴。你的理智已经转身，你的左手已经伸向了船桨——可就在悬崖上传来又一声刺耳讥笑的刹那，某种从特洛伊尸堆里活下来的野兽，猛地从你脊髓深处扑上来咬断了理智的缰绳！ #id:d_silent_fail_01 #spk:narrator #feel:shake:heavy #vital:morale:-1
别想压住我！你以为你还是个讲道理的凡人吗？！十年血火早就把你的喉咙改造成了一门火炮！ #id:d_silent_fail_02 #spk:halflife #passive:halflife:6
连你自己都没看清脚是怎么迈出去的——等你回过神时，你已经失控般扑到船头栏杆上，脖颈青筋暴起，像个疯子一样冲着黑夜撕心裂肺地吼出了那个要命的名字！ #id:d_silent_fail_03 #spk:narrator #sfx:thunder_crack
“我是奥德修斯！拉厄耳忒斯之子！伊塔卡之王！你这瞎眼的蠢猪给我记死了——！” #id:d_silent_fail_04 #spk:odysseus
吼完最后一个字，你才猛地用双手捂住自己的嘴，指尖冰凉发抖。甲板上一片死寂——没有欢呼，只有卡斯托发僵的脸、埃尔佩诺尔惊恐睁大的眼睛，以及菲隆缓缓闭上的双目。 #id:d_silent_fail_05 #spk:narrator
远方悬崖上，波吕斐摩斯发出一声令人毛骨悚然的狂笑，跪倒在地，高声向海神波塞冬献上了你亲口奉出的姓名。乌云如墨汁般倾覆整片海空。 #id:d_silent_fail_06 #spk:narrator #thought:unlock:th_unruly_tongue #xp:30
比傲慢更可怕的是：你明明已经学会了低头，身体里那条失控的舌头却替你点燃了神罚。 #id:d_silent_fail_07 #spk:inland #passive:inland:6
-> m1_epilogue_summary

// --- 结局路线 C 成功：船工号子淹没咒骂（隐匿真名，却滋长食髓狂喜） ---
=== ch1_deck_chantey_success ===
~ m1_deck_outcome = "chantey_success"
{ cave_escaped_by_outis:
    ~ shoutedName = false
}
你没有站上船头报姓氏，而是狠狠一脚踹响船舷木板，抢在海风呼啸的拍点上，用全船水手最熟悉的那副破锣嗓子吼起了老爱琴海的拉纤号子！ #id:d_chantey_ok_01 #spk:narrator #sfx:crew_chant
“嘿哟——老浪头别咬我的船尾板！嘿哟——烂礁石滚回海底喂螃蟹！” #id:d_chantey_ok_02 #spk:odysseus
卡斯托先是一愣，随即咧嘴爆发出野性的大笑，第一个接上了拍子！菲隆跟着吼，连发抖的埃尔佩诺尔都涨红了脸拼命拍打船肋一起嚎叫！ #id:d_chantey_ok_03 #spk:narrator
二十条被海盐腌哑的嗓子拧成一股粗野嚣张的声浪，顺着西北风轰然撞上悬崖，把波吕斐摩斯的咒骂淹了个干干净净！瞎眼巨人听不清半个名字，气急败坏砸出的第二块巨石远远落在了船尾百步之外的空海里！ #id:d_chantey_ok_04 #spk:narrator
漂亮得像一场神迹！既把胸口那团恶气狠狠吐了出来，又没让海神抓到半点把柄！噢，真痛快——现在要是能开一坛冰凉甜润的蜂蜜酒痛饮到天亮，谁还管明天要去哪座岛呢？ #id:d_chantey_ok_05 #spk:electrochem #passive:electrochem:6
小心点，船长。逃出生天时的狂喜比烈酒更容易让人松懈——海雾前面还有更温柔的陷阱在等你。 #id:d_chantey_ok_06 #spk:logic #passive:logic:8
黑船在粗野的歌声中破浪远去，把绝望咆哮的独眼巨人彻底甩进了夜幕深处。 #id:d_chantey_ok_07 #spk:narrator #thought:unlock:th_swallowed_salt #xp:40
-> m1_epilogue_summary

// --- 结局路线 C 失败（Fail Forward）：号子破音，卡斯托怒吼半泄身份 ---
=== ch1_deck_chantey_fail ===
~ shoutedName = true
~ m1_deck_outcome = "chantey_slip"
你吸足一口气刚想喊起号子，一记冷不防扑上船头的咸浪正巧兜头灌进你的嘴里！ #id:d_chantey_fail_01 #spk:narrator #feel:shake:medium #vital:morale:-1
第一声起拍活生生呛成了剧烈的咳嗽与走调的破音。还没等你抹干脸上的海水重新起调，旁边憋了一肚子火的卡斯托误以为你要反击，猛地高举单臂替你扯破嗓子怒吼起来！ #id:d_chantey_fail_02 #spk:narrator
“瞎眼畜生听清楚了——伊塔卡之王万岁！你连咱们船长的草鞋都摸不着！” #id:d_chantey_fail_03 #spk:castor #sfx:thunder_crack
“闭嘴，卡斯托！”你嘶声喝止，可西北风早已把“伊塔卡之王”五个字稳稳送上了悬崖！ #id:d_chantey_fail_04 #spk:odysseus
崖顶的波吕斐摩斯浑身一震。虽然没听全你的本名与父系，但那座海岛的王号已足够他扑通跪地，冲着漆黑的浪涛向波塞冬嘶嚎复仇的誓言。一道冷冽的雷光撕开云层，暴风骤起。 #id:d_chantey_fail_05 #spk:narrator #thought:unlock:th_unruly_tongue #xp:30
你本想耍个两全其美的聪明，结果偏偏栽在一口咸水和自己战友滚烫的忠心上。这就是海上的规矩：计划总在半路走音。 #id:d_chantey_fail_06 #spk:rhetoric #passive:rhetoric:6
-> m1_epilogue_summary

// ============================================================================
// M1 垂直切片收尾汇总（动态回调本幕所有关键选择，触发 #m1_complete）
// ============================================================================
=== m1_epilogue_summary ===
黑船终于彻底滑出独眼巨人之岛的阴影。火把被雨水浇成一缕惨白的轻烟，四周只剩起伏无垠的漆黑海面，以及船底单调而沉重的划水声。 #id:m1_end_01 #spk:narrator #cam:reset #xp:40 #objective:第一章终 · 整理器物与思维阁，准备驶向更深的爱琴海 #checkpoint:m1_complete
{ shoutedName:
    远方的黑云并没有随夜风散开，反而像一只巨大的铁碗死死扣在你们的桅杆上方。海神已经记住了那个在狂风里喊出口的名字——你以为的十天归程，注定要变成一场用血与岁数偿还的漫长漂泊。 #id:m1_end_02a #spk:narrator
- else:
    悬崖与咆哮终于沉进了海平面之下。虽然船上少了几个再也回不去的弟兄，虽然你喉咙里还残留着咸涩与不甘，但海神此刻还没有抓到你的把柄——你们仍是一条隐姓埋名、悄悄向伊塔卡潜行的无名之舟。 #id:m1_end_02b #spk:narrator
}
{ cave_escaped_by_outis:
    你下意识摸了摸自己被海盐泡皱的指节。“无名”救了你们一次，可这个空荡荡的假名也已经在你的骨头里扎下了根。 #id:m1_end_03a #spk:inland #passive:inland:6
- else:
    你摸了摸肋下青紫的淤伤。从木马到洞穴，你一路靠硬骨头与鲜血杀了出来——可爱琴海比任何一座城墙都宽阔，蛮力迟早会撞上劈不开的暗礁。 #id:m1_end_03b #spk:inland #passive:inland:6
}
前方雾气深处，隐约飘来一阵奇异的暖香，混着烤松木、蜂蜜酒与某种温柔得令人警惕的歌声。那是下一座岛屿的轮廓——艾艾亚岛。 #id:m1_end_04 #spk:narrator
第一章《独眼巨人与无名之舟》至此告一段落。你可以在甲板上打开角色栏、器物栏与思维阁，整理刚获得的念头与装备、保存进度，随后继续扬帆驶入第二章。 #id:m1_end_05 #spk:system

+ [迎着那缕混着烤松木与蜂蜜酒的奇异暖风，驶向雾中的艾艾亚岛 ▸]
    -> ch2_courtyard_entry
