// ============================================================================
// 第一章 · 第一幕：独眼巨人洞穴（scene_01_cyclops_cave）
// 6 处热点：封洞巨石 / 被踩扁的青铜盾 / 粗毛绵羊群 / 烈酒羊皮囊 / 蜷在岩壁下的船员 / 独眼巨人波吕斐摩斯
// ============================================================================

=== ch1_cave_entry ===
火塘里的湿松枝劈啪冒着呛人的浓烟，把这座深不见底的石灰岩洞熏成了一座暗铜色的屠宰场。 #id:c_entry_01 #spk:narrator #scene:scene_01_cyclops_cave #amb:amb_cave_fire #objective:在巨人再次伸手前查清洞穴，寻找活命的破局之法 #checkpoint:ch1_cave_start
洞口已经被一块十人合抱的巨岩死死封住。火光中央，一头山丘般庞大的独眼巨人正倚着石壁大口嚼着羊骨，嘴角挂满乳白色的凝乳与暗红血沫。 #id:c_entry_02 #spk:narrator
角落的阴影里，两名连遗言都没来得及留下的无名船员已经变成了一滩不成人形的碎骨。空气里满是羊膻、焦脂与热铁锈般的血腥味。 #id:c_entry_03 #spk:narrator
别盯着角落里那两滩肉泥看！你的手脚正在发冷，那是猎物在巨兽脚边本能的僵直——保持呼吸，找一根能捅进他喉咙的东西！ #id:c_entry_04 #spk:halflife #passive:halflife:6
冷静点，野狼。你现在拔剑冲上去，下场只会比地上那面被踩扁的盾牌更难看。先用眼睛摸清整座洞穴里的每一块石头、每一只羊和每一囊酒。 #id:c_entry_05 #spk:logic #passive:logic:8
噢，这火塘边暖得要命，烤羊脂的香味混着酒窖里陈年红酒的甜气……不不不，疯了吗，我怎么会在吃人洞里觉得饿？ #id:c_entry_06 #spk:electrochem #passive:electrochem:9
波吕斐摩斯发出了一声震得岩灰簌簌掉落的饱嗝，浑浊的独眼半眯着打量洞里剩下的猎物。你还有机会先借着 Tab 扫视洞穴四周，攒够筹码再上前搭话。 #id:c_entry_07 #spk:system
-> DONE

// ----------------------------------------------------------------------------
// 热点 1：堵死的封洞巨石（洞察被动 + 线索 +2 修正）
// ----------------------------------------------------------------------------
=== ch1_cave_hs_boulder ===
你借着阴影的掩护贴近洞口，仰头打量那块堵死天光的巨大石灰岩。 #id:c_boulder_01 #spk:narrator #cam:hs_cave_boulder
它高逾两丈，厚得像特洛伊城墙的基石，粗糙的石缝里甚至透不进一丝海风。刚才波吕斐摩斯随手把它滚过来时，就像孩童合上一只陶罐的盖子。 #id:c_boulder_02 #spk:narrator
{ not cave_boulder_seen:
    ~ cave_boulder_seen = true
    停下你拔剑的念头，立刻做一道最冷酷的算术。这块石头至少重过二十辆满载青铜的四马战车——就算把全船活人绑在一起推，它也纹丝不动。 #id:c_boulder_03 #spk:logic #passive:logic:6 #clue:clue_cave_boulder #xp:10
    意思是……就算我们今晚趁他睡死一剑割断他的咽喉，明早也没人替我们推开这道门？我们会跟他的臭尸一起活活饿死在这座石棺里？ #id:c_boulder_04 #spk:endurance #passive:endurance:8
    完全正确。不能杀他，至少不能杀彻底——必须留他一口气、逼他自己搬开石头，再想办法从他眼皮底下溜出去。 #id:c_boulder_05 #spk:logic #passive:logic:8
    呵，那就有意思多了。既然刀剑无用，就轮到舌头和酒碗上场了。把名字磨尖一点，船长，咱们要给他编一个连神明都会愣住的谎。 #id:c_boulder_06 #spk:rhetoric #passive:rhetoric:8
    憋屈死了！我情愿跟他拼个鱼死网破，也不想对着一头满嘴羊奶渣的野兽陪笑！ #id:c_boulder_07 #spk:halflife #passive:halflife:9
- else:
    冷硬的封洞巨石纹丝不动。石壁渗出的潮气凉得刺骨，再次提醒你：硬拼杀死巨人等于亲手焊死自己的棺材板。 #id:c_boulder_08 #spk:narrator
}

