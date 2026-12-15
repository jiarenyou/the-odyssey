// ============================================================================
// 第三章 · 冥河尽头（冥河祭血坑 scene_05_underworld_pit + 亡母冷雾岸 scene_06_mother_mist）
// 9 处热点：
//   血坑 5 处：猩红祭血坑与青铜剑 / 英雄亡魂阿喀琉斯 / 故人亡魂（stayedLong 分支：埃尔佩诺尔 vs 阿伽门农） / 黑羊祭碗与灰烬 / 通往亡母冷雾岸的惨白雾径
//   冷雾岸 4 处：怀抱旧毛衣的白发母亲安提克勒亚（三次拥抱 × 两件小事提前松手） / 盲眼先知特瑞西阿斯 / 结霜芦苇与冥河浮冰 / 远景等待返航的黑船灯火
// ============================================================================

=== ch3_pit_entry ===
艾艾亚岛的蜜糖暖光已经彻底死在了身后。这片焦黑冻土上没有太阳，没有海鸥，连风都像从空石棺缝里抽出来的冷气，刮过齿缝时带着一股陈年湿铁锈味。 #id:c3_entry_01 #spk:narrator #scene:scene_05_underworld_pit #amb:amb_underworld_wind #circe_stage:0 #corrupt_objective:clear #objective:守住祭血坑聆听亡魂真相，再沿雾径前往冷雾岸寻找先知与故人 #checkpoint:ch3_pit_start
你按喀耳刻教的古法，用青铜剑在冻硬的黑灰里挖出一肘见方的浅坑。先倾下蜜奶、醇酒与清水，撒满白大麦粉，随后把两头黑羊的头颅按向幽暗的厄瑞玻斯方向，利落划开咽喉。 #id:c3_entry_02 #spk:narrator
滚烫猩红的羊血咕嘟咕嘟灌满焦黑土坑，冒出一股刺眼而滚烫的白汽——它是这片铅灰死界里唯一鲜活的颜色。 #id:c3_entry_03 #spk:narrator
血腥气刚散开三息，四周浓白冷雾便无声沸腾起来！密密麻麻、半透明如残烟的苍白人影从灰雾深处涌来——穿嫁衣的少女、满身矛洞的青年、背脊佝偻的老人——它们发出枯叶摩擦般的细碎尖啸，拼命伸出透明的手爪扑向那方猩红血坑！ #id:c3_entry_04 #spk:narrator #sfx:ghost_whisper
你立刻拔出青铜短剑横架坑沿。冷铁微光一闪，饥渴的群魂竟像撞上无形石墙般惨叫着退后三步，唯独两道格外清晰、沉重得近乎带影的亡魂从人群里缓步走出，停在剑锋之外。 #id:c3_entry_05 #spk:narrator
你的后颈汗毛全立起来了！青铜剑砍不死早就死透的东西，可它们偏偏怕这抹生铁的寒光——死死攥紧剑柄，别让手抖！ #id:c3_entry_06 #spk:halflife #passive:halflife:6
这里的每一次深谈都会把活人的体温往黑土里抽。记住，只要定神吃紧，你随时可以把青铜剑横压血坑，把说话的亡魂驱回雾里止损。 #id:c3_entry_07 #spk:logic #passive:logic:6
{ bitterClarity:
    舌根底下忽然翻上一阵极清冽的苦意——你在艾艾亚岛墙角嚼过的黑根白花草还没彻底散尽。这口清醒的苦味，足以替你硬扛住冥界袭来的第一阵寒意侵蚀。 #id:c3_entry_08a #spk:inland #passive:inland:6
- else:
    这里冷得没有半分情面。先去看看左下角黑羊祭碗旁还剩什么苦草祭香，别空着手硬扛死人的话。 #id:c3_entry_08b #spk:endurance #passive:endurance:6
}
苍白冷雾在血坑四周缓慢打转。按住 Tab 扫视血坑、亡魂、黑羊祭碗，以及右后方那条隐约站着白发妇人的惨白雾径。 #id:c3_entry_09 #spk:system
-> DONE

// ----------------------------------------------------------------------------
// 血坑热点 1：中央前景猩红祭血坑与青铜剑（线索 clue_pit_blood_trench）
// ----------------------------------------------------------------------------
=== ch3_pit_hs_trench ===
你低头俯视脚边那方一肘见方的浅坑。黑羊血依然温热，红得像一块刚从铁匠炉里夹出来的炭块，倒映着铅灰色永无止境的冷雾穹顶。 #id:c3_trench_01 #spk:narrator #cam:hs_pit_trench
你的青铜剑横悬在血面三寸上方，剑刃映出你自己满布风霜、眼窝发青的脸。每当一只没喝到血的虚影想偷摸凑近，剑身就会发出一声极细微的嗡鸣，把它惊退回暗灰深处。 #id:c3_trench_02 #spk:narrator
{ not ch3_pit_trench_seen:
    ~ ch3_pit_trench_seen = true
    看明白这里的规矩了吗？没喝到活血的亡魂只是一团没有记忆的空烟，连自己生前姓什么都记不全；唯有你垂下剑锋放它俯身啜饮一口猩红，它才能短暂找回神智、吐出真话。 #id:c3_trench_03 #spk:logic #passive:logic:6 #clue:clue_pit_blood_trench #xp:10
    意思是，生者与死者的界线就压在你这柄三尺青铜刃上。你放谁喝血，谁就能对你开口；你抬剑一横，再凶的英雄亡魂也得退回冷灰里。 #id:c3_trench_04 #spk:authority #passive:authority:8
    别把活人的规矩套得太满。血能唤醒它们的记忆，也能顺着它们的声音，把死人国里的寒气倒灌进你的胸膛。真话在这里向来是要拿心神去换的。 #id:c3_trench_05 #spk:inland #passive:inland:8
    靴底已经结了一层薄霜，冻得脚趾发木。站在血坑前，你每喘一口白气，都像在证明自己还没交出这具肉身。 #id:c3_trench_06 #spk:endurance #passive:endurance:8
- else:
    猩红祭血在寒雾里轻轻漾开细纹。横在坑沿的青铜剑刃沾着一层冰霜，像一道隔开阴阳的窄门。 #id:c3_trench_07 #spk:narrator
}

+ [俯身细看血面倒映出的扭曲影迹]
    血面里除了你自己的脸，还一闪而过许多沉进爱琴海底的旧面孔——特洛伊城下的焦尸、独眼巨人洞里来不及收殓的弟兄，一眨眼便被翻涌的红泡吞没。 #id:c3_trench_a1 #spk:narrator
    别盯太久了，死水看多了会把人往里拽。把视线抬起来，看清眼前站着的活局。 #id:c3_trench_a2 #spk:endurance #passive:endurance:6
    你收回目光，稳稳握紧剑柄。 #id:c3_trench_a3 #spk:narrator #cam:reset
    -> DONE
+ [稳住握剑的手腕，抬头环顾血坑四周]
    青铜刃在铅灰雾气里划出一道冷亮微弧，将蠢蠢欲动的无名游魂再次逼退两步。 #id:c3_trench_exit #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 血坑热点 2：左下黑羊祭碗与灰烬（防死锁补给 + 线索 clue_pit_black_sheep）
// ----------------------------------------------------------------------------
=== ch3_pit_hs_offering ===
血坑左下角的黑灰地上，摆着倒空了蜜奶与红酒的粗陶祭碗，碗沿沾着未化尽的霜粒与白大麦粉。旁边安静放着你上岸前从菲隆手里接过的粗麻布祭袋。 #id:c3_off_01 #spk:narrator #cam:hs_pit_offering
{ not ch3_pit_offering_taken:
    ~ ch3_pit_offering_taken = true
    你拨开祭碗旁散落的灰烬与干大麦，摸出两捆包在油布里的苦艾干草与橄榄叶祭香，外加一小块菲隆硬塞进袋底的盐渍麦饼。 #id:c3_off_02 #spk:narrator #clue:clue_pit_black_sheep #supply:give:morale:2 #supply:give:health:1 #xp:10 #sfx:item_pickup
    闻一闻那股干裂呛人的苦艾味吧！这是死人国里最实在的救命草——一会儿听亡魂吐露残酷真相时，要是心口发冷、定神摇摇欲坠，捏碎一把塞进鼻尖就能把神智硬拽回来！ #id:c3_off_03 #spk:endurance #passive:endurance:6
    老舵手嘴上从不念叨什么神灵保佑，手里却总替你把干粮、伤药和提神草塞得满满当当。只要还有人在浓雾外头替你守着船灯，你就不是孤魂野鬼。 #id:c3_off_04 #spk:empathy #passive:empathy:8
    祭灰底下埋着几粒烧焦的羊骨碎渣。献祭已完成，规矩已走足，亡魂们没有理由再拿礼数挑你的刺。 #id:c3_off_05 #spk:logic #passive:logic:8
- else:
    空陶碗安静地扣在黑灰上，残存的大麦粉被冷风吹成一道苍白细痕。你怀里的苦草祭香正散发着稳妥的清苦味。 #id:c3_off_06 #spk:narrator
}

