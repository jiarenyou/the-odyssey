// ============================================================================
// 第五章 · 无名乞丐（宫门老狗 scene_09_ithaca_gate + 烟火大厅 scene_10_ithaca_hall + 活橄榄树婚床 scene_11_olive_bed_dawn）
// 核心机制：
//   - 开场发出 #hud_shatter:0 #seal_attr:clear #protagonist:beggar
//   - 5.1 宫门与老猎犬阿尔戈斯（gotSuitorsIntel / hs_gate_pillar_shadow 解锁廊柱阴影假装系鞋带送别 + th_old_dog_tail）
//   - 5.2 安提诺俄斯木凳回调第 1 章（chk_hall_stool_endure 红骰 Fail Forward / 暴起掀桌血洗）
//   - 5.3 佩涅罗珀炉边暗语 + 古角弓思维合鸣拉弓（chk_hall_string_bow + 10 枚思维专属共鸣短句）+ 四路大厅裁决
//   - 5.4 活橄榄树不动之床试探 -> 导向 4 个 550~680 字并列正式终局
// ============================================================================

=== ch5_gate_entry ===
晨雾散去后，伊塔卡的太阳晒在粗糙石灰岩宫墙上，暖得带着一股羊膻、干草与陈年橄榄油的烟火味。你披着老牧猪人借你的破烂粗麻袍，手拄一根歪斜的木拐，像一截被海潮吐回石滩的旧枯木，一瘸一拐停在了自家宫门外。 #id:c5_gate_e01 #spk:narrator #scene:scene_09_ithaca_gate #amb:amb_horse_creak #hud_shatter:0 #seal_attr:clear #protagonist:beggar #objective:隐匿身份查探伊塔卡宫门，告别老猎犬阿尔戈斯并潜入大厅 #checkpoint:ch5_gate_start
主桅上的誓言早已随断桅沉进海底，九日漂流里碎掉的感官与神智此刻一并回到这具满是旧疤的躯壳里——只是镜中那个金盔闪耀的特洛伊破城者彻底没了踪影，留在石阶下的，是一个眼窝深陷、须发灰白的无名老乞丐。 #id:c5_gate_e02 #spk:narrator
宫门内传来肆无忌惮的祝酒哄笑、烤羊肉的焦香与粗糙的琴声。上百名来自诸岛的求婚者正把你父亲留下的牛羊当成自己的宴席，在自家厅堂里昼夜挥霍。 #id:c5_gate_e03 #spk:narrator
可你的目光几乎立刻被墙根左下角那堆发臭的干草与骡粪死死钉住了——那里趴着一头瘦得肋骨根根可见、皮毛灰白生满蜱虫的瞎眼老猎犬。 #id:c5_gate_e04 #spk:narrator
那是阿尔戈斯。二十年前你亲手抱进怀里喂山羊奶的小猎犬，如今连站起来扑向你的力气都没有了。 #id:c5_gate_e05 #spk:empathy #passive:empathy:6
{ gotSuitorsIntel:
    喀耳刻在艾艾亚岛的暗讯此刻派上了用场：你早已摸清宫门外求婚者眼线的站位规律，先去看看中左方的石廊阴影死角，兴许能找到不惊动醉汉的藏身盲区。 #id:c5_gate_e06a #spk:logic #passive:logic:6
- else:
    右侧石阶上靠着两名举爵哄笑的求婚者守卫，眼神正不怀好意地往这边瞟。别急着暴露自己——按住 Tab 先观察石廊阴影、守卫、老猎犬与橡木宫门。 #id:c5_gate_e06b #spk:logic #passive:logic:6
}
-> DONE

// ----------------------------------------------------------------------------
// 宫门热点 1：中左石廊幽暗阴影死角（gotSuitorsIntel 直接显影或白骰 chk_gate_shadow_spot -> clue_gate_blind_spot）
// ----------------------------------------------------------------------------
=== ch5_gate_hs_pillar_shadow ===
粗糙的石灰岩廊柱在午后斜阳里拉出一道狭长而幽暗的阴影，紧贴着墙根干草堆的侧缘，恰好挡住了宫门石阶上那两名守卫大半个视野。 #id:c5_pil_01 #spk:narrator #cam:hs_gate_pillar_shadow
{ gotSuitorsIntel and not ch5_gate_blind_spot:
    ~ ch5_gate_blind_spot = true
    你顺着喀耳刻早先提点过的宫廷格局扫了一眼廊柱角度，瞬间把守卫的视线死角算得一清二楚——只要靠进柱影里假装低头系破草鞋的麻绳，阶上那两个醉鬼就只能看见你佝偻的脊背，绝看不见你伸进干草堆的那只手！ #id:c5_pil_intel #spk:logic #passive:logic:6 #clue:clue_gate_blind_spot #xp:15
    机智不只是用来骗怪物和挖陷阱的，船长。有时候，它也能替你偷出三息不必惊动任何人的温柔。 #id:c5_pil_intel_2 #spk:empathy #passive:empathy:6 #cam:reset
    -> DONE
}
{ ch5_gate_blind_spot:
    这道狭长的廊柱阴影像一顶天然的斗篷垂在干草堆旁。背对石阶蹲下系草鞋，守卫绝看不清你的手指。 #id:c5_pil_seen #spk:narrator #cam:reset
    -> DONE
}
你眯起眼，估算着廊柱投下的暗影宽度与右侧石阶守卫晃动酒碗的间隙。只要能卡准那道盲区，你就能在不引起半点怀疑的前提下贴近墙根。 #id:c5_pil_02 #spk:narrator