+ [记下这道致命的算术，退回洞穴暗影]
    你把手掌从冰冷的石面上抽回，心里关于“蛮力破局”的最后一点幻想彻底熄灭。 #id:c_boulder_exit #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 热点 2：被踩扁的青铜盾（线索 +2 修正 + 可拾取装备）
// ----------------------------------------------------------------------------
=== ch1_cave_hs_flat_shield ===
洞穴左下角的血泥里半埋着一面变形的圆盾。那是卡斯托从特洛伊背回来的精炼青铜盾，如今被巨人一脚踩成了薄锡片般的波浪状。 #id:c_shield_01 #spk:narrator #cam:hs_cave_flat_shield
盾面上曾威风凛凛的雄鹰浮雕已经彻底塌陷，边缘沾着发黑的羊粪与战友尚未凝透的血迹。 #id:c_shield_02 #spk:narrator
{ not cave_shield_seen:
    ~ cave_shield_seen = true
    真让人作呕。你亲眼见过这面盾挡住过赫克托耳部下的投矛，可在这头吃人的山怪脚底，它脆得像一块受潮的麦饼。 #id:c_shield_03 #spk:authority #passive:authority:6 #clue:clue_cave_flat_shield #xp:10
    很好，多看它两眼。再有人跟你鼓吹“特洛伊破城者的威名”，你就把这块废铜拍到他脸上。在这座洞里，荣誉换不来半口空气，只有骗局能换命。 #id:c_shield_04 #spk:logic #passive:logic:8
    金属弯折的声音还留在它里面。像一个人在死前没来得及喊出口的名字，被硬生生压扁了。 #id:c_shield_05 #spk:inland #passive:inland:9
- else:
    踩扁的青铜盾在火光反照下泛着扭曲的暗红。 #id:c_shield_06 #spk:narrator
}

+ { not cave_shield_taken } [把这面踩扁的青铜盾从血泥里抠出来，带在身上]
    ~ cave_shield_taken = true
    你用力拔出那块沉甸甸的畸形青铜，泥浆发出黏腻的啵声。盾牌边缘勒得掌心生疼，却莫名让你的胸膛重新涌起一股滚烫的战火。 #id:c_shield_take_01 #spk:narrator #item:give:item_flat_shield #sfx:item_pickup
    拎着它吧！哪怕弯了、扁了、沾满污血，它依然是特洛伊的战利品——拿在手里，就没人敢忘了你是谁！ #id:c_shield_take_02 #spk:authority #passive:authority:8
    愚蠢的负重。拎着这玩意儿只会让你脑子发热、忘记冷静算计。要是待会儿需要低头忍气，记得把它从手上摘下来。 #id:c_shield_take_03 #spk:logic #passive:logic:8
    你把压扁的盾牌挂在臂弯内侧，退回暗处。 #id:c_shield_take_04 #spk:narrator #cam:reset
    -> DONE
+ [留下这块变形的青铜，退回火塘外围]
    你最后看了一眼那只塌陷的青铜雄鹰，转身离去。 #id:c_shield_exit #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 热点 3：蜷缩的粗毛绵羊群（内陆海 DC 10 + 血勇 DC 8 + 线索 +1）