+ [抓一把白大麦撒向冷雾，随即起身回到血坑边]
    大麦粒落进冻土，发出一阵极轻的沙沙声，很快便被灰雾吞没。你站起身，收紧了披风领口。 #id:c3_off_exit #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 血坑热点 3：中左英雄亡魂阿喀琉斯（拷问权威执念 + 寒意豁免 + 拔剑止损）
// ----------------------------------------------------------------------------
=== ch3_pit_hs_achilles ===
血坑中左方的雾墙缓缓分开。一道高大得近乎压迫视线的半透明身影大步走来——哪怕只剩一具无血无肉的冷灰轮廓，他肩甲的线条依然带着特洛伊平原上令千军辟易的锋芒。 #id:c3_ach_01 #spk:narrator #cam:hs_pit_achilles
佩琉斯之子，阿喀琉斯。希腊联军最耀眼的战矛，如今只剩两团在灰雾里微微浮动的苍白眼影。他垂下那双曾拖着赫克托耳绕城奔跑的透明巨手，在剑锋外停步。 #id:c3_ach_02 #spk:narrator
{ not ch3_pit_achilles_talked:
    ~ ch3_pit_achilles_talked = true
    你压低青铜剑锋，让这位昔日并肩攻城十年的战友俯身饮下一口温热黑羊血。血色顺着他苍白的唇角滑落，他缓缓直起身，嗓音空洞得像风吹过空青铜盔—— #id:c3_ach_03 #spk:narrator
    “多谋的奥德修斯啊……连你也活着摸进这片毫无生气的死地了吗？你总是比旁人胆大，总能从死人堆里钻出一条缝来。” #id:c3_ach_04 #spk:achilles
    你下意识抬起胸膛，搬出昔日在联军大帐里最体面的赞辞：“阿喀琉斯，世上从前没有、往后也不会有比你更尊贵的英雄。生前我们像敬重天神一样敬重你，如今你在这死人国里，也定是统领众魂的王者——所以别为死去而悲伤吧。” #id:c3_ach_05 #spk:odysseus
    话音刚落，阿喀琉斯那张灰白英俊的脸竟猛地扭曲出一丝近乎讥讽的冷笑。一股比爱琴海冬浪更刺骨的绝望寒气顺着他的嗓音迎面拍在你胸口！ #id:c3_ach_06 #spk:narrator #feel:shake:light
    { bitterClarity and not ch3_chill_shield_used:
        ~ ch3_chill_shield_used = true
        寒气刚要钻进心脉，你舌根底下那股来自黑根白花草的尖锐苦味猛然翻涌上来，硬生生把冥界的阴寒挡在了肺叶之外！（黑根白花草的清醒苦意替你豁免了首次冥界寒意侵蚀。） #id:c3_ach_shield #spk:inland #passive:inland:6
    - else:
        那股死寂的寒意直直撞进你的心窝，把你的指节冻得发僵。 #id:c3_ach_drain #spk:narrator #vital:morale:-1
    }
    “别拿死后的荣光来糊弄我，光辉的奥德修斯！”阿喀琉斯的声音像碎冰砸在青铜盾上，震得你耳膜生疼，“我宁可在人世间给一个连田产都没有的穷汉当雇工、踩着泥巴替人犁地，也不愿在这堆冷灰里当什么万魂之王！” #id:c3_ach_07 #spk:achilles
    ……什么？！他说他宁可给人当雇工犁地？！那个宁愿短命也要换取万世英名的阿喀琉斯，竟然亲口把你们在特洛伊用十年血肉换来的“不朽史诗”踩成了烂泥？！ #id:c3_ach_08 #spk:authority #passive:authority:6
    听见了吗，大英雄？你当年站在船头吼出真名、为了那点虚无缥缈的尊严差点送掉全船性命的时候——真正站到史诗最顶端的男人，此刻在死人国里只想换一双还能踩进热泥巴里的活人草鞋。 #id:c3_ach_09 #spk:empathy #passive:empathy:8
    他的灰影里压根没有史诗，只有一个二十多岁就再也晒不到太阳的死鬼。别用特洛伊那套空话敷衍他了，要么说出你心里真正相信的东西，要么就举剑退开。 #id:c3_ach_10 #spk:inland #passive:inland:8
- else:
    阿喀琉斯静静立在灰雾边缘，透明的甲胄随冥风微微起皱。“怎么，还不走吗？死人国里没有你要的战利品，只有说不完的悔话。” #id:c3_ach_rep #spk:achilles
}