+ [借石廊幽暗死角测算守卫视线与阶梯盲区 #check:white:chk_gate_shadow_spot]
    { last_check_passed:
        -> ch5_gate_shadow_ok
    - else:
        -> ch5_gate_shadow_fail
    }
+ [装作找阴凉歇脚的老乞丐，暂时离开廊柱]
    你扶着木拐咳了两声，慢吞吞挪开半步。 #id:c5_pil_exit #spk:narrator #cam:reset
    -> DONE

=== ch5_gate_shadow_ok ===
~ ch5_gate_blind_spot = true
三息之内，你把石阶坡度、日影倾角与醉汉转头的节拍全算进了脑子里！只要贴着廊柱内侧背对石阶蹲下，假装重新绑紧松开的破草鞋绳，你的右手正好能稳稳伸进干草堆阴影，摸到老猎犬阿尔戈斯的耳根——而阶上那两个蠢货连半点破绽也看不出来！ #id:c5_pil_ok_01 #spk:logic #passive:logic:6 #clue:clue_gate_blind_spot #xp:20
绝妙的死角。既守住了无名乞丐的伪装，又不必眼睁睁看着老狗孤独咽气。 #id:c5_pil_ok_02 #spk:empathy #passive:empathy:6 #cam:reset
-> DONE

=== ch5_gate_shadow_fail ===
阶上那名守卫恰好端着酒碗偏过头来骂了一句脏话，惊得你连忙低头缩回廊下，一时没来得及量清柱影与干草堆的准确夹角。 #id:c5_pil_fail_01 #spk:narrator
别急，先去右侧敷衍一下守卫，或者翻出身上带着的旧海图与思维阁里的冷静念头，再回来测准这道阴影死角。 #id:c5_pil_fail_02 #spk:logic #passive:logic:6 #cam:reset
-> DONE

// ----------------------------------------------------------------------------
// 宫门热点 2：左下干草堆旁的老猎犬阿尔戈斯（5.1 核心高光 + th_old_dog_tail）
// ----------------------------------------------------------------------------
=== ch5_gate_hs_argos ===
{ ch5_argos_resolved:
    干草堆上安静无声。老猎犬阿尔戈斯蜷着瘦骨嶙峋的身子，彻底闭上了那双等了你整整二十年的浑浊眼睛。阳光落满它灰白的毛背，像一层温暖的旧羊毛毯。 #id:c5_arg_done #spk:narrator #cam:hs_gate_argos
    + [默默移开视线，记住干草堆里那声极轻的尾巴敲响]
        你收紧粗糙的麻袍领口，转身面对石砌宫门。 #id:c5_arg_done_exit #spk:narrator #cam:reset
        -> DONE
}
你放慢脚步，停在墙根散发着酸腐气味的干草与粪堆三步之外。那头生满蜱虫、几乎与枯草融为一色的瘦弱老狗本来一动不动，宛如早已僵透。 #id:c5_arg_01 #spk:narrator #cam:hs_gate_argos
可海风刚把你身上那股洗不掉的盐味、旧松脂味与骨血里熟悉的气息吹过去半寸——阿尔戈斯猛地竖起了那对早已聋了一半的灰白长耳！ #id:c5_arg_02 #spk:narrator
“呜……呜……”它嗓子里挤出一声极细微、几乎要被宫门里的哄笑声淹没的呜咽。它拼尽浑身最后一点微弱气力想撑起前爪向你扑过来，可枯瘦的后腿连半寸也抬不动，只能乖顺地把两只耳朵垂贴在脑门上，在干草堆里极轻、极慢地摇了两下毛茸茸的尾巴。 #id:c5_arg_03 #spk:argos
整座伊塔卡王宫，没人认出这身破麻布底下站着谁。只有这头被主人遗忘在粪堆旁二十年的老猎犬，闻见第一缕风就认出了你。 #id:c5_arg_04 #spk:empathy #passive:empathy:6
小心右侧石阶上那两双醉眼！你要是此刻大喊一声扑过去，大厅里的求婚者立刻就会起疑；可你要是冷着脸头也不回走过去……它撑不到今晚日落了。 #id:c5_arg_05 #spk:logic #passive:logic:6

+ { gotSuitorsIntel or ch5_gate_blind_spot or has_clue("clue_gate_blind_spot") } [借廊柱阴影死角蹲下假装系草鞋绳，背对守卫将掌心轻轻贴上阿尔戈斯温热的耳根]
    -> ch5_argos_shadow_farewell
+ [管不了阶上的醉汉了！大步上前蹲下抱住老狗，哽咽着低唤它的名字：“阿尔戈斯……”]
    -> ch5_argos_open_greet
+ [硬起心肠咽下喉头酸涩，一语不发从干草堆旁移步走过]
    -> ch5_argos_cold_pass
+ [先退开半步，去看看石廊阴影里有没有不惊动守卫的空隙]
    阿尔戈斯浑浊的眼珠依然温顺地追着你的破草鞋。你咬紧牙关退回廊下。 #id:c5_arg_wait #spk:narrator #cam:reset
    -> DONE

// --- 高光解法：廊柱阴影假装系草鞋送老狗最后一程（零怀疑 + th_old_dog_tail） ---
=== ch5_argos_shadow_farewell ===
~ ch5_argos_resolved = true
~ greetedArgos = false
你故意拖着木拐一瘸一拐挪进中左廊柱的暗影死角，嘴里含糊抱怨着草鞋带子断了，背对石阶缓缓蹲下身。阶上两名守卫扫了一眼你佝偻发抖的破麻布背影，不屑地嗤笑一声，又碰起了铜酒爵。 #id:c5_arg_sh_01 #spk:narrator #flag:greetedArgos:false #thought:unlock:th_old_dog_tail #xp:30
趁着阴影遮住双臂，你伸出那只沾过特洛伊烟灰、勒过塞壬麻绳、此刻满是裂口与海盐的粗糙手掌，极轻极稳地贴在了阿尔戈斯温热瘦削的耳根上，顺着它斑白的脊背慢慢抚过两寸。 #id:c5_arg_sh_02 #spk:narrator
“干得好，老伙计……”你把嗓音压得像干草摩擦般细微，“我回来了。别再撑着等了，睡吧。” #id:c5_arg_sh_03 #spk:odysseus
阿尔戈斯把沉重冰凉的鼻尖轻轻蹭进你的掌心，喉咙里滚出一声满足得近乎叹息的轻哼。尾巴在枯草上极缓地敲完最后一下，它浑浊的眼皮安安静静地合上了。 #id:c5_arg_sh_04 #spk:argos
没有惊动半个守卫，也没有辜负二十年无声的守候。你用指背在阴影里飞快抹去一滴滚烫咸水，系好草鞋绳重新站起身。 #id:c5_arg_sh_05 #spk:empathy #passive:empathy:6 #cam:reset
-> DONE

// --- 公开唤狗线：赢得拥抱，但守卫起疑（greetedArgos = true，大厅木凳红骰 -2） ---
=== ch5_argos_open_greet ===
~ ch5_argos_resolved = true
~ greetedArgos = true
去他的隐忍，去他的眼线！你扔下木拐大步跨出廊柱，不顾浑身恶臭直接跪在干草堆旁，双手紧紧抱住老狗瘦骨嶙峋的脖颈，声音彻底哽咽：“阿尔戈斯……我的好伙计，是我回来了……” #id:c5_arg_op_01 #spk:odysseus #flag:greetedArgos:true #thought:unlock:th_old_dog_tail #xp:25
阿尔戈斯用干裂的舌头轻轻舔过你虎口上的老茧，尾巴欢快而艰难地拍打两下枯草，随即安详地垂下头，在你的怀里彻底咽下了最后一口气。 #id:c5_arg_op_02 #spk:argos
“喂！那边的死老头！”石阶上骤然响起尖刻的喝问，一名求婚者守卫眯着醉眼走了两步下来死死打量你，“一个外乡要饭的，怎么认得奥德修斯当年养的猎犬名字？滚进大厅里去，让安提诺俄斯老爷好好瞧瞧你的真面目！” #id:c5_arg_op_03 #spk:narrator #feel:shake:light
糟了——你送了老狗最体面的一程，可阶上的眼线已经把你的背影盯死了。一会儿进了烟火大厅，安提诺俄斯那群恶客绝不会轻易放过你。 #id:c5_arg_op_04 #spk:logic #passive:logic:6 #cam:reset
-> DONE

// --- 冷漠走过线：绝对安全，但内心彻底结冰 ---
=== ch5_argos_cold_pass ===
~ ch5_argos_resolved = true
~ ch5_argos_cold = true
~ greetedArgos = false
你死死按住胸口发痛的肋骨，把脸偏开，连半寸余光也没再分给那堆干草。你是来夺回王宫的幽灵，不能为一条快死的老狗赔上二十年忍耐。 #id:c5_arg_cd_01 #spk:narrator #flag:greetedArgos:false #vital:morale:-1 #xp:15
身后干草堆里传来一声极其微弱、带着困惑与委屈的轻呜。尾巴在地上顿了一息，彻底不再动了。 #id:c5_arg_cd_02 #spk:argos
你保住了万无一失的伪装。可迈向宫门石阶的那一步，脚底板却冷得像又踩回了冥河滩头的浮冰。 #id:c5_arg_cd_03 #spk:inland #passive:inland:6 #cam:reset
-> DONE

// ----------------------------------------------------------------------------
// 宫门热点 3：右侧宫门石阶举爵哄笑的求婚者守卫（白骰 chk_gate_bluff_guards + 应急补给）
// ----------------------------------------------------------------------------
=== ch5_gate_hs_suitor_guards ===
宫门右侧石阶上，两名披着紫红羊毛斗篷的年轻贵族扈从歪歪斜斜靠着石狮，手里晃荡着从你家地窖里偷出来的黑陶酒爵。 #id:c5_grd_01 #spk:narrator #cam:hs_gate_suitor_guards
见你这身满是补丁与海盐渍的破麻布凑近，高个子守卫立刻把酒渣泼在你脚边，大笑着冲同伴起哄：“瞧瞧海风又吹来一具什么老骨头！老东西，想讨剩肉吃，先给爷俩学两声山羊叫听听！” #id:c5_grd_02 #spk:narrator
你胸口那股在特洛伊挥剑斩将的火气猛地顶上了牙根——把这两个醉鬼的脖子拧断，用不了你三息工夫。 #id:c5_grd_03 #spk:halflife #passive:halflife:6
忍住！门后坐着一百多个带剑的求婚者，在门外动手等于找死。装成个唯唯诺诺的老乞丐把他们哄过去，顺手把门边那篮吃剩的干麦饼与橄榄油顺进破袋。 #id:c5_grd_04 #spk:rhetoric #passive:rhetoric:6

+ { not ch5_gate_guards_passed } [弓腰装聋作哑，用老乞丐的浑话搪塞醉醺醺的求婚者守卫 #check:white:chk_gate_bluff_guards]
    { last_check_passed:
        -> ch5_gate_guards_ok
    - else:
        -> ch5_gate_guards_fail
    }
+ [低着头一言不发退回石廊阴影，不与醉鬼纠缠]
    两名守卫对着你佝偻的背影哄笑两声，又转头吹嘘起待会儿大厅里的试弓大宴。你默默退开。 #id:c5_grd_exit #spk:narrator #cam:reset
    -> DONE

=== ch5_gate_guards_ok ===
~ ch5_gate_guards_passed = true
你把脊背弯成一张老旧的枯弓，脸上堆起既卑微又滑稽的糊涂笑意，含糊不清地嘟囔着克里特岛的流浪谚语，顺手把脚边跌落的一块干麦饼连同草药香包麻利地塞进破布袋。 #id:c5_grd_ok_01 #spk:narrator #supply:give:health:1 #supply:give:morale:1 #xp:20
“滚进去吧，疯老头！”守卫嫌弃地摆摆手，完全放下了戒心，“里头安提诺俄斯老爷正嫌闷得慌，正好拿你当乐子！” #id:c5_grd_ok_02 #spk:narrator
顺顺当当摸清了宫门虚实，还白赚了一袋充饥稳神的干粮。扮“无名”这门手艺，你练得比十年前更炉火纯青了。 #id:c5_grd_ok_03 #spk:rhetoric #passive:rhetoric:6 #cam:reset
-> DONE

=== ch5_gate_guards_fail ===
你嘴上想挤出一句讨饶的乞丐套话，可那副号令千军十年的低沉嗓音还是漏了一丝冷硬。高个子守卫醉眼一瞪，抬脚狠狠踹在你膝弯上，骂骂咧咧地把你推开两步！ #id:c5_grd_fail_01 #spk:narrator #vital:health:-1 #feel:shake:light
腰弯得还不够低。先去摸清石廊阴影死角、或者让思维阁里的旧念头沉一沉火气，再来应付门前恶犬。 #id:c5_grd_fail_02 #spk:rhetoric #passive:rhetoric:6 #cam:reset
-> DONE

// ----------------------------------------------------------------------------
// 宫门热点 4：正中后方烟火橡木宫殿大门（进入 scene_10_ithaca_hall）
// ----------------------------------------------------------------------------
=== ch5_gate_hs_hall_door ===
厚重的旧橡木大门就在眼前。二十年前你推开这扇门奔赴特洛伊时，门环擦得锃亮；如今铜环锈绿，门板裂着干缝，门后涌出滚烫浑浊的烤肉浓烟与上百名求婚者肆无忌惮的狂笑。 #id:c5_door_01 #spk:narrator #cam:hs_gate_hall_door
{ not ch5_argos_resolved:
    你迈向门坎的靴尖顿住了——左下角干草堆旁，老猎犬阿尔戈斯还死死望着你的方向。走进去之前，先给它一个交代吧，或者狠下心直接跨进大厅。 #id:c5_door_arg_warn #spk:empathy #passive:empathy:6
}

+ [深吸一口带着烟火与铁锈气的伊塔卡旧空气，推开橡木大门步入大厅 ▸]
    你的破草鞋踩上熟悉得令人心口发颤的门槛石板，高大烟火大厅里所有的喧嚣瞬间迎面扑来。 #id:c5_door_go #spk:narrator #cam:reset #scene:scene_10_ithaca_hall
    -> ch5_hall_entry
+ [先退回宫门外，把门前的事看清再进]
    你松开铜门环，悄无声息退回石阶下。 #id:c5_door_stay #spk:narrator #cam:reset
    -> DONE

// ============================================================================
// 第五章 · 第二幕：烟火大厅与十二铁斧（scene_10_ithaca_hall）
// 5.2 安提诺俄斯木凳回调 + 5.3 佩涅罗珀暗语 + 思维合鸣拉弓 + 四路大厅裁决
// ============================================================================
=== ch5_hall_entry ===
火塘里的橡木柴噼啪作响，浓烟熏黑了高悬的屋梁。长宴桌旁挤满珠光宝气、醉眼迷离的求婚者，酒液洒得满地都是，侍女们缩在阴影里大气不敢出。 #id:c5_hall_e01 #spk:narrator #scene:scene_10_ithaca_hall #amb:amb_circe_hearth #objective:直面大厅里的安提诺俄斯、与高阶织机旁的佩涅罗珀对答，并在十二铁斧前拉开古角弓 #checkpoint:ch5_hall_start
大厅正中石柱前的石板地上，十二把厚重的带孔双刃铁斧早已笔直插成一线，斧架旁横卧着那张二十年无人动过的乌黑伊塔卡古角弓。右侧高阶织机旁，鬓角隐现银丝的佩涅罗珀披着素色长纱，隔着飘浮的炉火星屑静静俯视着满屋喧嚣。 #id:c5_hall_e02 #spk:narrator
而在左侧最显眼的主宴席上，首席求婚者安提诺俄斯正把双脚跷在雕花橡木脚凳上，眯起傲慢冷毒的双眼，直直盯住了刚跨进门槛的你。 #id:c5_hall_e03 #spk:narrator
二十年前你是这座大厅的主人；今天你站在这里，像一只误入狼群的丧家老狗。按住 Tab 扫视大厅——先察看脚凳、佩涅罗珀或古角弓，也可以直接迎向安提诺俄斯的羞辱。 #id:c5_hall_e04 #spk:system
-> DONE

// ----------------------------------------------------------------------------
// 大厅热点 2：左下被踢翻的橡木脚凳与麦饼屑（线索 clue_hall_footstool_angle）
// ----------------------------------------------------------------------------
=== ch5_hall_hs_footstool ===
宴席左下方的石板地上，一只沉重的旧橡木脚凳被醉汉一脚踢翻在灰堆边，旁边滚落着几块沾满炉灰与酒渍的粗麦饼碎屑。 #id:c5_fst_01 #spk:narrator #cam:hs_hall_footstool
{ not ch5_footstool_seen:
    ~ ch5_footstool_seen = true
    你盯着那只沉甸甸的硬木脚凳，肩背旧伤忽然隐隐发烫。你看准了它的重心、木沿的毛刺，也看清了左侧宴席上安提诺俄斯已经伸向另一只木凳的右手——下一息，这种硬木就要狠狠砸向你的肩骨！ #id:c5_fst_02 #spk:halflife #passive:halflife:6 #clue:clue_hall_footstool_angle #xp:10
    记得第一章在悬崖下飞向船尾的那块黑礁石吗？那时你忍得住还是忍不住，全看一口气。今天这只飞来的橡木脚凳，问的还是同一道旧题。 #id:c5_fst_03 #spk:endurance #passive:endurance:6
    弯下腰去捡地上的麦饼屑很屈辱——可弯腰的那半寸，恰好能替你把要害躲开，也能把满屋恶客的兵器站位尽收眼底。 #id:c5_fst_04 #spk:logic #passive:logic:8
- else:
    翻倒的橡木脚凳静静横在石板灰尘里，几块沾灰的麦饼屑犹如在无声掂量着你的忍耐边界。 #id:c5_fst_05 #spk:narrator
}
+ [记准石柱阴影与地砖距离，收回视线]
    你拄紧木拐，默默记住了脚边每一寸退路。 #id:c5_fst_exit #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 大厅热点 1：左侧长宴桌与首席求婚者安提诺俄斯（5.2 木凳回调第 1 章红骰 / 暴起掀桌血洗）
// ----------------------------------------------------------------------------
=== ch5_hall_hs_antinous ===
{ ch5_stool_resolved:
    { ch5_hall_bloodbath:
        长宴桌早已在血烟与尖叫中掀翻碎裂，安提诺俄斯倒在打翻的黑酒与青铜残片间，大厅里再无半点嬉笑。 #id:c5_ant_dead #spk:narrator #cam:hs_hall_antinous #cam:reset
        -> DONE
    - else:
        安提诺俄斯冷哼着撇过脸去，重新端起银酒爵与左右贵客调笑，可眼神余光仍时不时阴狠地剜向你所站的石柱阴影。 #id:c5_ant_after #spk:narrator #cam:hs_hall_antinous #cam:reset
        -> DONE
    }
}
你拄着木拐走近长宴桌沿，装作寻常讨食的流浪汉伸出干瘦的手掌。满座求婚者顿时爆出一阵刺耳哄笑。 #id:c5_ant_01 #spk:narrator #cam:hs_hall_antinous
首席求婚者安提诺俄斯连眼皮也没正经抬一下，冷笑着拍案而起：“哪个蠢货把这堆散发鱼腥味的破烂放进屋来的？老东西，趁我还没让人把你拖去喂猪，立刻滚出这间大厅！” #id:c5_ant_02 #spk:antinous
你平静地回了他半句：“贵人坐在满桌烤肉前，却连一口别人家的麦饼都舍不得施舍。” #id:c5_ant_03 #spk:odysseus
安提诺俄斯脸色骤然铁青！他猛地抄起脚边那只沉重的实心橡木脚凳，抡圆胳膊朝你的右肩狠狠砸了过来—— #id:c5_ant_04 #spk:narrator
“砰！！”沉闷剧痛如烧红铁锤炸开在右肩胛骨上！你的身子被砸得晃了半步，喉头瞬间翻上一股滚烫腥甜的铁锈味！ #id:c5_ant_05 #spk:narrator #vital:health:-1 #feel:shake:heavy
{ greetedArgos:
    旁席立刻有守卫探头阴笑喊道：“安提诺俄斯老爷，这老狗刚才在宫门外还敢直呼老猎犬的名字，指不定是哪条岛上派来的细作！”满屋醉汉顿时哄叫着按住了腰间短剑！ #id:c5_ant_arg_alert #spk:narrator
}
那一瞬间，你的耳朵里犹如轰然炸响了十年前独眼巨人悬崖下的海浪咆哮！ #id:c5_ant_cb_01 #spk:authority #passive:authority:6
掀翻这张长桌！！拔出短剑把他的舌头钉在橡木桌上，大声告诉满屋蛆虫——老子就是伊塔卡之王，特洛伊的破城者奥德修斯！！ #id:c5_ant_cb_02 #spk:halflife #passive:halflife:6
等等！看看高阶织机旁正紧盯这边的佩涅罗珀，再看看石柱前那张还没上弦的古角弓！十年前在离岸甲板上你吞过一次盐，今天这一口铁锈，你咽得下去吗？ #id:c5_ant_cb_03 #spk:empathy #passive:empathy:6

+ [咽下喉头铁锈，弯腰拾起沾灰的麦饼屑退回石柱阴影 #check:red:chk_hall_stool_endure]
    { last_check_passed:
        -> ch5_hall_stool_ok
    - else:
        -> ch5_hall_stool_fail
    }
+ [血勇冲顶！当场掀翻橡木长桌，抽出暗藏的青铜短剑直刺安提诺俄斯！]
    -> ch5_hall_bloodbath_now

// --- 5.2 红骰成功：完美回调隐忍，稳住无名伪装 ---
=== ch5_hall_stool_ok ===
~ ch5_stool_resolved = true
你的脚跟像扎进伊塔卡海崖的玄武岩一样纹丝未动。肩骨火辣辣地剧痛，可你连哼都没哼出一声，只是沉默着、极其缓慢地弯下腰，用布满厚茧的手指把滚落灰尘里的那半块粗麦饼一粒粒拾进破袋，悄无声息退进了石柱后的幽暗阴影里。 #id:c5_stl_ok_01 #spk:narrator #xp:30
满厅求婚者的哄笑竟莫名卡住了半拍。连安提诺俄斯都皱起眉头盯着你那张毫无波澜的皱纹老脸，莫名生出一丝背脊发凉的不安。 #id:c5_stl_ok_02 #spk:narrator
高阶织机旁，佩涅罗珀握着木梭的手微微一紧。她从没有见过哪个真正的流浪乞丐，挨了硬木重击之后脊梁还直得像一杆战矛。 #id:c5_stl_ok_03 #spk:empathy #passive:empathy:6
你咽下了二十年来最后一口苦盐。现在去织机旁见她，或者走上石柱前握住你自己的角弓吧。 #id:c5_stl_ok_04 #spk:endurance #passive:endurance:6 #cam:reset
-> DONE

// --- 5.2 红骰失败（Fail Forward）：拳骨捏碎陶碗引发火塘混战，惨烈转入试弓对峙 ---
=== ch5_hall_stool_fail ===
~ ch5_stool_resolved = true
~ ch5_hall_brawl = true
你明明想低头去捡麦饼，可那双握了十年青铜剑的拳骨先一步背叛了理智——“咔嚓！”你顺手抓起桌角一只黑陶酒碗，五指生生把它捏成一捧尖锐碎陶！ #id:c5_stl_fl_01 #spk:narrator #vital:morale:-1 #feel:shake:medium #xp:20
“这老东西不对劲——按住他！”安提诺俄斯怒喝拔刀，三名醉醺醺的求婚者立刻掀翻长凳扑上前来！你反手抄起木拐格开冷刃，借着火塘腾起的浓烟一记肘击砸翻最前排的恶客，在门外老牧猪人趁乱撞翻酒缸的掩护下，满身灰血地脱身退到了石柱角弓架旁！ #id:c5_stl_fl_02 #spk:narrator
伪装裂开了口子，大厅里剑拔弩张、杀气四溢。佩涅罗珀猛然起身厉声喝止众客不得在试弓前染血，冷峻的目光死死锁在你渗血的指节上。 #id:c5_stl_fl_03 #spk:narrator
血味已经沾上石板了。去跟高阶织机旁的佩涅罗珀说几句暗语，或者立刻抓起石柱前的古角弓结束这场闹剧吧。 #id:c5_stl_fl_04 #spk:halflife #passive:halflife:6 #cam:reset
-> DONE

// --- 5.2 暴起掀桌血洗：直接引爆铁血清算，通向《铁王座》与血色婚床 ---
=== ch5_hall_bloodbath_now ===
~ ch5_stool_resolved = true
~ ch5_hall_bloodbath = true
~ ch5_bow_resolved = true
~ ch5_hall_verdict = "iron"
二十年的苦盐在这一息彻底烧干了！你根本没有弯腰去碰地上的麦饼，而是猛地发出一声震碎屋瓦尘灰的低吼，双臂青筋暴起，把整张挂满烤肉与银杯的橡木长桌掀向半空！ #id:c5_bld_01 #spk:narrator #flag:hallBloodbath:true #feel:shake:heavy #xp:35
“狗东西！你们吃的是我的牛羊，踩的是我的家门——听清楚了，站在你们面前的，就是伊塔卡之王，特洛伊的破城者奥德修斯！” #id:c5_bld_02 #spk:odysseus
你的破麻袍在火光里滑落，夺过石柱前的伊塔卡古角弓与墙角短剑，如一头从特洛伊焦土里爬回来的红眼孤狼扑入席间！安提诺俄斯连第二句嚣张话都没来得及喊完，便仰面栽进滚烫的葡萄酒与火盆碎炭里！ #id:c5_bld_03 #spk:narrator #item:give:item_horn_bow #item:give:item_olive_key #sfx:item_pickup
半个时辰后，烟火大厅彻底陷入死寂。浓烈的血腥味盖过了烤肉香，你满手发黑的铁锈站在横七竖八的尸首与翻倒铜爵中央，胸口剧烈起伏，却听不见半声凯旋欢呼。 #id:c5_bld_04 #spk:narrator
高阶织机旁空无一人——佩涅罗珀早已屏退侍女，带着冷白无声的眼神退进了右后方挂着织锦帷幔的内室暗门。门缝底下漏出一缕微弱晨光。 #id:c5_bld_05 #spk:narrator #objective:穿过右后方织锦帷幔暗门，进入内室直面活橄榄树婚床与佩涅罗珀
你握紧那柄沾着温热烟灰的内室铜钥，该去见你二十年未见的妻子了。 #id:c5_bld_06 #spk:authority #passive:authority:6 #cam:reset
-> DONE

// ----------------------------------------------------------------------------
// 大厅热点 4：右侧高阶织机旁的佩涅罗珀（5.3 炉边暗语交锋 + clue_hall_penelope_loom）
// ----------------------------------------------------------------------------
=== ch5_hall_hs_penelope ===
{ ch5_hall_bloodbath:
    高阶织机空悬着半匹未织完的寿衣素布，织梭静静停在经线之间。佩涅罗珀已经退回右后方的内室暗门等你了。 #id:c5_pen_empty #spk:narrator #cam:hs_hall_penelope #cam:reset
    -> DONE
}
你穿过飘浮的炉灰与喧哗声，停在高阶橡木织机三步之外。佩涅罗珀端坐其上，素白长纱遮住半边鬓角，那里藏着二十年熬出来的银丝。她没有像大厅里那些蠢货一样拿施舍的眼神看你，反而沉静得像伊塔卡冬夜的礁石。 #id:c5_pen_01 #spk:narrator #cam:hs_hall_penelope
{ not ch5_penelope_talked:
    ~ ch5_penelope_talked = true
    你余光扫过她手边那架高大的立式织机——经纬线边缘分明带着反复拆解又重织的毛糙起球。白天织给公公拉厄耳忒斯的寿衣，夜里点着油灯一寸寸拆掉，整整拖了求婚者三年光阴。 #id:c5_pen_02 #spk:logic #passive:logic:6 #clue:clue_hall_penelope_loom #xp:15
    “远道而来的老客，”佩涅罗珀的声音清亮微凉，既不亲热也不轻慢，“听说你在海上漂泊过许多年。你可曾见过一个名叫奥德修斯的男人——还是说，你也和从前那些骗吃骗喝的旅人一样，打算编一段他快要回家的谎话换件新袍子？” #id:c5_pen_03 #spk:penelope
    别被她冷淡的语气骗了。她的指尖正死死捏着那把磨得发亮的橄榄木织梭——二十年来她听过太多假消息，心口早被希望烫出了一层厚茧。 #id:c5_pen_04 #spk:empathy #passive:empathy:6
- else:
    佩涅罗珀静静坐在高阶织机旁，炉火在她沉稳的眸子里跳动：“老客，试弓的十二把铁斧已经排好了。你还有什么话想在炉火旁告诉我吗？” #id:c5_pen_rep #spk:penelope
}

+ { not ch5_penelope_trusted } [隔着炉火暗语对答，让佩涅罗珀从乞丐声音里听出二十年前的旧痕 #check:white:chk_hall_penelope_riddle]
    { last_check_passed:
        -> ch5_penelope_riddle_ok
    - else:
        -> ch5_penelope_riddle_fail
    }
+ [向女主人微微躬身致意，退回大厅中央]
    佩涅罗珀轻轻颔首，目光重新落回织布机细密的经纬线上。 #id:c5_pen_exit #spk:narrator #cam:reset
    -> DONE

=== ch5_penelope_riddle_ok ===
~ ch5_penelope_trusted = true
你没有吹嘘奥德修斯在特洛伊有多英勇，也没有急着扯下破麻布喊出真名。你只是低头盯着炉火里噼啪爆裂的松枝，用嘶哑缓慢的嗓音轻声提起一件外人绝不可能知晓的旧物—— #id:c5_pen_ok_01 #spk:narrator #item:give:item_olive_key #sfx:item_pickup #xp:25
“夫人，我确实见过他。他出发那天穿着一件紫红双层羊毛披风，扣着一枚猎犬咬住小鹿的金别针——那是你亲手替他别在左肩上的。他后来把王冠丢在了海里，把船丢在了海峡里，可每次发冷的时候，还记得屋檐下织布机夜里咔哒作响的声音。” #id:c5_pen_ok_02 #spk:odysseus
佩涅罗珀整个人猛地一震。她握着织梭的手停在半空，久久没有说话，眼眶里那层强撑了二十年的冷霜微微松动了一线。她什么也没戳破，只不动声色地把一柄嵌着旧橄榄木柄的青铜内室长钥滑进侍女托盘，轻轻推到你脚边石阶上。 #id:c5_pen_ok_03 #spk:narrator
“谁能拉开那张二十年无人掰动的古角弓、一箭穿过十二把铁斧的孔眼，”她抬起头，声音稳得令人心碎，“今晚天亮前，便带着这把钥匙来内室见我。我会亲自验明他的真假。” #id:c5_pen_ok_04 #spk:penelope
她听出了你的影子，却还没有交付最后那句相认——那份最后的凭证，留在了内室那张谁也搬不动的婚床前。 #id:c5_pen_ok_05 #spk:inland #passive:inland:6 #cam:reset
-> DONE

=== ch5_penelope_riddle_fail ===
你一时情绪翻涌，话锋说得太急太满，倒像那些惯会编造海难故事讨赏钱的流浪说客。佩涅罗珀眸底刚亮起的一星微光瞬间暗淡下去，轻轻垂下眼帘。 #id:c5_pen_fail_01 #spk:narrator #vital:morale:-1
“去吧，老客。”她冷淡地转回织梭，“我听过太多自称见过他的人了。别再拿旧梦消遣一个等了二十年的女人。” #id:c5_pen_fail_02 #spk:penelope
戴上你的橄榄木婚戒或母亲的旧毛衣，或者先去石柱旁试一试那张古角弓，用真正属于你的手感替自己开口吧。 #id:c5_pen_fail_03 #spk:empathy #passive:empathy:6 #cam:reset
-> DONE

// ----------------------------------------------------------------------------
// 大厅热点 3：正中石柱古角弓与十二把带孔铁斧（5.3 思维合鸣拉弓 + 四路大厅裁决）
// ----------------------------------------------------------------------------
=== ch5_hall_hs_great_bow ===
{ ch5_bow_resolved:
    十二把双刃铁斧依然笔直排在石板地上，最后那把斧孔里还震颤着一缕极细微的羽箭破风余韵。大厅的胜负已定，右后方的织锦帷幔暗门正等你推开。 #id:c5_bow_done #spk:narrator #cam:hs_hall_great_bow #cam:reset
    -> DONE
}
大厅正中石柱前，十二把厚重冰凉的青铜双刃铁斧刃口朝下、柄孔成线地深插在泥槽里，笔直得像一条从过去直通今日的狭窄航道。 #id:c5_bow_01 #spk:narrator #cam:hs_hall_great_bow
几名年轻力壮的求婚者已经轮番上阵，个个憋红了脖子、抹了满手滚烫羊油烘烤弓臂，却连将弓弦挂上弓梢都做不到，此刻正臊眉耷眼地退在长桌边。 #id:c5_bow_02 #spk:narrator
你顶着满屋嘲笑走上前去，从木架上亲手托起了那张乌黑油亮、沉得压手的伊塔卡古角弓。 #id:c5_bow_03 #spk:narrator #item:give:item_horn_bow #sfx:item_pickup
{ not ch5_bow_inspected:
    ~ ch5_bow_inspected = true
    你没有急着蛮拉，而是像昔日检视黑船龙骨那样，手指极其老练地从左弓梢一路摩挲到右弓梢——细看羊角接缝处是否被二十年的蠹虫蛀空，掂量木心回弹的力道，再抬眼顺着十二个铁斧圆孔一线瞄穿到底！ #id:c5_bow_04 #spk:logic #passive:logic:6 #clue:clue_hall_bow_balance #xp:15
    这手艺瞒不过真正懂行的人。旁席几个年长的求婚者脸色骤然微变，哄笑声稀稀拉拉地弱了下来。 #id:c5_bow_05 #spk:narrator
}
这张弓太沉了——单靠特洛伊的蛮力拉不开它，单靠平静的忍耐也拉不开它。能把这二十年压弯成满月的，是你一路背进思维阁里、无论是荣耀、犯错还是创伤的每一段真实念想！ #id:c5_bow_06 #spk:inland #passive:inland:6

+ [把二十年归途上每一道伤痕与念想搭上弓弦，拉满古角弓！ #check:red:chk_hall_string_bow]
    -> ch5_bow_draw_sequence
+ [先抚过乌黑弓臂，退回大厅查清别处后再来拉弓]
    你把古角弓稳稳收在臂弯里，冷眼扫视大厅四周。 #id:c5_bow_wait #spk:narrator #cam:reset
    -> DONE

// --- 5.3 核心高潮：思维合鸣拉弓（逐一呼应已内在化的 10 枚念头 + 跨章伤痕！） ---
=== ch5_bow_draw_sequence ===
~ ch5_bow_resolved = true
你左脚稳稳踏进石板缝隙，把乌黑古角弓的下梢抵在膝侧，右手拇指扣紧粗韧牛筋弓弦——整个烟火大厅在一瞬间鸦雀无声！ #id:c5_draw_01 #spk:narrator #feel:shake:light

// 动态读取玩家已内在化的每一枚思维阁念头（无论克制、冲动还是创伤，尽数化作拉弓之力！）
{ thought_internalized("th_outis"):
    【无名之身 Outis】在指节间无声合鸣——你曾把自己缩成洞穴里一团无名阴影，如今脱下假名，手骨反而比从前更稳！ #id:c5_res_outis #spk:rhetoric #passive:rhetoric:6
}
{ thought_internalized("th_city_breaker_curse"):
    【破城者的诅咒】顺着右肩旧伤轰然燃起——那声招来波塞冬怒涛的狂傲真名，今天不再为了虚荣咆哮，只化作护住家门的一寸硬劲！ #id:c5_res_curse #spk:authority #passive:authority:6
}
{ thought_internalized("th_swallowed_salt"):
    【咽下的盐】稳稳托住了你发沉的腰背——十年咽进肚里的海水与屈辱没有白费，它们让你的指尖在满厅杀机前纹丝不颤！ #id:c5_res_salt #spk:endurance #passive:endurance:6
}
{ thought_internalized("th_unruly_tongue"):
    【失控的舌头】在喉底低低呜咽——你看清了体内那头从特洛伊逃出的野狼，这一次，由你握住它的缰绳替弓弦发力！ #id:c5_res_tongue #spk:halflife #passive:halflife:6
}
{ thought_internalized("th_warm_nest"):
    【温柔乡的余温】化作掌心一缕诚实的暖意——承认自己也曾贪恋过安眠与热汤，反而让你更明白此刻为何要站回冷风里拉弓！ #id:c5_res_nest #spk:electrochem #passive:electrochem:6
}
{ thought_internalized("th_half_sweater"):
    【半截旧毛衣】温柔覆上你的脊背——母亲拆了三次领口的暗红毛线替你挡住了死地的寒气，让这具枯瘦躯壳重新长出活人的分量！ #id:c5_res_sweater #spk:empathy #passive:empathy:6
}
{ thought_internalized("th_ungraspable_ash"):
    【抓不住的灰】令你的眼神冷彻如秋夜——正因知道亡者留不住，你才把全部气力死死押在眼前还活着的这一屋人身上！ #id:c5_res_ash #spk:inland #passive:inland:6
}
{ thought_internalized("th_wax_oath"):
    【蜂蜡与麻绳的誓言】缠紧了你的腕骨——昔日在主桅上勒出血痕的粗麻绳，此刻成了最不会滑脱的护腕！ #id:c5_res_wax #spk:endurance #passive:endurance:6
}
{ thought_internalized("th_mortal_boundary"):
    【凡人的边界】让你的呼吸彻底沉定——海峡里裂成碎石的双骰教会了你，凡人不是神，却能背着救不回的名字拉开命运的弓！ #id:c5_res_bound #spk:logic #passive:logic:6
}
{ thought_internalized("th_old_dog_tail"):
    【粪堆旁摇动的尾巴】在胸口撞出一声滚烫轻响——阿尔戈斯临终前那两下轻摇，把整座伊塔卡二十年的光阴全递到了你弦上！ #id:c5_res_dog #spk:empathy #passive:empathy:6
}

// 兜底共鸣（无论内在化了几枚思维，你一路走来的真实海路与抉择均在此刻合流！）
{ toldCrewTruth:
    老舵手菲隆染血海图的触感仍在掌心发烫——“替我看看港口的橄榄树！”这支箭里，带着他没能走完的最后十里海路。 #id:c5_res_philon #spk:narrator
- else:
    海峡浓雾里那些来不及喊停的弟兄面孔掠过眼前——这一弓背着你无法洗净的冰冷账单，沉重却不再动摇。 #id:c5_res_conceal #spk:narrator
}

{ last_check_passed:
    像一名老练的竖琴乐师轻拨新弦，你双臂沉稳一合，牛筋弓弦竟毫无滞涩地扣上了乌黑弓梢！你伸出拇指轻轻一弹—— #id:c5_draw_ok_01 #spk:narrator #xp:35
    “嗡——！”弓弦震出如春燕掠水般清越悠长的鸣响！满屋求婚者脸色瞬间惨白如纸，酒爵叮当砸落一地！ #id:c5_draw_ok_02 #spk:narrator #feel:shake:medium
- else:
    弓臂硬得像要拧断你的旧肩伤，你咬破下唇渗出血丝，额角青筋根根暴起，靠着二十年积攒下来的每一道创伤硬生生把乌黑角弓弯过死点！ #id:c5_draw_fl_01 #spk:narrator #vital:health:-1 #feel:shake:medium #xp:25
    “咔——嗡！”弓弦狠狠弹入梢槽，发出一声带着铁锈与血腥气的撕裂清鸣，震得满堂求婚者骇然倒退三步！ #id:c5_draw_fl_02 #spk:narrator
}

你顺手从桌沿抽出一支青铜镞白羽箭搭上弓弦，甚至没有起身挪步，只稳稳开弓至满月，松指放弦—— #id:c5_draw_shot_01 #spk:narrator
白羽箭化作一道寒光，丝毫不偏地接连穿透全部十二把铁斧的圆孔，带着滚烫破风声“笃”地深深钉进了对面橡木门框！ #id:c5_draw_shot_02 #spk:narrator #feel:shake:heavy
时间在烟火大厅里彻底凝固。你缓缓抖落肩头破烂的乞丐麻布，握着余震未息的古角弓，迎着满厅惊骇欲绝的求婚者与高阶上屏息不动的佩涅罗珀，做出这间大厅的最终裁决—— #id:c5_draw_verdict #spk:narrator #item:give:item_olive_key

+ [克制止杀：一箭射落首恶安提诺俄斯手里的酒杯，以王者威势迫使余众放下兵器滚出宫门]
    ~ ch5_hall_verdict = "restrained"
    第二支白羽箭擦着安提诺俄斯的咽喉钉入墙柱，震碎了他的银酒爵！你没有任由特洛伊的屠城旧瘾吞没自己的家门，只在门廊封死退路、冷声喝令胆寒的求婚者赔清家产立誓滚出伊塔卡。喧嚣散尽，大厅里竟罕见地没有流成血河。 #id:c5_verd_rest #spk:narrator #objective:穿过右后方织锦帷幔暗门，进入内室直面活橄榄树婚床与佩涅罗珀 #cam:reset
    -> DONE
+ [铁血清算：彻底锁死大厅门闩，以血还血将觊觎王位与家室的恶客清洗殆尽]
    ~ ch5_hall_verdict = "iron"
    你冷笑着一脚踢上橡木门闩。十年特洛伊杀出来的破城者彻底醒了——箭雨如冰雹般倾泻在长宴桌间，无论求饶还是拔剑，无一人能活着跨出这道门槛。等最后一缕硝烟落定，你重新坐上了伊塔卡的王位，手掌却再也洗不净浓重的血锈。 #id:c5_verd_iron #spk:narrator #objective:穿过右后方织锦帷幔暗门，进入内室直面活橄榄树婚床与佩涅罗珀 #cam:reset
    -> DONE
+ [放下长弓：接过长桌边递来的蜜酒金爵，与惊魂未定的诸岛贵族举杯议和、换取安稳余生]
    ~ ch5_hall_verdict = "cup"
    箭穿十二斧已证明了你是谁，可你低头看了一眼自己磨烂流血的掌心——你真的累到骨头缝里了，不想再听半声惨叫、不想再闻半点血腥。你缓缓垂下古角弓，接过世故长老战战兢兢奉上的温热蜜酒金杯一饮而尽。大厅里的杀机瞬间化作逢迎的祝酒暖雾。 #id:c5_verd_cup #spk:narrator #objective:穿过右后方织锦帷幔暗门，进入内室直面活橄榄树婚床与佩涅罗珀 #cam:reset
    -> DONE
+ [沉默搁弓：一箭穿斧后把古角弓轻轻放回石柱木架，不宣告王名，也不认领这座喧嚣的王座]
    ~ ch5_hall_verdict = "nameless"
    十二把铁斧还在微微轻颤，满厅求婚者吓得纷纷跪倒推开退路。你却只是安静地松开弓弦，把古角弓放回原处，连破烂麻布也没有彻底脱下。你证明了那个人曾来过，却忽然发觉自己早已和二十年前的国王隔着一整片黑海。 #id:c5_verd_name #spk:narrator #objective:穿过右后方织锦帷幔暗门，进入内室直面活橄榄树婚床与佩涅罗珀 #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 大厅热点 5：右后方挂织锦帷幔的内室暗门（进入 scene_11_olive_bed_dawn）
// ----------------------------------------------------------------------------
=== ch5_hall_hs_chamber_door ===
{ not ch5_bow_resolved and not ch5_hall_bloodbath:
    织锦帷幔垂在内室门前纹丝不动。大厅里的求婚者仍在喧嚣，十二把铁斧与古角弓正横在厅心——先去安提诺俄斯的长桌或石柱角弓前了结大厅里的事，再推开这扇门吧。 #id:c5_ch_lock #spk:system #cam:hs_hall_chamber_door #cam:reset
    -> DONE
}
大厅里的喧嚣、哭喊或酒笑尽数被甩在身后。你挑开深色羊毛织锦帷幔，将温润的橄榄木铜钥缓缓推入锁孔，轻轻推开了那扇二十年未曾替外人敞开过的内室木门。 #id:c5_ch_open #spk:narrator #cam:hs_hall_chamber_door

+ [踏入晨光渐亮的伊塔卡内室，走向活橄榄树婚床 ▸]
    门扉轻合。一缕淡金而微凉的清晨海风顺着石窗吹进屋来，一切喧哗彻底退远。 #id:c5_ch_go #spk:narrator #cam:reset #scene:scene_11_olive_bed_dawn
    -> ch5_bed_entry
+ [在帷幔外稍停一息，平复呼吸]
    你把掌心贴在微凉的木门上，默数了三下心跳。 #id:c5_ch_wait #spk:narrator #cam:reset
    -> DONE

// ============================================================================
// 终幕 · 伊塔卡的清晨（活橄榄树婚床 scene_11_olive_bed_dawn）
// 5.4 不动之床试探 -> 4 个并列终局（m3_endings.ink）
// ============================================================================
=== ch5_bed_entry ===
爱琴海第一缕淡金色晨光穿过敞开的石灰岩方窗，安静落在厚实的旧石板上。空气里没有血味，没有焦烟，也没有艾艾亚岛甜腻的迷香，只有清晨海盐、干百里香与老橄榄木的清淡气息。 #id:c5_bed_e01 #spk:narrator #scene:scene_11_olive_bed_dawn #amb:amb_circe_hearth #objective:在晨光内室里走近活橄榄树婚床，回答佩涅罗珀最后的试探 #checkpoint:ch5_bed_start
内室正中安放着那张宽阔朴素的婚床。佩涅罗珀静静站在晨光与阴影交界处，素白披肩垂落肩头，一双历经二十年风霜的眼睛沉静地凝视着你——既没有立刻扑进怀里哭泣，也没有退后半步。 #id:c5_bed_e02 #spk:narrator
你一路听见了十年的八个内心声部，此刻奇异地全都安静了下来。你可以先去左侧海湾石窗或右侧织梭石桌停步片刻，也可以直接走向正中的活橄榄树婚床。 #id:c5_bed_e03 #spk:system
-> DONE

// ----------------------------------------------------------------------------
// 终幕热点 2：左侧晨光海湾石窗
// ----------------------------------------------------------------------------
=== ch5_bed_hs_sea_window ===
你走到敞开的石窗前，双手搭在被露水打湿的石台边缘。远处伊塔卡多石的港湾正泛起细碎的银白晨浪，几只海鸥贴着低矮的橄榄树坡盘旋滑翔。 #id:c5_win_01 #spk:narrator #cam:hs_bed_sea_window
{ not ch5_bed_window_seen:
    ~ ch5_bed_window_seen = true
    二十年前，十二艘涂着松脂的黑船正是从这片海湾扬帆远航。如今海湾空空荡荡，没有战船，没有战利品，只有潮水日复一日地拍打着同一排灰白礁石。 #id:c5_win_02 #spk:narrator #xp:10
}
+ [收回望向大海的目光，转身回到晨光内室]
    清晨海风轻轻掀动你的衣角。 #id:c5_win_exit #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 终幕热点 3：右侧石桌婚戒与织梭
// ----------------------------------------------------------------------------
=== ch5_bed_hs_loom_table ===
窗畔矮石桌上，静静摆着一把被掌心磨得温润发亮的橄榄木织梭、半卷拆了又织的素白亚麻线，还有一盏刚刚熄灭、仍飘着细烟的陶土油灯。 #id:c5_tbl_01 #spk:narrator #cam:hs_bed_loom_table
{ not ch5_bed_table_seen:
    ~ ch5_bed_table_seen = true
    你伸手极轻地碰了碰那把尚有余温的木织梭。你用十年渡海、欺骗、搏杀才熬到今天；她用二十年坐在这盏油灯前，一梭一梭拆解时光，守住了这间连风暴都没能吹垮的屋子。 #id:c5_tbl_02 #spk:narrator #xp:10
}
+ [轻放下橄榄木织梭，转身走向婚床]
    石桌上细微的晨尘在光束里缓缓打转。 #id:c5_tbl_exit #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 终幕热点 1：正中扎根大地的活橄榄树婚床（5.4 不动之床试探 -> 4 个并列终局）
// ----------------------------------------------------------------------------
=== ch5_bed_hs_olive_tree ===
你走近那张沉静卧在晨光里的婚床。佩涅罗珀站在三步之外，指尖轻轻合拢在身前，声音平稳得不带半丝颤抖—— #id:c5_bed_01 #spk:narrator #cam:hs_bed_olive_tree
“大厅里的弓，你拉开了；昔日的披风与金别针，你也说对了。可众神善于幻化形貌，二十年太长，长到足以把记忆磨成骗局。” #id:c5_bed_02 #spk:penelope
她微微偏过头，对门外阴影里的老乳母轻声吩咐道：“欧律克勒亚，去把那张他当年亲手打造的婚床，从这间内室里搬到走廊上，替这位远道而来的贵客铺好厚羊毛毡吧。” #id:c5_bed_03 #spk:penelope
屋里静得能听见窗外海浪拍石的回声。脑海里没有权威咆哮，没有诡辩设局，也没有骰子滚动——只有一句刻在你骨缝里二十年的真话。 #id:c5_bed_04 #spk:narrator

+ [“谁能搬得动那张床？那是我绕着一棵扎根大地的活橄榄树，一斧一凿亲手削出来的！”]
    -> ch5_bed_secret_spoken

=== ch5_bed_secret_spoken ===
“女人，谁能把那张床搬到走廊上去？！”你的声音陡然哑了一截，既不是破城者的号令，也不是乞丐的伪装，只是二十年前那个满手木屑的伊塔卡丈夫，“除非有神明连根拔起整片石基！当年院里长着一棵粗如立柱的活橄榄树，我绕着树身亲手砌起这间石室，砍去枝叶，用青铜斧把活树干削成床柱，穿孔绷紧染红的牛皮带——那张床的根，一直扎在伊塔卡的泥土里！” #id:c5_sec_01 #spk:odysseus
话音落下的那一瞬，佩涅罗珀紧绷了整整二十年的双肩骤然一垮。她死死捂住嘴唇，发出一声极轻、极痛的哽咽，终于彻底认出了站在晨光里的你。 #id:c5_sec_02 #spk:narrator
可二十年风浪已经把你我雕成了不同的模样。大厅里的余温或血气仍在门外徘徊——面对这间活橄榄树扎根的清晨内室，面对眼眶湿润、微微发颤的佩涅罗珀，你伸出自己的双手，交出这趟漫长归途最后的回答—— #id:c5_sec_03 #spk:narrator

{
- ch5_hall_bloodbath or ch5_hall_verdict == "iron":
    （大厅里浓重的血锈味仍黏在你的指缝间。若你此刻选择以冷铁与王威收束余生，便将踏上《铁王座》；若你愿放下刀剑或转身远行，你依然可以为这趟旅程落下自己的句号。） #id:c5_sec_hint_iron #spk:system
- ch5_hall_verdict == "cup":
    （蜜酒的暖甜仍在舌尖化开。你可以顺着这股久违的安宁迈入《金杯王》，也可以在最后这一刻重新决定以何种面目站在她面前。） #id:c5_sec_hint_cup #spk:system
- ch5_hall_verdict == "nameless" or ch5_argos_cold:
    （一路封存与割舍留下的空旷仍在胸口回荡。你可以转身走向《无名过客》的海滩，也可以在此刻尝试重新握住眼前的温度。） #id:c5_sec_hint_name #spk:system
- else:
    （你一路吞过苦盐、接住过伤疤，也克制了最后一把杀刃。此刻晨光正落满活橄榄树干，四条并列的归宿静候你的最后一步。） #id:c5_sec_hint_home #spk:system
}

+ { not ch5_hall_bloodbath } [卸下最后一道防备，伸出布满旧茧却不再沾铁锈的手，稳稳握住佩涅罗珀颤抖的指尖 ——《归人》]
    -> ending_homecomer
+ [挺直染满铁锈与硝烟的脊背，以伊塔卡之王的威严收回这座宫殿与一切秩序 ——《铁王座》]
    -> ending_iron_throne
+ [笑着替她斟满一杯温热蜜酒，把二十年海风、伤疤与死者的名字统统关在门外 ——《金杯王》]
    -> ending_golden_cup_king
+ [静静看她最后一眼，转身拾起门边磨损的旧船桨，趁伊塔卡尚未醒来走回无名海滩 ——《无名过客》]
    -> ending_nameless_stranger