// ----------------------------------------------------------------------------
=== ch1_cave_hs_sheep ===
岩壁中段的阴湿角落里挤着几十头体型硕大的粗毛绵羊。它们比伊塔卡山坡上的绵羊足足高出一倍，卷曲厚重的紫黑色羊毛纠结成团，散发着浓烈温热的腥臊味。 #id:c_sheep_01 #spk:narrator #cam:hs_cave_sheep
{ not cave_sheep_seen:
    ~ cave_sheep_seen = true
    站住，别再往前蹭半步！那头领头的老黑公羊正盯着你的靴子——要是惊动畜群乱撞咩叫，火塘边那尊杀神立刻就会抄起木棒把咱们全砸成肉酱！ #id:c_sheep_02 #spk:halflife #passive:halflife:8 #clue:clue_cave_sheep #xp:10
    等等……别急着走。闻闻这股又厚又暖的羊毛味，看看它们垂到膝弯的长毛。如果明天清晨洞门打开，它们要出去吃草，而一个瞎了眼的牧羊人只能伸手去摸它们的脊背…… #id:c_sheep_03 #spk:inland #passive:inland:10
    绝妙的盲区！巨人视力完好时看不出破绽，可一旦他失去那只独眼，他只能把手掌按在绵羊背上清点牲口——根本摸不到牢牢捆在羊腹底下的活人！ #id:c_sheep_04 #spk:logic #passive:logic:8
    钻在臭烘烘的羊肚子底下爬出去？让伊塔卡之王像一只抓着羊肚毛的跳蚤一样逃命？你听听这像话吗！ #id:c_sheep_05 #spk:authority #passive:authority:8
    活着闻羊骚味，总比死了被巨人剔牙强。把这招记牢了，船长。 #id:c_sheep_06 #spk:endurance #passive:endurance:8
- else:
    肥硕的粗毛公羊在暗处低低呼气，厚重的卷毛像一张天然的暗影帷幕。只要巨人明天早上摸不到羊腹底下，这就是唯一的逃生门。 #id:c_sheep_07 #spk:narrator
}

+ [悄无声息地退开，免得惊动畜群]
    你放轻脚步退回火光边缘，老黑公羊晃了晃犄角，重新低下头反刍。 #id:c_sheep_exit #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 热点 4：烈酒羊皮囊（拾取伊斯马罗斯烈酒囊 + 应急体格补给）
// ----------------------------------------------------------------------------
=== ch1_cave_hs_wineskin ===
火光照不到的近景石缝里，立着你上岛时亲手带来的大号山羊皮囊。木塞上还封着红泥蜡印。 #id:c_wine_01 #spk:narrator #cam:hs_cave_wineskin
那是阿波罗祭司马拉昂在伊斯马罗斯赠给你的陈年黑红酒——按规矩得兑上二十杯清水才能入口，否则一口下去能把壮汉的嗓子烧出火星。 #id:c_wine_02 #spk:narrator
{ not cave_wine_taken:
    ~ cave_wine_taken = true
    拔开塞子！哪怕只拔开一条缝！噢，我的舌头都在发抖——蜂蜜、黑莓、晒焦的橡木桶，还有能把十年的噩梦一笔勾销的烈焰！别全给那头怪物喝光了，留半口给咱们自己！ #id:c_wine_03 #spk:electrochem #passive:electrochem:8
    醒醒，酒鬼。这皮囊不是用来买醉的，是咱们手里唯一能放倒一头半神巨人的武器。不兑水直接满上三碗，足够让他连自己亲爹的名字都想不起来。 #id:c_wine_04 #spk:rhetoric #passive:rhetoric:8
    你在皮囊旁边还摸出了一小罐随船带着的橄榄油膏与干麦饼——至少足够在挨打后吊住一口气。 #id:c_wine_05 #spk:narrator #item:give:item_wineskin #supply:give:health:1 #xp:10 #sfx:item_pickup
- else:
    你拍了拍挎在腰侧沉甸甸的伊斯马罗斯烈酒囊，酒液在皮囊里发出醇厚低沉的晃荡声。它正等着灌进一头蠢巨人的喉咙。 #id:c_wine_06 #spk:narrator
}

+ [把烈酒囊牢牢系在腰间，退回阴影]
    你确认木塞塞紧，带着这枚比长矛更锋利的酒囊退回洞中。 #id:c_wine_exit #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 热点 5：蜷在岩壁下的船员们（对话 + 共情白骰 DC 10）