+ { not ch3_pit_achilles_replied } [迎着他冰冷空洞的目光，直面自己胸口那块特洛伊烙印给出回答 #check:red:chk_pit_achilles_reply]
    { last_check_passed:
        -> ch3_pit_achilles_reply_ok
    - else:
        -> ch3_pit_achilles_reply_fail
    }
+ [拔出青铜剑横于血坑之上，驱散亡魂止损]
    你手腕一翻，冰凉的青铜剑刃横切在血坑上方。阿喀琉斯灰白的身影微微一晃，发出一声低不可闻的冷哼，缓缓退回苍白无边的雾墙深处。你的呼吸终于重新暖回半寸。 #id:c3_ach_banish #spk:narrator #cam:reset
    -> DONE

=== ch3_pit_achilles_reply_ok ===
~ ch3_pit_achilles_replied = true
你没有再用半句华丽的赞美去讨好死神，也没有羞愧地移开视线。你只是缓缓垂下剑尖，沙哑地开口：“你是对的，阿喀琉斯。石头上的名字暖不了死人的骨头。我早就不再为吟游诗人的竖琴卖命了——我现在只想把船上还喘气的几个老伙计，活着带回伊塔卡的破石头堆。” #id:c3_ach_ok_01 #spk:odysseus #xp:25
“不过有件事你该知道——你的儿子涅俄普托勒摩斯活得好好的。我在木马腹舱里亲眼看着他，没发抖，也没落泪，像一头年轻狮子一样在日光下挥剑走出了特洛伊城。” #id:c3_ach_ok_02 #spk:odysseus
阿喀琉斯那张冷硬如石雕的灰白脸庞猛地一松。他久久没有说话，只是那双空洞的眼窝里似乎掠过了一缕早已熄灭的爱琴海日光。 #id:c3_ach_ok_03 #spk:narrator
“……他还踩在晒得发烫的泥土上啊。”英雄轻声吐出这半句话，大步转身走向浓雾覆盖的水仙花草地。他的背影竟比来时舒展了三分，走得阔大而骄傲。 #id:c3_ach_ok_04 #spk:achilles
你替自己也替他，把“英雄”这副沉重枷锁松开了一扣。活着不是为了被写进碑文，而是为了还能晒到明天的太阳。 #id:c3_ach_ok_05 #spk:authority #passive:authority:6
你呼出一口白气，收回剑势。 #id:c3_ach_ok_06 #spk:narrator #cam:reset
-> DONE

=== ch3_pit_achilles_reply_fail ===
~ ch3_pit_achilles_replied = true
你想反驳他，想证明你们在特洛伊流过的十年血不全是笑话，可话刚到嘴边却干巴巴地挤成了一句连自己都不信的空话：“可……可是至少全希腊千年之后还会传唱你的名字！” #id:c3_ach_fail_01 #spk:odysseus #vital:morale:-1 #xp:20
阿喀琉斯盯着你看了两息，喉咙里滚出一阵干裂如碎陶摩擦的低笑：“奥德修斯，你果然还没死过。等哪天你连妻子皮肤的暖意都摸不着、连一口酸葡萄酒都咽不下的时候，再去抱着你的‘千年传唱’取暖吧。” #id:c3_ach_fail_02 #spk:achilles
他甚至没再多看血坑一眼，拂袖转身沉入惨白浓雾，留下你独自站在冻土上，胸口那块用十年青春铸出来的青铜骄傲冷得像块生铁。 #id:c3_ach_fail_03 #spk:narrator
这一巴掌抽得够狠，也够清醒。连特洛伊最辉煌的半神都掀翻了英雄的牌桌，你还要抱着它走到什么时候？ #id:c3_ach_fail_04 #spk:inland #passive:inland:6
你咽下喉间冷意，默默收回视线。 #id:c3_ach_fail_05 #spk:narrator #cam:reset
-> DONE

// ----------------------------------------------------------------------------
// 血坑热点 4：中右血坑侧畔的故人亡魂（严格按 stayedLong 分支：埃尔佩诺尔 vs 阿伽门农！）
// ----------------------------------------------------------------------------
=== ch3_pit_hs_shade ===
{ stayedLong:
    -> ch3_pit_shade_elpenor
- else:
    -> ch3_pit_shade_agamemnon
}

// --- 条件分支 A：stayedLong == true -> 少年埃尔佩诺尔！ ---
=== ch3_pit_shade_elpenor ===
血坑右侧的冷雾里摇摇晃晃走出一个极单薄的少年轮廓。你甚至还没来得及抬起剑锋，胸口就已经像被巨石狠狠砸中一样骤然窒息—— #id:c3_elp_01 #spk:narrator #cam:hs_pit_shade
那是埃尔佩诺尔。他瘦削的脖子以一个令人心碎的歪斜角度塌在左肩上，脸上挂满冻成灰白细砂的泪痕，身上还穿着艾艾亚岛长厅里那件沾着酒渍的轻薄亚麻袍。 #id:c3_elp_02 #spk:narrator
{ not ch3_pit_shade_talked:
    ~ ch3_pit_shade_talked = true
    因为尸骨尚未入土火化，他甚至不必饮血就能发出颤抖破碎的人声。少年怯生生地停在剑锋外三步，红着空洞的眼圈望你，嘴角扯出一个比哭更难看的傻笑—— #id:c3_elp_03 #spk:narrator
    “船……船长？你怎么坐着黑船，比我光着脚走得还慢呀？” #id:c3_elp_04 #spk:elpenor
    你的咽喉瞬间像堵了一把碎玻璃。“埃尔佩诺尔……”你声音发抖，“你怎么会落到这片死雾里来？” #id:c3_elp_05 #spk:odysseus
    少年不好意思地抓了抓乱发，手指却直接穿过了自己半透明的额角：“怪我贪杯嘛，船长……那天晚上蜂蜜酒太甜、火盆太暖，我晕乎乎爬上喀耳刻的平顶屋檐吹风。天没亮听见你们吹起锚号，我一慌忘了找木梯，一脚踩空从檐口栽了下来，咔嚓一声脖子就断啦。” #id:c3_elp_06 #spk:elpenor
    寒雾裹着一阵撕心裂肺的愧疚猛扑上你的胸口！ #id:c3_elp_07 #spk:narrator #feel:shake:light
    { bitterClarity and not ch3_chill_shield_used:
        ~ ch3_chill_shield_used = true
        就在自责几乎要压垮你的神智时，舌底那缕黑根白花草的锐利苦香骤然炸开，死死托住了你发颤的呼吸！（黑根白花草替你豁免了首次冥界寒意侵蚀。） #id:c3_elp_shield #spk:inland #passive:inland:6
    - else:
        透骨的寒意混着愧疚扎进骨髓，让你眼前发黑。 #id:c3_elp_drain #spk:narrator #vital:morale:-1
    }
    埃尔佩诺尔忽然跪倒在冻土上，隔着血坑伸出两只毫无温度的透明手掌，声音细得像快吹断的芦苇：“船长，我什么功劳也没立过，连特洛伊的彩布都没来得及给我阿姐带回去……你们走得太急了，连我的骨头都没埋，哭都没来得及哭一声……” #id:c3_elp_08 #spk:elpenor
    “求你一件事好不好？等你离开这儿，顺路回一趟艾艾亚岛，别把我丢在石阶下面喂乌鸦。烧了我连同我的破盔甲，在灰海岬上替我堆一座土坟，把那支我从特洛伊一路划过来的旧船桨插在坟头吧……至少叫路过的大船知道，有个笨水手曾经跟你一起出过海。” #id:c3_elp_09 #spk:elpenor
    听见了吗？！那场你在软榻里舒舒服服多睡了几个黄昏的代价，此刻正歪着脖子跪在你脚边求一根插在坟头的破木桨！ #id:c3_elp_10 #spk:empathy #passive:empathy:6
    ……对不起。这次我闭嘴了。那些蜂蜜酒和软榻，忽然甜得让人想吐。 #id:c3_elp_11 #spk:electrochem #passive:electrochem:6
    别逃避他的眼睛，奥德修斯。你是船长，你欠这孩子一座像样的坟和一句铁打的诺言。 #id:c3_elp_12 #spk:authority #passive:authority:8
- else:
    少年埃尔佩诺尔安静地跪在血坑外侧，歪着脑袋望向你的剑尖，眼里没有半点怨恨，只有害怕被彻底遗忘的微弱期盼。 #id:c3_elp_rep #spk:narrator
}

+ { not ch3_pit_shade_resolved } [顶住胸口剧痛与死雾寒意，郑重接下埃尔佩诺尔最后的托付 #check:white:chk_pit_shade_steady]
    { last_check_passed:
        -> ch3_pit_elpenor_vow_ok
    - else:
        -> ch3_pit_elpenor_vow_fail
    }
+ [拔出青铜剑横于血坑之上，驱散亡魂止损]
    你咬紧牙关，颤抖着将青铜剑横压血坑。埃尔佩诺尔惊惶地退后半步，轻轻喊了声“船长，别忘了我呀”，便随着翻涌的灰雾暂时隐去了身影。 #id:c3_elp_banish #spk:narrator #cam:reset
    -> DONE

=== ch3_pit_elpenor_vow_ok ===
~ ch3_pit_shade_resolved = true
你单膝跪进冰冷的黑灰里，把青铜剑平放在膝头，迎着少年泛灰的双眼一字一顿起誓：“我答应你，埃尔佩诺尔。不怪你贪杯，是我这个当船长的在软榻里睡糊涂了。我发誓，一离开冥河我就掉头回艾艾亚岛，亲手替你点起火葬柴堆，在海岬最高处堆起土坟，把你那支右舷三号船桨稳稳插在坟头。” #id:c3_elp_ok_01 #spk:odysseus #clue:clue_pit_elpenor_vow #xp:20
“等你阿姐问起你，我会告诉她——你一直跟我们划到了世界尽头。” #id:c3_elp_ok_02 #spk:odysseus
埃尔佩诺尔眼眶里那层灰白冰霜忽然化开了。他用力抹了一把脸，露出了当年在木马腹舱里偷藏甜酒时一模一样的傻笑：“嗯！船长说话从来算数！那我在海岬上吹着风等你们哟！” #id:c3_elp_ok_03 #spk:elpenor
少年的身影不再颤抖，歪斜的颈项在消散前的最后一瞬似乎重新摆正了。他化作一缕极轻的白雾，安静沉入河岸。 #id:c3_elp_ok_04 #spk:narrator
胸口依然疼得像被生铁压着，可你终于接住了自己犯下的错。记牢这份沉重，往后每一桨都替他多划一寸。 #id:c3_elp_ok_05 #spk:empathy #passive:empathy:6
你缓缓站起身，抹去眼角凝出的冷霜。 #id:c3_elp_ok_06 #spk:narrator #cam:reset
-> DONE

=== ch3_pit_elpenor_vow_fail ===
你张开嘴想郑重许诺，喉咙却被漫天死雾和翻涌的愧疚锁得死紧，只憋出一句干哑含糊的“我尽量……”。 #id:c3_elp_fail_01 #spk:odysseus #vital:morale:-1
埃尔佩诺尔明显抖了一下，空洞的眼里泛起一丝委屈的暗灰：“船长，你连看我脖子都不敢看吗……” #id:c3_elp_fail_02 #spk:elpenor
你此刻心神太乱，撑不住这份临终托付。去左下角黑羊祭碗拿点提神苦草，或者戴上能稳住心神的器物再来郑重给他一个交代吧。 #id:c3_elp_fail_03 #spk:empathy #passive:empathy:6
你偏过头吸了一口冷气，暂时退离半步。 #id:c3_elp_fail_04 #spk:narrator #cam:reset
-> DONE

// --- 条件分支 B：stayedLong == false -> 迈锡尼之王阿伽门农！ ---
=== ch3_pit_shade_agamemnon ===
血坑右侧的浓雾里骤然弥漫开一股陈年血腥气。一道佩戴残破金冠的高大幽影大步逼近剑锋——他宽阔的迈锡尼青铜胸甲从锁骨到腹肋裂开三道狰狞血口，至今仍在往冷雾里渗出黑红色的虚烟。 #id:c3_aga_01 #spk:narrator #cam:hs_pit_shade
阿特柔斯之子，阿伽门农。当年在特洛伊海滩号令千艘战船的联军统帅，如今连端起双手的力气都剩不下多少，只靠满腔怨毒撑着轮廓不散。 #id:c3_aga_02 #spk:narrator
{ not ch3_pit_shade_talked:
    ~ ch3_pit_shade_talked = true
    你微微压低青铜剑，放这位昔日的盟主俯身啜饮一口黑羊血。他猛然仰起头，嗓音像生锈铁门被强行掰开般刺耳—— #id:c3_aga_03 #spk:narrator
    “奥德修斯！老狐狸，你还活着，而且你的船员看起来也没像我手下那样被猪狗般宰光——真是让人嫉妒啊！” #id:c3_aga_04 #spk:agamemnon
    “阿伽门农王，你可是全希腊最强的统帅。你在海上遇了风暴，还是在攻城时遭了暗算？”你沉声追问。 #id:c3_aga_05 #spk:odysseus
    阿伽门农发出一阵毛骨悚然的冷笑，阴毒森寒的怨气如黑潮般劈头盖脸压向你的胸口！ #id:c3_aga_06 #spk:narrator #feel:shake:light
    { bitterClarity and not ch3_chill_shield_used:
        ~ ch3_chill_shield_used = true
        黑潮般的阴毒寒意刚贴近眉心，你舌根下黑根白花草残留的清苦便猛地一震，替你把这口死人怨气死死挡在神智之外！（黑根白花草替你豁免了首次冥界寒意侵蚀。） #id:c3_aga_shield #spk:inland #passive:inland:6
    - else:
        那股血淋淋的怨毒寒意直钻脑髓，震得你太阳穴生疼。 #id:c3_aga_drain #spk:narrator #vital:morale:-1
    }
    “既不是风暴，也不是敌军！”阿伽门农咬牙切齿地抓着自己胸甲上的裂口，“我熬过了特洛伊十年刀箭，风风光光把战船摇回迈锡尼港口！结果呢？我的好妻子克吕泰涅斯特拉与她的奸夫埃癸斯托斯摆好接风宴，趁我脱下甲胄端起酒碗，像在槽边宰杀一头蠢公牛一样活活砍死了我与我所有的弟兄！” #id:c3_aga_07 #spk:agamemnon
    “听好了，奥德修斯！我不知道你那位贤惠的佩涅罗珀是不是还守着空床，但我要送你一句拿命换来的忠告——回伊塔卡那一天，绝不许吹号角、绝不许大张旗鼓把黑船开进主港！把船藏进暗湾，换上破烂衣裳，先在阴影里看清宫殿里每一张脸，连枕边人都先别急着亮底牌！” #id:c3_aga_08 #spk:agamemnon
    冰冷、残酷，却锋利得像一柄刚磨好的匕首。他把自己的惨死剥开来塞进你手里，当作第五章推开伊塔卡宫门前的保命铁律。 #id:c3_aga_09 #spk:logic #passive:logic:6
    别全信他那股被背叛烧疯了的毒气！佩涅罗珀不是克吕泰涅斯特拉——可他说的“隐秘靠岸、先观敌情”，确实是眼下最冷静的活法。 #id:c3_aga_10 #spk:empathy #passive:empathy:8
    你早早离开艾艾亚岛保住了埃尔佩诺尔的性命，才得以在血坑边遇上这位迈锡尼亡王的血泪警诫。 #id:c3_aga_11 #spk:inland #passive:inland:8
- else:
    阿伽门农捂着胸甲裂口在灰雾中冷冷踱步，浑浊的鬼眼死死盯着你：“记住我的话了吗，伊塔卡的王？别像头兴冲冲奔回屠宰场的公牛一样回家。” #id:c3_aga_rep #spk:agamemnon
}

+ { not ch3_pit_shade_resolved } [顶住他身上血腥刺骨的怨毒，把迈锡尼之王的归家警诫细细听透 #check:white:chk_pit_shade_steady]
    { last_check_passed:
        -> ch3_pit_agamemnon_ok
    - else:
        -> ch3_pit_agamemnon_fail
    }
+ [拔出青铜剑横于血坑之上，驱散亡魂止损]
    你横剑截断血气，冷冽铜光一闪。阿伽门农阴沉地啐出一口黑烟，带着胸口永不愈合的血痕退进了铅灰浓雾。 #id:c3_aga_banish #spk:narrator #cam:reset
    -> DONE

=== ch3_pit_agamemnon_ok ===
~ ch3_pit_shade_resolved = true
你没有被他歇斯底里的猜忌带偏，而是冷静地迎上他的视线：“你的血债我记住了，阿伽门农。回伊塔卡那日，我不会吹号角，也不会亮王旗——我会像无名乞丐一样藏在暗处先看清大厅里的狼群。至于佩涅罗珀，我会用我自己的眼睛去认她，而不是借你的怨气。” #id:c3_aga_ok_01 #spk:odysseus #clue:clue_pit_agamemnon_warn #xp:20
阿伽门农怔了半拍，扭曲的嘴角慢慢垂下来，露出一丝近乎疲惫的苦笑：“……哼，不愧是全希腊脑子最硬的狡猾家伙。愿你的床榻比我的更干净吧。” #id:c3_aga_ok_02 #spk:agamemnon
联军统帅的身影缓缓淡成一缕冷灰，随冥风散开。他最后那份关于“暗中潜入、隐姓埋名归家”的铁律，已牢牢刻进你的骨缝。 #id:c3_aga_ok_03 #spk:logic #passive:logic:6
你深吸一口冷气，稳稳收住心神。 #id:c3_aga_ok_04 #spk:narrator #cam:reset
-> DONE

=== ch3_pit_agamemnon_fail ===
阿伽门农那双布满仇恨的鬼眼死死锁着你，满口都是妻子背叛、杯中藏刀与血溅宴席的毒咒，吵得你心烦意乱，连伊塔卡熟悉的面孔都在眼前晃成了一片冷暗的疑影。 #id:c3_aga_fail_01 #spk:narrator #vital:morale:-1
你一时扛不住他身上这股令人作呕的猜忌寒气。先去黑羊祭碗拿点提神苦草，或摸摸能稳住心神的旧物，再回来清醒地接下他的警告吧。 #id:c3_aga_fail_02 #spk:empathy #passive:empathy:6
你攥紧剑柄，后撤半步喘息。 #id:c3_aga_fail_03 #spk:narrator #cam:reset
-> DONE

// ----------------------------------------------------------------------------
// 血坑热点 5：右后方通往亡母冷雾岸的惨白雾径（推进至 scene_06_mother_mist）
// ----------------------------------------------------------------------------
=== ch3_pit_hs_mist_path ===
血坑右后方，铅灰色的厚雾向两侧微微裂开一道狭长冷径，一直延伸向死水拍岸的冥河滩头。 #id:c3_path_01 #spk:narrator #cam:hs_pit_mist_path
穿过那道翻涌的灰白雾幕，你猛然看见水边孤零零立着一个矮小佝偻的白发妇人剪影。她没有像其他饿鬼那样疯抢血坑，只是安安静静地抱紧怀里一团暗红旧物，偏头望着你的方向。 #id:c3_path_02 #spk:narrator
等等……那是你的母亲安提克勒亚！你率船远征特洛伊那年，她还好好地站在伊塔卡码头上替你掖紧披风——她怎么会站在这片死人国的冷雾里？！ #id:c3_path_03 #spk:inland #passive:inland:6
在她右侧不远处的黑礁石上，还立着一位手拄暗金木杖的盲眼老者——正是喀耳刻让你千里渡海来寻的先知特瑞西阿斯。 #id:c3_path_04 #spk:narrator

+ [盛起一小碗温热祭血，沿着惨白雾径走近亡母与先知 ▸]
    你的靴底踩碎冻土薄冰，一步一步走进那片寂静得能听见自己心跳的冷雾岸。 #id:c3_path_go #spk:narrator #cam:reset #scene:scene_06_mother_mist
    -> ch3_mother_entry
+ [先留在祭血坑边，把此处未了的话说完]
    你放缓脚步，暂时退回血坑旁。 #id:c3_path_stay #spk:narrator #cam:reset
    -> DONE

// ============================================================================
// 第三章 · 第二幕：亡母冷雾岸（scene_06_mother_mist）
// 核心情感高潮：亡母三次拥抱 × 听完两件生活小事提前松手 + 盲眼先知神谕 + #m2_complete
// ============================================================================
=== ch3_mother_entry ===
冥河支流在这里平缓如一面铅灰色的死镜，薄如旧羊皮纸的碎冰贴着结霜的芦苇丛轻轻相撞，发出细碎冰凉的叮当声。 #id:c3_m_entry_01 #spk:narrator #scene:scene_06_mother_mist #amb:amb_underworld_wind #objective:在冷雾岸直面亡母安提克勒亚，并向盲眼先知特瑞西阿斯求取归途神谕 #checkpoint:ch3_mother_start
中央偏左的浅滩上，你的母亲安提克勒亚正孤零零站着。她比你记忆里矮小了许多，稀疏的白发被冷风吹得贴在干瘪的额角，怀里紧紧抱着一件织了一半的暗红粗羊毛衣。 #id:c3_m_entry_02 #spk:narrator
右侧黑礁石上，盲眼先知特瑞西阿斯双手压着一根泛出暗哑微光的黄金路引木杖，空茫的双眼正对着你走来的方向。更远的左侧浓雾外，一豆暖黄的松脂火光在海面轻轻摇晃——那是菲隆替你点亮的返航黑船灯火。 #id:c3_m_entry_03 #spk:narrator
别急着冲上去……你看她的肩膀，河面的灰雾正一点一点从她单薄的骨头缝里穿过去。她已经不再是那个能为你端出一碗热山羊奶的活人了。 #id:c3_m_entry_04 #spk:empathy #passive:empathy:6
特洛伊十年的铁锈、独眼巨人的咆哮、喀耳刻的金杯——在这里全都轻得不值一提。按住 Tab 看看脚边的霜苇、你的母亲、盲眼先知，以及远方等待你的黑船。 #id:c3_m_entry_05 #spk:system
-> DONE

// ----------------------------------------------------------------------------
// 冷雾岸热点 1：左前景结霜芦苇与冥河浮冰（线索 clue_mist_frost_reeds）
// ----------------------------------------------------------------------------
=== ch3_mother_hs_reeds ===
你蹲下身，望向水边那片挂满白霜的灰暗芦苇。几片透明极薄的冥河浮冰顺着死水缓缓漂到你靴尖前，边缘锋利得像碎玻璃。 #id:c3_reeds_01 #spk:narrator #cam:hs_mist_reeds
{ not ch3_mother_reeds_seen:
    ~ ch3_mother_reeds_seen = true
    你下意识伸出手指去捞其中一片薄冰。可你的指腹刚一合拢，那块冰甚至没来得及融化成水，便发出极轻的“嘶”声，瞬间散成一缕冰凉干涩的白雾，从你指缝间漏了个精光！ #id:c3_reeds_02 #spk:narrator #clue:clue_mist_frost_reeds #xp:10
    看清楚了吗，船长？在这条河岸上，凡是你伸手死命去抓、去攥、去留住的东西，越用力，碎得越快。 #id:c3_reeds_03 #spk:inland #passive:inland:6
    连一片河冰都留不住体温，何况站在前面冷雾里的亡魂。与其一次次伸手去抱紧一阵空风，不如先压住焦躁，静下心听清她想留给你的每一句家常话。 #id:c3_reeds_04 #spk:empathy #passive:empathy:6
    冷霜顺着芦苇叶滑进靴口，冻得脚踝微微发麻。这份清醒来得残酷，却也许能护住你接下来最脆弱的一刻。 #id:c3_reeds_05 #spk:logic #passive:logic:8
- else:
    结霜的芦苇在死风里微微弯腰。水面上又漂来几片薄冰，这一次你没有伸手去捞，只静静看着它们无声滑过暗流。 #id:c3_reeds_06 #spk:narrator
}

+ [记下这股抓不住的冷意，起身面向浅滩]
    你摊开空荡荡的掌心看了一眼，深吸一口冷雾站起身。 #id:c3_reeds_exit #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 冷雾岸热点 2：怀抱旧毛衣的白发母亲安提克勒亚（三次拥抱 × 两件小事提前松手！）
// ----------------------------------------------------------------------------
=== ch3_mother_hs_mother ===
{ ch3_mother_resolved:
    -> ch3_mother_after_farewell
}
你端着那只盛满温热祭血的小陶碗，一步一步走到母亲安提克勒亚面前。她的影迹比在血坑远望时还要淡薄三分，微风一过，眼角的皱纹便跟着雾气一起轻轻晃动。 #id:c3_mom_01 #spk:narrator #cam:hs_mist_mother
{ ch3_mother_embrace_count == 0 and not ch3_mother_heard_sweater and not ch3_mother_heard_father:
    你轻轻托碗递到她唇边。安提克勒亚抿了一极小口温热的黑羊血，原本空茫呆滞的灰白眼眸骤然亮起一星暖光——她认出你了。 #id:c3_mom_02 #spk:narrator
    “我的孩子……”她的嗓音轻得像冬夜灶膛里快熄的松枝，“你怎么活着来到这片黑雾地里了？从特洛伊到伊塔卡，海上风浪那么大，你吃过一口热饭没有？” #id:c3_mom_03 #spk:antikleia
    “母亲……”你的喉头猛地发酸，连“伊塔卡之王”的架子都碎得一干二净，“我走那年你还好好的。是瘟疫，还是高烧，还是哪位神明降下的箭夺走了你的命？” #id:c3_mom_04 #spk:odysseus
    安提克勒亚轻轻摇了摇头，白发在冷雾里散开几缕，脸上竟带着一丝抱歉般的温柔笑意：“都不是，傻孩子。既没有瘟疫，也没有病痛折磨我。是想你想得太久了……想着你的机灵劲儿，想着你平日里跟人说话那副温和脾气，心口空着空着，就把我最后那点活气儿熬干了。” #id:c3_mom_05 #spk:antikleia
    别再站在那儿像个木头人一样发愣了！那是你娘啊！十年了，她临死前连你最后一眼都没瞧见——快张开双臂，把她抱进怀里暖一暖啊！ #id:c3_mom_06 #spk:empathy #passive:empathy:6
    等等……看看她怀里抱得紧紧的那团暗红粗毛线，再听听她还没说完的半截家常。先抱，还是先听她说完？ #id:c3_mom_07 #spk:inland #passive:inland:8
- else:
    安提克勒亚依然静静站在铅灰水雾里望向你。 #id:c3_mom_s0 #spk:narrator
    {
    - ch3_mother_embrace_count == 1:
        她的左肩已经透出一道细白雾裂，却依然努力冲你弯起嘴角。 #id:c3_mom_s1 #spk:narrator
    - ch3_mother_embrace_count == 2:
        她整个人薄得像一张被雨打湿的薄纸，微风一吹，衣摆边缘便飘起细碎雾丝。 #id:c3_mom_s2 #spk:narrator
    - ch3_mother_embrace_count >= 3:
        她的身影已经爬满蛛网般的惨白裂纹，只靠最后一点对你的牵挂勉强拼着人形，再经不起半点冲撞。 #id:c3_mom_s3 #spk:narrator
    }
}
-> ch3_mother_hub

=== ch3_mother_hub ===
{ ch3_mother_heard_sweater and ch3_mother_heard_father:
    两件伊塔卡最寻常的旧事如今稳稳落进了你的心里——那件拆了三次领口的暗红毛衣，还有睡在葡萄园落叶堆里的老父。她已经把生前最舍不得放下的那点念想，完完整整交到了你手上。 #id:c3_mom_ready #spk:empathy #passive:empathy:6
}

+ { ch3_mother_heard_sweater and ch3_mother_heard_father } [垂下双手，站在原地安静地目送她退回雾中]
    -> ch3_mother_let_go
+ { ch3_mother_embrace_count < 3 } [张开双臂，把母亲抱进怀里]
    -> ch3_mother_embrace_attempt
+ { ch3_mother_embrace_count >= 3 } [不顾一切最后抓向她的衣角！ #check:red:chk_mist_mother_grasp]
    -> ch3_mother_shatter_ash
+ { not ch3_mother_heard_sweater } [压住发抖的嗓音，轻声问她怀里抱着的暗红毛衣]
    -> ch3_mother_listen_sweater
+ { not ch3_mother_heard_father } [按住急于伸出的双臂，静下呼吸听她讲讲伊塔卡家里与老父的近况 #check:white:chk_mist_mother_listen]
    { last_check_passed:
        -> ch3_mother_listen_father_ok
    - else:
        -> ch3_mother_listen_father_fail
    }
+ [退后半步，先平复胸口翻涌的寒意与酸涩]
    安提克勒亚没有催促，只隔着三步冷雾温顺地冲你点点头。你默默退回岸边。 #id:c3_mom_back #spk:narrator #cam:reset
    -> DONE

// --- 拥抱尝试（第 1、2、3 次均扑空，触发 #mother_embrace:1|2|3） ---
=== ch3_mother_embrace_attempt ===
~ ch3_mother_embrace_count = ch3_mother_embrace_count + 1
{
- ch3_mother_embrace_count == 1:
    你再也克制不住，大步上前张开双臂，满心以为能触到记忆里那股带着干橄榄皂与灶灰味的暖厚羊绒—— #id:c3_hug1_01 #spk:narrator #mother_embrace:1 #feel:shake:light
    可你的双臂毫无阻拦地直直穿过了她单薄的脊背，两只手掌重重拍在自己冰凉的肋骨上，只抱住了一怀刺骨潮湿的空雾！ #id:c3_hug1_02 #spk:narrator
    { bitterClarity and not ch3_chill_shield_used:
        ~ ch3_chill_shield_used = true
        刺骨的空落感差点把你的心防撕开，舌底残留的那最后一丝黑根苦香替你硬撑住了一口气！（黑根白花草豁免了本次冥界寒意侵蚀。） #id:c3_hug1_shield #spk:inland #passive:inland:6
    - else:
        那一瞬扑空的冰凉直贯心脏，痛得你倒抽一口冷气。 #id:c3_hug1_drain #spk:narrator #vital:morale:-1
    }
    安提克勒亚的身影猛地一散，肩头裂开一道苍白细缝，又在冷风中吃力地重新聚拢。她眼里满是心疼：“别哭，我的儿……死人已经没有筋骨和血肉了，火葬的烈焰把皮囊烧尽，魂魄就像梦一样轻飘飘飞走了……” #id:c3_hug1_03 #spk:antikleia
    你退回半步，盯着自己冰凉空荡的双手，眼眶发热。 #id:c3_hug1_04 #spk:narrator #cam:reset
    -> DONE
- ch3_mother_embrace_count == 2:
    你不肯信。也许刚才步子太急、风太大。你放轻动作，像当年哄受惊的小羊羔那样，极其缓慢、极其温柔地再次伸出双臂合拢向她的双肩—— #id:c3_hug2_01 #spk:narrator #mother_embrace:2 #feel:shake:light
    依然什么都没有。冷雾顺着你合拢的腕骨无声流淌，指尖只蹭到一阵干冷得近乎扎手的灰气。你的心口再次重重下坠。 #id:c3_hug2_02 #spk:narrator #vital:morale:-1
    母亲的剪影又淡去了一大截，雾裂从肩胛爬向胸前，连她怀里那团暗红毛衣的颜色都发白了。她低低叹息：“是神明戏弄你吗，孩子？不是的……凡人死了就是这样，抱不住，也留不下。” #id:c3_hug2_03 #spk:antikleia
    别再硬抱了，奥德修斯！你看她的影子都快散了——如果还有什么伊塔卡的家常没听她说完，现在就安静听吧！ #id:c3_hug2_04 #spk:empathy #passive:empathy:6
    你攥紧发抖的十指，缓缓退回岸边喘息。 #id:c3_hug2_05 #spk:narrator #cam:reset
    -> DONE
- else:
    第三次。你咬紧牙关，喉咙里滚出一声压抑不住的嘶哑唤声“母亲”，双臂死死箍向前方那个已经透明得快看不清眉眼的轮廓—— #id:c3_hug3_01 #spk:narrator #mother_embrace:3 #feel:shake:medium #vital:morale:-1
    就像徒手去抓灶膛上空一缕即将散尽的冷烟。你的十指第三次在自己胸前狼狈合拢，怀里空得能听见冥河水底的死寂回声。 #id:c3_hug3_02 #spk:narrator
    安提克勒亚的轮廓像一尊爬满裂纹的素白陶偶，在冷风中剧烈颤抖。再碰她一下，她就会彻底碎成风里的冷灰。 #id:c3_hug3_03 #spk:narrator
    停手吧！求你了，别再伸出第四次手！要么好好听完她想告诉你的那两件伊塔卡小事然后松手，要么……这一把下去，你就真的什么也剩不下了！ #id:c3_hug3_04 #spk:inland #passive:inland:6
    你的胸口剧烈起伏，暂时退开半步。 #id:c3_hug3_05 #spk:narrator #cam:reset
    -> DONE
}

// --- 倾听小事 1：织了一半的暗红旧毛衣 ---
=== ch3_mother_listen_sweater ===
~ ch3_mother_heard_sweater = true
你强迫自己把伸到半空的手收拢在身侧，盯着她一直小心翼翼护在胸前的那团暗红粗毛线，哑声问道：“娘，你怀里一直抱着的……是什么？” #id:c3_mem1_01 #spk:odysseus
安提克勒亚微微一愣，随即像个被孩子夸了手艺的老妇人那样，有些腼腆地把那团旧毛衣往身前托高了半寸。 #id:c3_mem1_02 #spk:narrator #clue:clue_mist_sweater_stitch #xp:10
“是你出征第五年冬天起头织的呀……”她轻声细语，每个字都带着伊塔卡炭火盆边的暖气，“那件给你织了一半的暗红旧毛衣，领口拆了三次总怕扎着你脖子。你从小皮肉娇气，新剪的粗羊毛蹭在后颈上就要起红疹。我想着特洛伊打完仗，你脱下冷冰冰的青铜甲回来肯定怕冷，结果刚织到右袖口，屋里的灯油先熬干了，我的眼也看不清针脚啦。” #id:c3_mem1_03 #spk:antikleia
领口拆了三次，总怕扎着你脖子。全爱琴海都知道你是诡计多端、心肠如铁的破城者奥德修斯，唯有站在雾里这个矮小的白发老妇，临死前操心的还只是粗毛线会不会磨红你的后颈。 #id:c3_mem1_04 #spk:empathy #passive:empathy:6
你鼻尖猛地发酸，却奇异地觉得刚才那股快把人逼疯的焦躁沉淀下来了一半。原来不必非得抓紧她的袖子——只要听进耳朵里，那半截旧毛衣的暖意就已经落在了你背上。 #id:c3_mem1_05 #spk:inland #passive:inland:6
-> ch3_mother_hub

// --- 倾听小事 2（白骰成功）：父亲拉厄耳忒斯睡在葡萄园落叶堆里 ---
=== ch3_mother_listen_father_ok ===
~ ch3_mother_heard_father = true
你彻底松开攥得发白的拳头，放缓呼吸，把耳朵轻轻贴向她那缕微弱得随时会被风吹散的声音：“娘，别急。告诉我，父亲他……这几年在伊塔卡过得怎么样？” #id:c3_mem2_ok_01 #spk:odysseus #xp:25
安提克勒亚眼底泛起一丝心疼又温柔的微光，慢悠悠讲起了那座遥远石岛上的光景：“你父亲拉厄耳忒斯不再进城了。城里宫殿吵得让他心烦，他也不再睡高床软垫，只守着山坡上那片老果园。” #id:c3_mem2_ok_02 #spk:antikleia
“冬天的时候，他就穿一件打满补丁的破羊皮袄，跟庄里的老奴一起缩在灶灰边取暖；一到夏天，他就睡在葡萄园的落叶堆里等你。老藤架底下凉快，他拿干枯的葡萄叶铺成床，一躺一下午，眼睛总盯着西边海口的方向，盼着哪一天望见你的黑船白帆。” #id:c3_mem2_ok_03 #spk:antikleia
一个曾经威震诸岛的老王，如今只穿着破羊皮，夏天就躺在葡萄园的落叶堆里等儿子回家。这比任何一段英雄赞歌都更狠地扎穿了你的胸膛——也比任何一道神谕都更清楚地告诉你，你必须活着把船划回去。 #id:c3_mem2_ok_04 #spk:empathy #passive:empathy:6
两件微小得连吟游诗人都懒得写进半句的家常话，此刻却沉甸甸地填满了你空荡的胸腔。你突然明白了为什么刚才三次都抱不住她——因为她留下等你的，从来不是这具灰雾壳子。 #id:c3_mem2_ok_05 #spk:inland #passive:inland:6
-> ch3_mother_hub

// --- 倾听小事 2（白骰失败：心浮气躁听不清，鼓励调查霜苇/先问毛衣） ---
=== ch3_mother_listen_father_fail ===
你急切地追问起伊塔卡与父亲的近况，可你的呼吸太重、语气太急，像在军帐里盘问斥候一样逼得太近。 #id:c3_mem2_fail_01 #spk:narrator #vital:morale:-1
河风恰好卷起一阵冷雾，把母亲原本就细若游丝的答话吹成了含糊破碎的气音。你只隐约听见“葡萄园”和“等你”几个字，其余全散在了冰面寒流里。 #id:c3_mem2_fail_02 #spk:narrator
太急了。你心里还憋着想把她硬留住的蛮劲，压根静不下来去听亡魂低语。先去左前景看看结霜的芦苇与浮冰，或者先问问她怀里的旧毛衣，把呼吸放慢再来听吧。 #id:c3_mem2_fail_03 #spk:empathy #passive:empathy:6
你暗自咬唇，退开半步平复气息。 #id:c3_mem2_fail_04 #spk:narrator #cam:reset
-> DONE

// --- 高光解法：听满两件小事后提前松手，目送她退回雾中！ ---
=== ch3_mother_let_go ===
~ ch3_mother_resolved = true
~ letMotherGo = true
你没有再往前跨出半步。你慢慢垂下那双沾过十年血锈、握过青铜剑也握过破船桨的手，掌心向上，空空荡荡地摊开在身侧。 #id:c3_letgo_01 #spk:narrator #flag:letMotherGo:true #item:give:item_half_sweater #thought:unlock:th_half_sweater #xp:35 #sfx:item_pickup
“我都记住了，娘。”你的声音平静得连自己都吃了一惊，温热而哑，“领口不扎人的暗红毛衣，还有葡萄园落叶堆里的父亲。你别再站在这片冷风里受冻了——回去歇着吧。剩下的海路，我自己走回去见他。” #id:c3_letgo_02 #spk:odysseus
安提克勒亚愣了一瞬，眼角忽然溢出一抹久违的、属于活人的暖意。她没有碎裂，也没有惊慌，只是像当年送你出门远行前最后替你理平领口那样，隔着三步冷雾冲你温柔地点了点头。 #id:c3_letgo_03 #spk:narrator
“路上风大，夜里把披风裹严实些，我的孩子。”她轻声说完最后一句，怀抱着那件没织完的暗红旧毛衣，安安静静地退进了铅灰水雾深处。 #id:c3_letgo_04 #spk:antikleia
雾合拢了。你一格定神也没有掉。恰恰相反，你空落落的肩背上，奇异地多了一层暖厚、微涩、绝不扎人的旧羊毛分量——那是你母亲留给你的最后一件披挂。 #id:c3_letgo_05 #spk:empathy #passive:empathy:6
活人总以为死命抓住才算深情。直到今晚你松开手，才算真正把她接回了心里。 #id:c3_letgo_06 #spk:inland #passive:inland:6
你站在水边久久未动，随后轻轻呼出一口白气，转身面向冷雾岸。 #id:c3_letgo_07 #spk:narrator #cam:reset
-> DONE

// --- 悲剧线（Fail Forward）：第 4 次执意抓取 -> 剪影炸成漫天冷灰！ ---
=== ch3_mother_shatter_ash ===
~ ch3_mother_resolved = true
~ letMotherGo = false
你管不了那么多！你不能就这么看着她在眼前走掉——哪怕她是雾、是烟、是梦，你也要抢在风吹散她之前，再摸哪怕一寸她的衣角！ #id:c3_ash_01 #spk:narrator #mother_embrace:4 #feel:shake:medium #flag:letMotherGo:false #thought:unlock:th_ungraspable_ash #xp:30
你如困兽般猛扑向前，五指狠狠抓向安提克勒亚素白发裂的衣摆！ #id:c3_ash_02 #spk:narrator
{ last_check_passed:
    你的动作快得连冥风都追不上，指尖确确实实扣中了她肩头那截暗红毛衣的虚影——可死人国不认勇力，也不认眼泪。 #id:c3_ash_03a #spk:narrator
- else:
    你的靴底在薄冰上一滑，整个人狼狈扑进冰雾，指尖撕过她脆弱不堪的轮廓—— #id:c3_ash_03b #spk:narrator
}
“啪嚓……”一声细碎得只有你听见的轻响。母亲的身影在你掌心彻底炸成漫天苍白冰冷的灰烬！千万点死灰打着旋儿掠过你的脸颊、滑过你的指缝，瞬间飘散进漆黑无底的冥河水面，连半句告别都没来得及留下。 #id:c3_ash_04 #spk:narrator
你重重跪倒在结霜的滩石上，拼命合拢双手，指甲缝里却只刮下一点潮冷发白的灰末。河岸死寂一片。 #id:c3_ash_05 #spk:narrator
结束了。你抓不住她，连特洛伊破城者也拦不住一捧散进冥河的灰。把指甲里的冷灰擦干吧——错过的十年就是十年，现在你能抓得住的，只有船上还没死绝的活人。 #id:c3_ash_06 #spk:logic #passive:logic:6
胸口像被寒铁挖掉了一整块，冷得透风，却也让你的眼睛前所未有地亮了起来。 #id:c3_ash_07 #spk:inland #passive:inland:6
你撑着冻土慢慢站起身，再回头时，水边只剩铅灰冷雾。 #id:c3_ash_08 #spk:narrator #cam:reset
-> DONE

// --- 告别母亲后再次查看浅滩 ---
=== ch3_mother_after_farewell ===
{ letMotherGo:
    母亲伫立过的浅滩如今只剩铅灰水雾与浮冰。但你肩头犹留着那半截暗红旧毛衣的温柔暖意，让你不再害怕这片死地的寒冷。 #id:c3_mom_after_go #spk:narrator #cam:hs_mist_mother
- else:
    浅滩冻土上残留着一抹极淡的白灰，很快便被河风卷进黑水。你低头看了一眼自己空荡荡的掌心，指节微微发冷。 #id:c3_mom_after_ash #spk:narrator #cam:hs_mist_mother
}
+ [收回目光，转向雾岸别处]
    你轻轻吐出一口白气，退回滩头。 #id:c3_mom_after_exit #spk:narrator #cam:reset
    -> DONE

// ----------------------------------------------------------------------------
// 冷雾岸热点 3：右侧礁石拄黄金杖的盲眼先知特瑞西阿斯（归途神谕 + item_golden_staff）
// ----------------------------------------------------------------------------
=== ch3_mother_hs_tiresias ===
右侧黑色礁石之上，枯槁瘦长的盲眼先知特瑞西阿斯静静伫立。他双目蒙着乳白死翳，灰袍紧贴瘦骨，双手沉沉压在一根泛着暗哑微光的黄金路引木杖上。 #id:c3_tir_01 #spk:narrator #cam:hs_mist_tiresias
{ not ch3_tiresias_talked:
    ~ ch3_tiresias_talked = true
    你上前奉上最后半碗尚存余温的黑羊血。先知未等血碗递到唇边便已精准抬手接住，仰头一饮而尽。刹那间，他苍老沙哑的嗓音如闷雷般滚过死水—— #id:c3_tir_02 #spk:narrator
    “神裔的拉厄耳忒斯之子，多谋的奥德修斯。你为何抛下太阳的光辉，涉水来见这群毫无欢愉的死者？收起你的剑吧，既然我喝了血，便把明码标价的真话全都说给你听。” #id:c3_tir_03 #spk:tiresias
    { shoutedName:
        “你在独眼巨人崖下亲口喊出的真名，已经让撼地海神波塞冬记恨入骨。归乡之路不会顺风顺水——每往前一里，大海都要从你船上啃下一块活肉。” #id:c3_tir_04a #spk:tiresias
    - else:
        “你虽机敏地把真名咽进了肚里，未让波塞冬立刻劈碎你的龙骨，可失明巨兽的怨毒仍压在海面之上。想回伊塔卡，你依然得穿过两道谁也逃不掉的鬼门关。” #id:c3_tir_04b #spk:tiresias
    }
    “听好你的前路：离开冥河之后，你们先会驶入一面无风无浪的黑铜镜海——那里是塞壬姐妹的白骨礁石。她们的歌声不唱俗调，而是顺着你脑子里已经生根的创伤与念想，句句往你心缝里钻。想活命，就给船员耳中灌满软蜂蜡，拿最粗的缆绳把你自己死死捆在主桅上。” #id:c3_tir_05 #spk:tiresias
    “过了塞壬海，便是狭长一线天的绝命海峡。左舷是每日吞吐三次黑水的卡律布狄斯巨涡，右舷陡崖藏着六头巨怪斯库拉。记牢我的话，精明的谋士——那道海峡没有全员生还的巧法，哪怕你算尽天机，也必须拿活人的命去过路。” #id:c3_tir_06 #spk:tiresias
    没有全员生还的巧法？胡扯！只要让我看清风向、水速和礁石角度，世上就没有算不出来的死局！ #id:c3_tir_07 #spk:logic #passive:logic:8
    别嘴硬了。听听老先知声音里那股毫无起伏的冷意——他不是在吓唬你，他只是在念一张已经印好日期的账单。 #id:c3_tir_08 #spk:inland #passive:inland:8
    { gotSuitorsIntel:
        “至于伊塔卡——你早已从喀耳刻口中探出了那群盘踞大厅、吞食你牛羊的傲慢求婚者。你若还能孤身或残部踏上故土，别急着挥剑，隐姓埋名方有活机。” #id:c3_tir_09a #spk:tiresias
    - else:
        “就算你九死一生踏回伊塔卡，家门里等你的也不是安稳热汤——一群傲慢无礼的恶客正盘踞在你的厅堂里挥霍家产、逼迫你的妻子。到那时，你得先学会像无名乞丐一样咽下木凳与羞辱。” #id:c3_tir_09b #spk:tiresias
    }
    特瑞西阿斯顿了顿，将黄金木杖在黑礁石上重重一顿，发出清越得令人心悸的回响：“还有最后一件事——等你肃清宫殿、重掌伊塔卡之后，归程仍未彻底画上句号。终有一天，你要扛起一支磨损的船桨独自走向内陆深处，一直走到遇见一个从未见过大海的陌生旅人，指着你的船桨问你‘肩上为何扛着一把扬谷的簸箕’。直到那时，你才算真正离开海神的阴影，安稳老去。” #id:c3_tir_10 #spk:tiresias
- else:
    特瑞西阿斯静静立在黑礁石上，盲眼望穿铅灰浓雾：“神谕已经说尽，黑船的灯火正在雾外等你。你还有什么没参透的吗？” #id:c3_tir_rep #spk:tiresias
}

+ { not ch3_tiresias_resolved } [凝视先知盲眼后的暗涌，细品神谕与“内陆船桨”的深意 #check:white:chk_mist_tiresias_oracle]
    { last_check_passed:
        -> ch3_tiresias_oracle_ok
    - else:
        -> ch3_tiresias_oracle_fail
    }
+ { not ch3_tiresias_resolved } [不再多问，郑重向先知躬身行礼并接过他递来的黄金路引木杖]
    -> ch3_tiresias_take_staff_direct
+ [收起思绪，退回冷雾滩头]
    先知缓缓颔首，灰袍重新隐入薄雾。 #id:c3_tir_exit #spk:narrator #cam:reset
    -> DONE

=== ch3_tiresias_oracle_ok ===
~ ch3_tiresias_resolved = true
你盯着先知毫无焦点的乳白眼眸，忽地听懂了那句“扛着船桨走向不知大海为何物的内陆”——海不只是风浪，是你十年血战、骄傲、算计与杀戮的影子。只有走到连船桨都被错认成农具的地方，你才算真正放下了特洛伊。 #id:c3_tir_ok_01 #spk:inland #passive:inland:6 #clue:clue_mist_tiresias_prophecy #xp:25
特瑞西阿斯干瘪的唇角罕见地牵起一丝几不可察的笑意：“听懂了？那就好。拿着这根木杖——它护不住你的皮肉，却能在雾重之时，替你敲响脚下暗礁。” #id:c3_tir_ok_02 #spk:tiresias #item:give:item_golden_staff #sfx:item_pickup #objective:回到远景等待返航的黑船，驶离冥河前往塞壬黑海
暗哑沉重的黄金木杖落入掌心，冰凉得让你的头脑如秋夜般清澈。前方的塞壬海、绝命海峡与伊塔卡宫门，你都记死了。 #id:c3_tir_ok_03 #spk:narrator #cam:reset
-> DONE

=== ch3_tiresias_oracle_fail ===
你试图追问塞壬歌声的弱点与海峡里保住全船的秘诀，可你的声音刚撞上黑礁石，就被盲眼先知冷淡地挡了回来。 #id:c3_tir_fail_01 #spk:narrator #vital:morale:-1
“别想从死人嘴里讨价还价，奥德修斯。”特瑞西阿斯冷声道，“你若还没看清自己的心，问再多也只是耳旁风。去岸边吹吹冷风，或者直接拿了路引上船吧。” #id:c3_tir_fail_02 #spk:tiresias
你按住发闷的额角，暂时退开半步。 #id:c3_tir_fail_03 #spk:narrator #cam:reset
-> DONE

=== ch3_tiresias_take_staff_direct ===
~ ch3_tiresias_resolved = true
你深吸一口冰凉死气，向盲眼先知深深一礼：“多谢赐言，特瑞西阿斯。塞壬、海峡、伊塔卡——该还的债，我会一笔笔去走。” #id:c3_tir_dir_01 #spk:odysseus
先知缓缓将手中那根暗哑沉重的黄金路引木杖递进你掌心：“去吧，活人。黑水留不住要回家的人。” #id:c3_tir_dir_02 #spk:tiresias #item:give:item_golden_staff #sfx:item_pickup #xp:15 #objective:回到远景等待返航的黑船，驶离冥河前往塞壬黑海
木杖冰凉沉手，杖头隐约传来远海浪涌的低微震颤。你握紧木杖，转身望向雾外那豆暖黄的黑船灯火。 #id:c3_tir_dir_03 #spk:narrator #cam:reset
-> DONE

// ----------------------------------------------------------------------------
// 冷雾岸热点 4：左远景等待返航的黑船灯火（M2 终幕收束 + #m2_complete）
// ----------------------------------------------------------------------------
=== ch3_mother_hs_ship ===
浓雾边缘的铅灰海面上，你们那条黑船正随着死水微微起伏。船头挂着一盏用破麻布挡着风的松脂提灯，微弱却执拗地亮着一豆暖黄光晕。老舵手菲隆和卡斯托正趴在舷边焦急地张望。 #id:c3_ship_01 #spk:narrator #cam:hs_mist_ship
{ not ch3_tiresias_resolved:
    你千里迢迢渡海闯入冥河，为的正是盲眼先知特瑞西阿斯的归途神谕。先去右侧黑礁石见先知一面，拿到归途指引再登船返航吧。 #id:c3_ship_need_tir #spk:system #cam:reset
    -> DONE
}
{ not ch3_mother_resolved:
    菲隆隔着浅水压低嗓音唤你：“船长，先知的话问到了吗？咱们随时能拔锚！”你忍不住回头望了一眼左侧浅滩——白发母亲安提克勒亚依然怀抱旧毛衣静静站在冷雾里，等着你最后的告别。 #id:c3_ship_mom_wait #spk:narrator
    + [转身回浅滩，再去看看冷雾里的母亲]
        你攥了攥手里的木杖，决定不能就这样不告而别。 #id:c3_ship_back_mom #spk:narrator #cam:reset
        -> DONE
    + [咬牙不再回头，涉水登船起锚驶离冥河 ▸]
        -> ch3_m2_finale
- else:
    “船长回来了！”菲隆长长舒出一口白气，连忙和卡斯托一起把湿滑的登船木板架上冻土滩头，“快上来！这鬼地方冷得连船桨都快冻裂了！” #id:c3_ship_ready #spk:philon
    + [踏上木板登回黑船，下令驶离冥河奔赴下一片黑海 ▸]
        -> ch3_m2_finale
    + [在岸边再停片刻，多看一眼这片冷雾河滩]
        你扶住湿冷的木桩，让河风再吹醒半寸神智。 #id:c3_ship_stay #spk:narrator #cam:reset
        -> DONE
}

// ============================================================================
// M2 终幕汇总（第二、三章伏笔合流，展望第四章塞壬黑海，触发 #m2_complete）
// ============================================================================
=== ch3_m2_finale ===
你跨回熟悉而粗糙的橡木甲板，反手砍断结满白霜的系泊缆绳。二十根船桨齐齐切进铅灰死水，黑船缓缓调转船头，沿着来时的洋流挣脱了永夜浓雾的怀抱。 #id:m2_end_01 #spk:narrator #cam:reset #xp:40 #checkpoint:m2_complete #objective:第二、三章终 · 黑船驶离冥河，前方是死寂无风的塞壬黑海
天边终于重新露出一线惨淡的鱼肚白，温热的阳光重新落回船员们发青的脸颊。大伙儿不约而同发出一声近乎劫后余生的喘息。 #id:m2_end_02 #spk:narrator
{ stayedLong:
    按你在血坑边许下的重誓，黑船先绕回艾艾亚岛晨雾未散的东海岬。你们在干枯松枝上点起熊熊火葬柴堆，收殓了年轻水手埃尔佩诺尔摔折的尸骨，在风口堆起一座面向伊塔卡的土坟，把那支磨损的三号白蜡木船桨牢牢插在坟头。风吹过木桨，像少年最后一次跟大家道别。 #id:m2_end_03a #spk:narrator
- else:
    后排桨位上，活蹦乱跳的埃尔佩诺尔正涨红着脸跟卡斯托较劲比谁划得更齐。你早早砍断艾艾亚岛的温水缆绳，把这孩子的命实实在在留在了日光底下。 #id:m2_end_03b #spk:narrator
}
{ ch3_mother_resolved:
    { letMotherGo:
        海风吹动你的披风，你下意识摸了摸肩头——那件没织完的暗红旧毛衣早已融进你的骨血，不沉重，却让胸口暖得踏实。你学会了松开手，才真正带走了母亲的念想。 #id:m2_end_04a #spk:empathy #passive:empathy:6
    - else:
        你低头看了一眼自己空荡荡的掌心。指缝里早已被海水冲净，可那捧在冥河冷雾里抓碎的惨白冷灰，仍像凉飕飕地贴在骨节上，逼着你的眼睛比刀锋更冷。 #id:m2_end_04b #spk:inland #passive:inland:6
    }
}
{ gotSuitorsIntel:
    “伊塔卡的厅堂里坐满了一百头恶犬。”你低声默念着喀耳刻透露的暗讯，手掌缓缓按上先知留下的黄金木杖。归家不只是靠岸，还有一场硬仗在石柱阴影里等着你。 #id:m2_end_05 #spk:logic #passive:logic:6
}
正午刚过，原本鼓满船帆的顺风忽然凭空死绝。前方的爱琴海平展得诡异，宛如一面打磨得漆黑发亮的青铜古镜；远方几座堆满惨白兽骨与人骨的荒礁之间，缓缓飘来一缕极轻、极甜、像直接贴着你耳蜗响起的低语—— #id:m2_end_06 #spk:narrator
那歌声甚至不像陌生女子的曲调。它听起来……竟像你脑海里那些最深、最痛、最不愿触碰的旧念头，正用你自己的声音呼唤你的名字。 #id:m2_end_07 #spk:inland #passive:inland:6
菲隆脸色骤变，冲你嘶声大喊：“船长！蜂蜡！快拿麻绳——咱们进了塞壬的黑镜海了！” #id:m2_end_08 #spk:philon
冥河的寒雾彻底甩在了船尾，前方再无回头潮水。第四章《铁律与边界》就在眼前。 #id:m2_end_09 #spk:system

+ [抓起蜂蜡与粗麻绳冲上主甲板，迎向死寂的塞壬黑镜海 ▸]
    -> ch4_siren_entry