// ----------------------------------------------------------------------------
=== ch1_cave_hs_crew ===
菲隆、卡斯托和埃尔佩诺尔紧贴着洞底潮湿的石缝蹲在一起，火光把他们惊惶的影子拉扯得支离破碎。 #id:c_crew_01 #spk:narrator #cam:hs_cave_crew
{ not cave_crew_calmed:
    埃尔佩诺尔双膝抱胸，正压抑着喉咙里的干呕；卡斯托仅剩的右手死死攥着一截折断的船桨木刺，眼睛通红地盯着巨人背影；菲隆死命按着他的肩头，额头全是冷汗。 #id:c_crew_02 #spk:narrator
    “船长……”卡斯托声音发抖，却满是拼命的狠劲，“趁他喝奶，咱们一齐扑上去捅他的眼珠子吧！总比蹲在这儿等他挑肥瘦强！” #id:c_crew_03 #spk:castor
    “别犯浑！”菲隆嘶哑地低喝，“刚才两个弟兄怎么死的你没看见？咱们的短剑连他脚踝的厚皮都刺不穿！” #id:c_crew_04 #spk:philon
    “船长，我不想被生吃……我阿姐还在等我带特洛伊的彩布回去呢……”埃尔佩诺尔几乎要哭出声。 #id:c_crew_05 #spk:elpenor
    他们快散架了。要是再没人把这三根快崩断的神经拧回一股绳，等会儿你跟巨人周旋时，只要有一个人失声尖叫，咱们就全完了。 #id:c_crew_06 #spk:empathy #passive:empathy:8
    要是手里有能让大伙儿看见希望的东西——比如看透巨石的办法、那囊烈酒，或者你指间那枚让人想起家的橄榄木戒——现在稳住他们会容易得多。 #id:c_crew_07 #spk:logic #passive:logic:8
- else:
    三人紧挨着岩壁，呼吸已经重新放平稳。菲隆正借着暗影用衣袖悄悄擦干手心的汗，卡斯托把那根磨尖的橄榄木桩藏在身后，冲你极轻地点了点头。 #id:c_crew_08 #spk:narrator
    “都听你的暗号，船长。”菲隆低声说，“只要你把他灌翻，咱们就动手。” #id:c_crew_09 #spk:philon
}

+ { not cave_crew_calmed } [蹲下身，把他们的呼吸重新拉回你手里 #check:white:chk_cave_calm_crew]
    { last_check_passed:
        -> ch1_cave_crew_calm_success
    - else:
        -> ch1_cave_crew_calm_fail
    }
+ [让他们保持安静，自己先退开]
    你竖起食指压在唇边，三人立刻屏住气，重新缩进石壁的暗影里。 #id:c_crew_exit #spk:narrator #cam:reset
    -> DONE

=== ch1_cave_crew_calm_success ===
~ cave_crew_calmed = true
你没有搬出半句特洛伊战场上那套空洞的豪言壮语，只是单膝跪进冰凉的羊粪和尘土里，伸手按住卡斯托发抖的肩和埃尔佩诺尔冰冷的手腕。 #id:c_crew_ok_01 #spk:narrator #clue:clue_cave_crew_steady #vital:morale:1 #xp:20
“听着。卡斯托，把木刺收起来；埃尔佩诺尔，盯着我的眼睛，别看地上的血。”你的声音压得又低又稳，像无风夜里贴着海面滑过的船底。 #id:c_crew_ok_02a #spk:odysseus
“我不会把你们丢在这座石头坟里。一会儿听我跟那家伙搭话，不管我说什么蠢话、起什么假名，都不许出声，等我抬手再动。” #id:c_crew_ok_02b #spk:odysseus
埃尔佩诺尔猛吸了一口气，眼泪止住了；卡斯托盯着你看了两秒，慢慢松开几乎捏断的木刺。 #id:c_crew_ok_03 #spk:narrator
“……十年了，你哪回设局失过手？”菲隆长长吐出一口浊气，嘴角扯出一点干涩的笑，“大伙儿都把心放回肚子里。咱们的船长还在呢。” #id:c_crew_ok_04 #spk:philon
全员定神稳住了。哪怕身陷死局，只要同船的人呼吸还在同一个节拍上，你的舌头就有了敢跟巨兽对赌的底气。 #id:c_crew_ok_05 #spk:empathy #passive:empathy:6
你起身拍掉膝上的灰，重新转向火塘方向。 #id:c_crew_ok_06 #spk:narrator #cam:reset
-> DONE

=== ch1_cave_crew_calm_fail ===
你试图压低声音安抚他们，可话出口时却僵硬得像在校场上点名——“闭嘴，都像个战士一样站好！” #id:c_crew_fail_01 #spk:narrator #vital:morale:-1
卡斯托猛地别过脸，冷笑了一声：“战士？角落里那俩弟兄刚才也是战士，现在连骨头渣都没凑齐！” #id:c_crew_fail_02 #spk:castor
埃尔佩诺尔吓得一哆嗦，差点把膝盖撞在石壁上发出响动。菲隆赶紧一把捂住少年的嘴，回头朝你投来疲惫又失望的一瞥。 #id:c_crew_fail_03 #spk:narrator
你搞砸了。现在他们眼里只剩恐惧和戒备——先去查清洞穴里的生路，拿到点实打实的筹码或饰物，再回来重新安抚他们吧。 #id:c_crew_fail_04 #spk:empathy #passive:empathy:6
你咽下嘴里的苦涩，退回暗影。 #id:c_crew_fail_05 #spk:narrator #cam:reset
-> DONE

// ----------------------------------------------------------------------------
// 热点 6：独眼巨人·波吕斐摩斯（核心交锋 + 诡辩白骰 DC 12 + 四声混战）
// ----------------------------------------------------------------------------
=== ch1_cave_hs_polyphemus ===
你端起一只沾满羊奶渍的粗糙木碗，一步步走进摇曳的篝火光圈。热浪烤得脸颊发紧，波吕斐摩斯身上那股生肉、腐乳与陈年汗垢混杂的恶臭迎面扑来。 #id:c_poly_01 #spk:narrator #cam:hs_cave_polyphemus
独眼巨人懒洋洋地支起一条树干般粗壮的毛腿，额头正中那只比铜盘还大的浑浊独眼转了过来，居高临下地锁住你。 #id:c_poly_02 #spk:narrator
{ not cave_outis_failed_once:
    “呵，好香的红浆水，比山涧里的酸羊奶带劲多了！”波吕斐摩斯粗暴地一把抄起木碗晃了晃，声音震得你耳膜嗡嗡作响，“小虫子，再给我满上！告诉我你叫什么名字，我高兴了，就赏你做我最后一个吃的点心！” #id:c_poly_03 #spk:polyphemus
- else:
    波吕斐摩斯眯起那只布满红丝的独眼，鼻孔里喷出滚烫的浊气：“怎么，滑头的小虫子又凑过来了？刚才是嗓子卡了鱼刺吗？快倒酒，老实报上你的名号！” #id:c_poly_04 #spk:polyphemus
}
他竟敢叫你“小虫子”！把你烧毁特洛伊的青铜剑甩到他脸上，告诉他你叫奥德修斯，是拉厄耳忒斯之子、伊塔卡之王！哪怕死也要站着报出姓氏！ #id:c_poly_05 #spk:authority #passive:authority:8
别犯傻啊！快把船上剩下的金杯和紫布全交出来求他放咱们走吧——我闻见他嘴里的酒气了，他现在心情还算不错，只要讨好他咱们就能多喘两口气！ #id:c_poly_06 #spk:electrochem #passive:electrochem:8
火塘边斜靠着一根成人大腿粗的青橄榄木棍，尖端已经被炭火烤得发红。只要他躺平了，四个人扛起来就能直接捅穿那只独眼！ #id:c_poly_07 #spk:halflife #passive:halflife:10
都闭嘴，轮到我了！他说“告诉我你的名字”——听见那道门缝了吗？如果他待会儿喊救命，山外头那些独眼亲戚一定会问“是谁在害你”。把你的名字做成一座活板门吧，船长：就叫“无名”！ #id:c_poly_08 #spk:rhetoric #passive:rhetoric:8
火光在波吕斐摩斯的独眼里跳动。你拎着酒囊，全洞活人的性命都悬在你下一句出口的称呼上。 #id:c_poly_09 #spk:narrator

+ [微笑举杯：“我的名字叫无名（Outis）。” #check:white:chk_cave_outis]
    { last_check_passed:
        -> ch1_cave_outis_success
    - else:
        -> ch1_cave_outis_fail
    }
+ [挺直脊背，直接献酒并报出真名：“记住，我是伊塔卡之王奥德修斯！”]
    -> ch1_cave_boast_name
+ [“先别急，老兄——容我退后两步把酒囊整利索。”（退回阴影，继续调查洞穴）]
    波吕斐摩斯不耐烦地挥了挥蒲扇般的巨掌，哼了一声继续啃手里的羊腿骨。你趁机退回火圈之外。 #id:c_poly_back #spk:narrator #cam:reset
    -> DONE

// --- 分支 1：诡辩白骰成功（无名骗局大获全胜 + 解锁思维《无名之身 Outis》） ---
=== ch1_cave_outis_success ===
~ cave_escaped_by_outis = true
你把所有王者的架子、十年攻城的火气连同脊背一起折低三寸，脸上挂起一副像爱琴海小商贩般卑微又圆滑的笑，将不兑水的马拉昂红酒满满倾入木碗。 #id:c_outis_ok_01 #spk:narrator
“主人，你问我这微末之人的名号？”你双手奉上酒碗，嗓音平得没有一丝破绽，“我爹娘叫我‘无名’——我的同乡、我的水手，全船上下都管我叫‘无名’。” #id:c_outis_ok_02 #spk:odysseus
{ last_check_crit == "crit_success":
    完美得令人发指！连你眼尾那丝恰到好处的谄媚抖动都像排练过一百遍——要不是我自己住你脑子里，我都快信你真是个没姓没名的干瘪渔夫了！ #id:c_outis_crit #spk:rhetoric #passive:rhetoric:6
}
波吕斐摩斯仰起脖子，咕咚咕咚将整碗烈酒倒进喉咙，又连索两碗。他打了个震天动地的酒嗝，拍着圆鼓鼓的肚皮狂笑：“好！那我就最后再吃掉‘无名’！这就是我给你的待客之礼！” #id:c_outis_ok_03 #spk:polyphemus
烈如熔铜的红酒不出半刻便烧穿了巨兽的脑髓。波吕斐摩斯轰然仰倒在羊粪与干草堆上，嘴里吐出浑浊的暗红酒沫，呼噜声像雷滚过石壁。 #id:c_outis_ok_04 #spk:narrator
你朝阴影里的船员们轻轻一抬手。四个人悄无声息地抬起那根在炭火中烧得通红的粗橄榄木桩，卡斯托独臂死死卡住木身，菲隆握紧尾端，埃尔佩诺尔咬紧牙关顶住你的后腰。 #id:c_outis_ok_05 #spk:narrator
“就是现在——捅！” #id:c_outis_ok_06 #spk:odysseus #sfx:roar_cyclops #feel:shake:heavy
灼热的木尖狠狠贯入那只熟睡的独眼！焦脂与血水滋啦作响，波吕斐摩斯发出撕裂夜空的惨嚎，狂乱地拔出木桩砸碎了半个火塘，滚到封洞巨石旁疯了一样向外求救！ #id:c_outis_ok_07 #spk:narrator
洞外很快响起沉重杂乱的脚步声——山谷里其他独眼巨人被嚎叫惊醒，隔着巨石粗声大喊：“波吕斐摩斯！谁半夜在害你？谁用武力还是诡计伤了你？” #id:c_outis_ok_08 #spk:narrator
瞎眼巨人捂着淌血的眼窝声嘶力竭地尖叫：“朋友们！是‘无名’用诡计害了我！不是武力，是‘无名’！” #id:c_outis_ok_09 #spk:polyphemus
石外静了三秒，接着传来一阵厌烦的哄笑与咒骂：“既然‘无人’害你，那定是宙斯降下的疯病，咱们救不了，自己求你海神老爹去吧！”沉重的脚步很快散了个干净。 #id:c_outis_ok_10 #spk:narrator
天光微亮时，暴怒又剧痛的巨人摸索着推开了封洞巨石，枯坐在洞口，用沾满血痂的巨掌挨个抚过每一头走出洞穴的绵羊脊背——却压根没有摸到你们用柳条死死捆在厚重羊腹下的身体。 #id:c_outis_ok_11 #spk:narrator #thought:unlock:th_outis #xp:40
温热腥臊的羊毛蹭着你的鼻尖，直到海风咸涩的凉意重新扑上脸颊。你活着走出了石棺，代号“无名”。 #id:c_outis_ok_12 #spk:inland #passive:inland:6
你割断柳条，带着残存的船员狂奔向黑船，连滚带爬砍断缆绳推桨离岸！ #id:c_outis_ok_13 #spk:narrator #scene:scene_02_cliff_deck
-> ch1_deck_entry

// --- 分支 2：诡辩白骰失败（锁定等待线索/装备/加点重掷） ---
=== ch1_cave_outis_fail ===
~ cave_outis_failed_once = true
“我的名字叫……无名。”话一出口，你自己的耳根先烧了一下——那个字念得太急、太硬，尾音里还带着十年发号施令改不掉的王者腔调。 #id:c_outis_fail_01 #spk:narrator #feel:shake:medium #vital:morale:-1
波吕斐摩斯猛地停下喝酒的动作，浑浊的独眼死死钉在你脸上，蒲扇般的大手“砰”一声拍在离你膝盖半尺远的岩地上，碎石溅得你满脸生疼！ #id:c_outis_fail_02 #spk:polyphemus
“无名？你当我吃生羊吃坏了脑子？”巨人鼻孔喷着热臭，把木碗重重墩回你面前，“装模作样的滑头小虫！这红水里是不是下了药？先自己给我灌一大口，否则我现在就拧断你的脖子！” #id:c_outis_fail_03 #spk:polyphemus
真狼狈。空口说瞎话可骗不过一头疑心病重的吃人巨兽。 #id:c_outis_fail_04 #spk:rhetoric #passive:rhetoric:6
你被迫仰头吞下一大口未经稀释的马拉昂烈酒，滚烫的火线一路烧穿食道，呛得眼泪直流。波吕斐摩斯看你没当场毒发，才冷哼着摆手把你赶回暗处。 #id:c_outis_fail_05 #spk:narrator
趁他还没彻底翻脸，去把洞里的封洞巨石、踩扁的盾牌、绵羊群、烈酒囊和船员都彻底查清——攒够线索与筹码，或者攒够经验升一级诡辩，你就能重新把这套骗局编圆！ #id:c_outis_fail_06 #spk:system #cam:reset
-> DONE

// --- 分支 3：无检定顺从权威，直接报真名（Fail Forward 血战脱身） ---
=== ch1_cave_boast_name ===
~ cave_escaped_by_outis = false
~ shoutedName = true
你猛地挺直被黑暗压弯的脊梁，下巴微微抬起，像当年站在特洛伊城头宣示胜利一样，把酒碗高高举向火光。 #id:c_boast_01 #spk:narrator
“睁大你那只丑眼记住！”你的声音在岩壁间炸出冷硬的回音，“站在你面前的是伊塔卡之王、特洛伊的破城者——奥德修斯！” #id:c_boast_02 #spk:odysseus
痛快！这才是配得上青铜史诗的骨气！让这头山怪死前也知道是谁进了他的洞！ #id:c_boast_03 #spk:authority #passive:authority:6
你疯了吗？！洞口的石头还堵着呢！你把名字和命一起递到他手心了！ #id:c_boast_04 #spk:logic #passive:logic:6
波吕斐摩斯愣了一瞬，随即爆发出震落岩顶钟乳的狂笑：“好一个大名鼎鼎的奥德修斯！来尝尝我敬你的酒菜！” #id:c_boast_05 #spk:polyphemus #sfx:impact_heavy #feel:shake:heavy #vital:health:-1 #vital:morale:-1
巨掌呼啸着横扫过来，你被气浪掀翻在地，肋骨狠狠磕上尖石；下一瞬，站在你身侧的一名无名船员被巨人一把抓起，在惨叫声中砸向岩壁！ #id:c_boast_06 #spk:narrator
“船长——！”菲隆嘶声怒吼。你吐出一口血沫，趁着波吕斐摩斯大笑着一口闷干那整囊未兑水的烈酒、醉态骤起扑空之际，抓起火塘中烧红的橄榄木桩，带着发疯般扑上来的卡斯托死命捅穿了他的独眼！ #id:c_boast_07 #spk:narrator #sfx:roar_cyclops #feel:shake:heavy
这回没有巧妙的笑话。洞外闻声赶来的巨人们听见波吕斐摩斯嘶吼着“奥德修斯戳瞎了我”，纷纷怒吼着抄起巨石追来！ #id:c_boast_08a #spk:narrator
你们趁着瞎眼巨人摸索滚开洞口的瞬间，抱着羊腹、踩着碎石一路血战狂奔回海滩，拼死砍断锚缆才勉强把黑船推出浪头！ #id:c_boast_08b #spk:narrator #xp:30 #scene:scene_02_cliff_deck
-> ch1_deck_entry
