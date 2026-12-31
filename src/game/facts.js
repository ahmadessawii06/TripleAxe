// معلومات اللعبة اللي بتنبنى منها المراحل (season.js). كل سطر معلومة وحدة

const table = (text) => text.trim().split('\n').map((line) => line.split('|').map((cell) => cell.trim()));

// الموب | صحته | شو بوقّع | وين بيته | 3 تلميحات بصوته
export const MOBS = table(`
allay|20|||بحب الموسيقى وبرقص جنب الجوك بوكس|أعطيني غرض وبجمّعلك زيه|لوني أزرق وبطير حواليك
armadillo|12||السافانا|لما أخاف بتلفلف وبصير طابة|العناكب بتخاف مني|من قشرتي بتعمل درع لكلبك
axolotl|14||لش كيف|بسبح معك وبهاجم الجارديان|إلي 5 ألوان، والأزرق نادر كثير|لو تأذيت بعمل حالي ميت
bat|6||الكهوف|بنام وراسي لتحت|ما بوقّع ولا إشي لما أموت|بضل أرفرف بالكهوف وبزعجك
bee|10|||بلف عالورد كل اليوم|إذا قرصتك بموت بعدها|بيتي مليان عسل
blaze|20|i:blaze_rod|نذر فورترس|برمي عليك 3 كرات نار ورا بعض|كرة الثلج بتوجعني|بدون عصاي ما في جرعات
bogged|16|i:bone|المستنقع|عظامي مغطية بالطحلب|سهامي مسمومة|لو قصّيتني بالمقص بعطيك فطر
breeze|30|i:breeze_rod|ترايل تشامبر|بضربك بالهوا مش بالنار|السهام بترجع عني|من عصاي بتعمل ميس
camel|32||الصحرا|بركب عليّ اثنين مع بعض|بقعد وبقوم على مهلي|أكلي الصبار
cat|10|i:string|القرية|الكريبر بهرب مني|بجيبلك هدايا لما تصحى|بقعد على صندوقك وما بخليك تفتحه
cave_spider|12|i:string|ماينشافت|صغير وعضتي بتسمّم|لوني أزرق غامق|بطلع من سباونر بين الخشب والخيطان
chicken|4|i:feather||ما بتأذى لو وقعت من فوق|كل شوي بنزّل بيضة|أحياناً زومبي صغير بركب عضهري
cod|3||البحر|بسبح مع أصحابي بمجموعات|القطط والدلافين بتحبني|لو طلعت من المي بضل أنط
copper_golem|12|i:copper_ingot||بتعملني بيقطينة وبلوك نحاس|بنقل أغراضك من صندوق لصندوق|لو كبرت بصدّي وبصير تمثال
cow|10|i:leather||بعطيك حليب بسطل فاضي|بحب القمح|من جلدي بتعمل كتب
creaking|1||بيل غاردن|بتحرك بس لما ما تطلع فيّ|ما بموت لحد ما تكسر قلبي|بطلع بالليل بين الشجر الأبيض
creeper|20|i:gunpowder||بمشي وراك بدون صوت|بخاف من القطط|البرق بخليني أقوى بمرتين
dolphin|10||البحر|اسبح جنبي وبصير أسرع|أطعمني سمك وبدلّك على كنز|بنط برا المي وبلعب
donkey|15|i:leather||فيك تحط صندوق عضهري|لو تجوزت حصان بجيب بغل|دينيي أطول من دينين الحصان
drowned|20|i:rotten_flesh|البحر|كنت زومبي وضليت تحت المي|أحياناً بمسك ترايدنت|بطلع من البحر بالليل
elder_guardian|80||أوشن مونيومنت|بتعبك وما بخليك تكسر بلوكات|بطلعلك بوجهك فجأة وبخوّفك|في منا 3 بس بكل بيت
enderman|40|i:ender_pearl||بحمل بلوكات وبمشي فيهم|لا تطلع بعيوني|المي بتأذيني وبختفي
endermite|8|||أصغر موب بالإند، وبختفي بسرعة|ممكن أطلع لما ترمي بيرل|الاندرمان بكرهني وبلحقني
evoker|24|i:totem_of_undying|وودلاند مانشن|بطلّع أنياب من الأرض|بنادي على الفيكس يساعدوني|بوقّع غرض بنقذك من الموت
fox|10|||بنام بالنهار وبصيد بالليل|بحب التوت|بحمل الأغراض بتمي
frog|10||المستنقع|لساني طويل وبلقط السلايم|إلي 3 ألوان حسب وين كبرت|بوكل ماغما كيوب صغير وبعطيك ضو
ghast|10|i:ghast_tear|النذر|صوتي زي بكاء القطط|فيك ترجّع كرتي عليّ|طاير وأبيض وكبير كثير
glow_squid|10|i:glow_ink_sac|الكهوف|بضوّي تحت المي|حبري بخلي اليافطة تلمع|بعيش بالمي اللي بالعتمة
goat|10||جبال الثلج|بنطّ أعلى من كل الحيوانات|إذا وقفت قدامي بدفشك|من قروني بينعمل بوق
guardian|30|i:prismarine_shard|أوشن مونيومنت|عندي عين وحدة وليزر|شوكي بأذيك لو ضربتني|بحرس معبد تحت البحر
happy_ghast|20|||بحمل 4 لاعبين وبطير|كنت ناشف وحطيتني بالمي|بحب كرات الثلج
hoglin|40|i:leather|النذر|بهجم عليك وبطيّرك لفوق|بخاف من الفطر الأزرق|لو جبتني عالأوفروورلد بصير زوجلن
horse|22|i:leather||بوقّعك كم مرة قبل ما أحبك|بدون سرج ما بتقدر تتحكم فيّ|جزرة ذهبية وبجيب مهر
husk|20|i:rotten_flesh|الصحرا|زومبي والشمس ما بتحرقني|لو ضربتك بتجوع|بيتي كله رمل
iron_golem|100|i:iron_ingot|القرية|بحرس القرويين|بطيّر الموبات بالهوا لما أضربهم|أحياناً بعطي وردة لطفل
llama|22|i:leather||ببصق على اللي بزعلني|بمشي ورا بعض زي القطار|فيك تحط سجادة عضهري
magma_cube|16|i:magma_cream|النذر|زي السلايم بس حامي|بنط ونطتي بتحرق|كل ما تضربني بصير أصغر وأكثر
mooshroom|10|i:leather|ماشروم آيلند|بقرة بس عليّ فطر|بعطيك شوربة بصحن فاضي|لو قصّيتني برجع بقرة عادية
ocelot|10||الجنغل|بشبه القطة بس ما بصير إلك|لو أعطيتني سمك بثق فيك|الدجاج بخاف مني
panda|20|i:bamboo|الجنغل|أكلي المفضل البامبو|لوني أبيض وأسود|ابني الصغير بعطس فجأة وبخوّفني
parrot|6|i:feather|الجنغل|بقعد على كتفك|بقلّد أصوات الموبات|لا تعطيني كوكيز!
phantom|20|i:phantom_membrane||بطلعلك لو ما نمت 3 أيام|بنزل عليك من السما|بحترق لما تطلع الشمس
pig|10|||بتسوقني بجزرة على عصا|لو ضربني البرق بصير زومبي بيجلن|لوني زهري
piglin|16||النذر|بحب الذهب أكثر من كل إشي|بخاف من السول فاير|لو طلعت عالأوفروورلد بصير زومبي
piglin_brute|50||باستيون|ما بهمني الذهب ولا بتبادل|بحمل فأس ذهب وضربتي قوية|بحرس كنز الباستيون
pillager|24||بيلجر أوتبوست|سلاحي كروس بو|بمشي مع عصابة وبهجم على القرى|بيتي برج خشب عالي
polar_bear|30||الثلج|ابني الصغير جنبي، لا تقرب|بوقف على رجليّ لما أعصّب|فروي أبيض وبسبح منيح
pufferfish|3|i:pufferfish|البحر|بنتفخ لما تقرب مني|لو أكلتني بتتسمم وبتدوخ|بتعمل مني جرعة تنفس تحت المي
rabbit|3|i:rabbit_foot||بمشي نط وما بوقف|الذئب والثعلب بلحقوني|من رجلي بتعمل جرعة نط
ravager|100|i:saddle||زي الثور بس وحش|بكسر الزرع والورق وأنا بركض|دايماً بوقّع سرج
salmon|3|||بسبح عكس المي وبطلع الشلال|لوني أحمر وأخضر|بتلاقيني بالنهر كمان
sheep|8|b:white_wool||بوكل عشب وبرجع يطلع صوفي|فيك تصبغني|بدونا ما في سرير
shulker|30|i:shulker_shell|إند سيتي|ضربتي بتطيّرك لفوق|بتخبى جوا بيتي|من صدفتي بتعمل صندوق متنقل
silverfish|8||سترونغ هولد|بتخبى جوا الحجر|لو ضربتني بنادي على إخوتي|صغير ورمادي وبزحف بسرعة
skeleton|20|i:bone||بضربك من بعيد بالقوس|الشمس بتحرقني|الذئاب بتلحقني عشان عظامي
skeleton_horse|15|i:bone||بطلع مع البرق وممكن أكون فخ|بتركبني وبمشي تحت المي|كلي عظام
slime|16|i:slime_ball|المستنقع|بنط وبنقسم لما تضربني|لوني أخضر ولزق|بطلع أكثر لما القمر كامل
sniffer|14|||أكبر حيوان، وانفي كبير|بشم الأرض وبطلّع بذور قديمة|بيضتي تحت رمل بالبحر الدافي
snow_golem|4|i:snowball||براسي يقطينة|برمي كرات ثلج|وين ما بمشي بصير ثلج
spider|16|i:string||بطلع عالحيطان|بالنهار ما بهاجمك لحالي|عيوني حمرا بالعتمة
squid|10|i:ink_sac|البحر|برش حبر أسود وبهرب|إلي 8 رجلين|بتعمل من حبري كتاب بتكتب فيه
stray|20|i:bone|الثلج|سكيلتون وأواعيّ مشققة|سهامي بتبطّئك|بيتي وين الثلج
strider|20|i:string|النذر|بمشي فوق اللافا|برجف من البرد برا اللافا|بتسوقني بفطر على عصا
tropical_fish|3||البحر|إلي ألوان وأشكال بالآلاف|بيتي عند المرجان|الأكسولوتل بحب ياكلني من السطل
turtle|30|||برجع أبيض وين انولدت|ابني لما يكبر بوقّع سكيوت|من قشرتي بتعمل خوذة تنفس
vex|14||وودلاند مانشن|بمر من جوا الحيطان|صغير وطاير ومعي سيف|الإيفوكر هو اللي بناديني
villager|20||القرية|بشتغل وببيعلك أغراض بزمرد|بنام لما تغيب الشمس|الزومبي بحوّلني
vindicator|24|i:emerald|وودلاند مانشن|بركض عليك بفأس حديد|لو سميتني Johnny بضرب الكل|لوني رمادي وحواجبي معقدة
wandering_trader|20|||معي لامتين دايماً|بظهر فجأة وببيع وبروح|بشرب جرعة اختفاء بالليل
warden|500|b:sculk_catalyst|إنشنت سيتي|ما بشوف، بس بسمعك وبشمك|بطلع لما يصرخ الشريكر|أقوى موب وما بفيد تحاربني
witch|26|i:glowstone_dust|المستنقع|برمي عليك جرعات|بشرب جرعة لما أتأذى|بيتي كوخ خشب فوق المي
wither|300|i:nether_star||إلي 3 روس|بتعملني بسول ساند وجماجم|بكسر كل إشي حواليّ
wither_skeleton|20|i:coal|نذر فورترس|طويل وأسود ومعي سيف حجر|ضربتي بتخلي قلوبك سودا|من جمجمتي بتستدعي زعيم
wolf|8|||أعطيني عظمة وبصير إلك|بحارب معك|الخروف والأرنب بهربوا مني
zoglin|40|i:rotten_flesh||كنت هوجلن وطلعت من النذر|بهجم على كل إشي بتحرك|لحمي خربان وأخضر
zombie|20|i:rotten_flesh||بكسر الأبواب بالصعب|الشمس بتحرقني|بصرخ وبمد إيديّ لقدام
zombie_villager|20|i:rotten_flesh||تفاحة ذهبية وجرعة ضعف وبرجع زي قبل|كنت ببيع وبشتري|انفي طويل وجلدي أخضر
zpiglin|20|i:gold_nugget|النذر|لو ضربت واحد منا كلنا بنهجم|نصي عظم ونصي زهري|معي سيف ذهب
`).map(([name, hp, drop, home, ...hints]) => ({ id: `m:${name}`, hp: Number(hp), drop, home, hints }));

// مين كمان ممكن يوقّع نفس الغرض، عشان السؤال ما يصير إله جوابين
export const ALSO = {
  'i:gunpowder': ['m:ghast', 'm:witch'], 'i:emerald': ['m:evoker', 'm:villager', 'm:pillager'], 'i:iron_ingot': ['m:zombie', 'm:husk', 'm:zombie_villager'],
  'i:prismarine_shard': ['m:elder_guardian'], 'i:glowstone_dust': ['m:witch'], 'i:coal': [], 'i:gold_nugget': ['m:zpiglin'], 'i:slime_ball': ['m:panda'],
};

// كم نقطة جوع بعبّي الأكل
export const FOOD = table(`
i:cooked_beef|8
i:cooked_porkchop|8
i:pumpkin_pie|8
i:rabbit_stew|10
i:golden_carrot|6
i:cooked_chicken|6
i:mushroom_stew|6
i:honey_bottle|6
i:bread|5
i:baked_potato|5
i:cooked_cod|5
i:apple|4
i:chorus_fruit|4
i:carrot|3
i:cookie|2
i:melon_slice|2
i:sweet_berries|2
i:potato|1
i:dried_kelp|1
`).map(([id, n]) => [id, Number(n)]);
// كم مرة بتستعمله قبل ما ينكسر
export const LASTS = table(`
i:netherite_pickaxe|2031
i:diamond_pickaxe|1561
i:iron_pickaxe|250
i:stone_pickaxe|131
i:wooden_pickaxe|59
i:golden_pickaxe|32
i:mace|500
i:crossbow_standby|465
i:elytra|432
i:bow|384
i:shield|336
i:shears|238
i:fishing_rod|64
`).map(([id, n]) => [id, Number(n)]);
// كم غرض بشوي بالفرن
export const FUEL = table(`
i:lava_bucket|100
b:coal_block|80
b:dried_kelp_block|20
i:blaze_rod|12
i:coal|8
i:oak_boat|6
b:oak_planks|1.5
i:stick|0.5
`).map(([id, n]) => [id, Number(n)]);
// قوة الضربة (نقاط)
export const HITS = table(`
i:netherite_axe|10
i:diamond_axe|9
i:netherite_sword|8
i:diamond_sword|7
i:iron_sword|6
i:stone_sword|5
i:golden_sword|4
i:diamond_shovel|5.5
i:stick|1
`).map(([id, n]) => [id, Number(n)]);

// أزواج "وصّل كل واحد بصاحبه"
export const PAIRS = {
  smelt: ['حطيناهم بالفرن، شو بطلع؟', 'b:furnace', [['b:sand', 'b:glass'], ['i:clay_ball', 'i:brick'], ['b:cobblestone', 'b:stone'], ['i:raw_iron', 'i:iron_ingot'], ['i:raw_gold', 'i:gold_ingot'], ['i:raw_copper', 'i:copper_ingot'], ['b:stone', 'b:smooth_stone'], ['b:netherrack', 'i:nether_brick'], ['b:ancient_debris', 'i:netherite_scrap'], ['i:potato', 'i:baked_potato'], ['i:chorus_fruit', 'i:popped_chorus_fruit']]],
  love: ['كل واحد شو بوكل؟', 'i:wheat', [['m:wolf', 'i:cooked_beef'], ['m:panda', 'i:bamboo'], ['m:frog', 'i:slime_ball'], ['m:armadillo', 'i:spider_eye'], ['m:horse', 'i:golden_carrot'], ['m:llama', 'b:hay_block'], ['m:fox', 'i:sweet_berries'], ['m:pig', 'i:carrot'], ['m:cow', 'i:wheat'], ['m:chicken', 'i:pumpkin_seeds'], ['m:happy_ghast', 'i:snowball']]],
  job: ['كل بلوك شو بصير القروي عنده؟', 'm:villager', [['b:lectern', 'أمين مكتبة'], ['b:composter', 'مزارع'], ['b:smoker', 'لحّام'], ['b:barrel', 'صياد سمك'], ['b:loom', 'راعي غنم'], ['b:blast_furnace', 'حدّاد دروع'], ['b:fletching_table', 'صانع سهام'], ['b:cartography_table', 'رسّام خرائط'], ['b:stonecutter', 'بنّا']]],
  brew: ['كل مكوّن شو بعمل بالجرعة؟', 'i:brewing_stand', [['i:sugar', 'سرعة'], ['i:magma_cream', 'ضد النار'], ['i:golden_carrot', 'رؤية ليلية'], ['i:blaze_powder', 'قوة'], ['i:ghast_tear', 'تعافي'], ['i:glistering_melon_slice', 'شفاء'], ['i:rabbit_foot', 'نطة عالية'], ['i:pufferfish', 'تنفس تحت المي'], ['i:phantom_membrane', 'نزول بطيء'], ['i:spider_eye', 'سم'], ['i:turtle_helmet', 'تيرتل ماستر']]],
  book: ['كل تسحيرة لأي غرض؟', 'i:enchanted_book', [['i:diamond_pickaxe', 'Fortune'], ['i:bow', 'Infinity'], ['i:trident', 'Riptide'], ['i:diamond_boots', 'Depth Strider'], ['i:diamond_sword', 'Looting'], ['i:fishing_rod', 'Lure'], ['i:crossbow_standby', 'Multishot'], ['i:diamond_helmet', 'Respiration'], ['i:mace', 'Wind Burst'], ['i:diamond_leggings', 'Swift Sneak']]],
  use: ['مين لمين؟', 'b:chest', [['i:ender_eye', 'إند بورتال'], ['i:flint_and_steel', 'نذر بورتال'], ['i:music_disc_cat', 'جوك بوكس'], ['i:lapis_lazuli', 'إنشانتنغ تيبل'], ['i:trial_key', 'فولت'], ['i:nether_star', 'بيكون'], ['i:heart_of_the_sea', 'كوندويت'], ['i:bone_meal', 'زرع']]],
};

// أسئلة أرقام: السؤال | الجواب | الصورة | معلومة. اللي جوابها 5 وطالع بتنفع تكون مرحلة رقم
export const NUMBERS = table(`
كم إندر بيرل بتحط فوق بعض بخانة وحدة؟|16|i:ender_pearl|
كم كرة ثلج بتوسع بالخانة الوحدة؟|16|i:snowball|
كم سطل فاضي بتحط بالخانة الوحدة؟|16|i:bucket|والسطل المليان خانة لحاله
كم سهم بتحط بالخانة الوحدة؟|64|i:arrow|
كم مرة بتستعمل المعول الحديد قبل ما ينكسر؟|250|i:iron_pickaxe|
كم مرة بتستعمل المعول الخشب قبل ما ينكسر؟|59|i:wooden_pickaxe|
كم مرة بتستعمل المعول الحجر قبل ما ينكسر؟|131|i:stone_pickaxe|
كم مرة بتستعمل المعول الذهب قبل ما ينكسر؟|32|i:golden_pickaxe|أسرع معول وأضعف معول
كم سهم بتطلق بالقوس قبل ما ينكسر؟|384|i:bow|
كم مرة بتصيد بالسنارة قبل ما تنكسر؟|64|i:fishing_rod|
كم سكة عادية بتطلع من الوصفة الوحدة؟|16|i:rail|
كم لوح زجاج بطلع من 6 زجاج؟|16|i:glass_pane|
كم حبة كوكيز بتطلع من الوصفة الوحدة؟|8|i:cookie|
كم غرض بشوي سطل اللافا بالفرن؟|100|i:lava_bucket|
كم غرض بشوي بلوك الفحم؟|80|b:coal_block|
كم غرض بتشوي حبة الفحم الوحدة؟|8|i:coal|
كم غرض بشوي البليز رود؟|12|i:blaze_rod|
كم ثانية بضل الفرن العادي على الغرض الواحد؟|10|b:furnace|والبلاست فيرنس والسموكر نصها
كم ثانية بتاخد شقفة اللحم على الكامب فاير؟|30|i:campfire|
كم بلوك بقدر البيستون يدفش مرة وحدة؟|12|b:piston|
لكم بلوك بتوصل إشارة الريدستون؟|15|i:redstone|
كم خانة بالبرميل؟|27|b:barrel|
كم خانة بالديسبنسر؟|9|b:dispenser|
كم خانة بالهوبر؟|5|i:hopper|
كم خانة بصندوق الحمار؟|15|m:donkey|
كم خانة بشنطتك كلها مع الشريط اللي تحت؟|36|b:chest|
كم مرحلة لحد ما يكبر القمح؟|8|i:wheat|
كم مرة بتوكل من الكيكة لحد ما تخلص؟|7|i:cake|
كم لون صبغة باللعبة؟|16|i:black_dye|
كم شكل للقمر؟|8|b:end_stone|
كم سترونغ هولد بالعالم الواحد؟|128|i:ender_eye|
كم إند كريستال حوالين التنين؟|10|i:end_crystal|
كم إندر آي بدها الإند بورتال؟|12|i:ender_eye|
كم أوبسيديان بالنذر بورتال الكامل مع الزوايا؟|14|b:obsidian|
كم بلوك أكبر ضلع لنذر بورتال مع الإطار؟|23|m:portal|
كم نقطة صحة عند الويذر؟ (جافا)|300|m:wither|
كم نقطة صحة عند التنين؟|200|i:dragon_breath|
كم نقطة صحة عند الآيرون غولم؟|100|m:iron_golem|
كم نقطة صحة عند الرافجر؟|100|m:ravager|
كم نقطة صحة عند الإلدر جارديان؟|80|m:elder_guardian|
كم نقطة صحة عند الاندرمان؟|40|m:enderman|
كم نقطة صحة عند الساحرة؟|26|m:witch|
كم نقطة صحة عند البيجلن بروت؟|50|m:piglin_brute|
كم أعلى لفل بالإنشانتنغ تيبل؟|30|b:enchanting_table|
من أي لفل السندان بقول «غالي كثير»؟|40|b:anvil|
كم شغلة (مهنة) للقرويين؟|13|m:villager|غير اللي بدون شغل
كم نغمة للنوت بلوك؟|25|b:note_block|
كم آلة موسيقى بطلّع النوت بلوك؟|16|b:note_block|
كم لون للحصان؟|7|m:horse|
كم شكل للقطط؟|11|m:cat|
كم شكل للذئب؟|9|m:wolf|
كم لون للأكسولوتل؟|5|m:axolotl|
كم لون للببغاء؟|5|m:parrot|
كم طبقة ثلج بتعمل بلوك كامل؟|8|i:snowball|
كم بلوك ارتفاع سقف النذر؟|128|b:netherrack|
كم بلوك من أول العالم لآخره بالطول؟ (من البدروك للسقف)|384|b:deepslate|من 64- لحد 320
على أي ارتفاع Y الكوبر أكثر؟|48|i:raw_copper|
على أي ارتفاع Y النذرايت أكثر؟|15|b:ancient_debris|
كم سبيكة نذرايت بدك لدرع دايموند كامل؟|4|i:netherite_chestplate|
كم بلوك بطلع أول طابق بالبيكون؟|9|b:beacon|
كم حديد بدك للسندان الواحد؟|31|b:anvil|3 بلوكات و4 سبايك
كم خشب بدو الصندوق؟|8|b:chest|
كم لوح خشب بطلع من 5 جذوع؟|20|b:oak_planks|
كم كتاب بتحط بالتشيزلد بوكشيلف؟|6|b:chiseled_bookshelf|
كم نقطة درع بالدايموند الكامل؟|20|i:diamond_chestplate|
كم نقطة درع بالحديد الكامل؟|15|i:iron_chestplate|
كم نقطة ضرر من رمية إندر بيرل؟|5|i:ender_pearl|
كم مرة بصرخ السكالك شريكر لحد ما يطلع الواردن؟|4|b:sculk_shrieker|
كم شحنة بالريسباون أنكور؟|4|b:respawn_anchor|
كم نحلة بتوسع الخلية؟|3|b:beehive|
كم شقفة لحم بتحط على الكامب فاير مع بعض؟|4|i:campfire|
كم شمعة بتحط بنفس البلوك؟|4|i:candle|
كم قنينة بتعبّي من الكولدرون المليان؟|3|i:cauldron|
كم لاعب بركب على الهابي غاست؟|4|m:happy_ghast|
كم لون طبيعي للخروف؟|6|m:sheep|أبيض وأسود وبني ورمادي ورمادي فاتح وزهري
كم لون للضفدع؟|3|m:frog|
كم أعلى مستوى لـSharpness؟|5|i:diamond_sword|
كم أعلى مستوى لـProtection؟|4|i:diamond_chestplate|
كم أعلى مستوى لـFortune؟|3|i:diamond_pickaxe|
كم أعلى مستوى لـLoyalty؟|3|i:trident|
`).map(([q, answer, art, why]) => ({ q, answer: Number(answer), art, why }));

// أسئلة عامة: السؤال | الصح | غلط | غلط | غلط | الصورة | معلومة
export const TRIVIA = table(`
الكريبر المشحون قتل زومبي، شو بوقع؟|راس زومبي|لحمة زومبي بس|دايموند|ولا إشي|m:creeper|
شو بصير لو حطيت مي على كونكريت باودر؟|بصير كونكريت قاسي|بختفي|بصير طين|بصير رمل|i:water_bucket|
شو بتلبس عشان تمشي فوق الباودر سنو؟|بوت جلد|بوت حديد|بوت دايموند|بوت ذهب|i:powder_snow_bucket|
بشو بتصلّح الإليترا؟|فانتوم ممبرين|جلد|ريش|خيط|i:elytra|
شو أقوى بلوك ما بفجّره الـTNT؟|أوبسيديان|حجر|بلوك حديد|ديب سليت|b:tnt|
مين بفتح الأبواب الخشب من القرية؟|القروي|البقرة|الآيرون غولم|القطة|i:oak_door|
كيف بتطفي لاعب مولّع بسرعة؟|سطل مي|سطل لافا|رمل|حليب|i:water_bucket|
شو بشيل كل تأثيرات الجرعات؟|الحليب|المي|العسل|التفاحة|i:milk_bucket|
شو بشيل السم بس وبخلي باقي التأثيرات؟|العسل|الحليب|المي|الخبز|i:honey_bottle|
شو بصير لو نمت بالإند؟|السرير بنفجر|بتنام عادي|بترجع عالبيت|بطلعلك فانتوم|b:white_bed|
أي أداة بتكسر الأوبسيديان؟|معول دايموند|معول حديد|معول ذهب|معول حجر|b:obsidian|
شو أقل معول بكسر الدايموند؟|حديد|حجر|ذهب|خشب|i:diamond|
شو أقل معول بطلّع حديد خام؟|حجر|خشب|ذهب|حديد|i:raw_iron|
بشو بتصيد السلايم؟ وين بطلع أكثر؟|بالمستنقع بالليل|بالصحرا بالنهار|بالبحر|بالقرية|m:slime|
مين بعطيك الترايدنت؟|الدراوند|الجارديان|الدلفين|السلحفاة|i:trident|
شو بنعمل من البليز باودر والإندر بيرل؟|إندر آي|نذر ستار|ماغما كريم|فاير تشارج|i:ender_pearl|
كيف بتخلي القوس ما يخلص سهام؟|Infinity|Power|Flame|Punch|i:bow|
أي تسحيرة بتخلي السهم يولّع؟|Flame|Power|Punch|Infinity|i:bow|
أي تسحيرة بتخليك تمشي فوق المي وهو بتجمد؟|Frost Walker|Depth Strider|Soul Speed|Respiration|i:diamond_boots|
أي تسحيرة بتخليك أسرع على السول ساند؟|Soul Speed|Swift Sneak|Frost Walker|Depth Strider|b:soul_sand|
أي تسحيرة بتصلّح غرضك من الخبرة؟|Mending|Unbreaking|Fortune|Looting|i:experience_bottle|
وين بتلاقي كتاب Swift Sneak؟|إنشنت سيتي|إند سيتي|نذر فورترس|جنغل تمبل|i:enchanted_book|
وين بتلاقي الهيفي كور؟|بالفولت بترايل تشامبر|بالإند سيتي|بالباستيون|بالقرية|i:mace|
وين بتلاقي الإليترا؟|إند شيب|إنشنت سيتي|نذر فورترس|أوشن مونيومنت|i:elytra|
وين بتلاقي سباونر البليز؟|نذر فورترس|باستيون|إند سيتي|ماينشافت|i:blaze_rod|
وين بتلاقي التوتم؟|مع الإيفوكر|مع البيلجر|مع الساحرة|مع الفيكس|i:totem_of_undying|
وين بتلاقي الإيكو شارد؟|إنشنت سيتي|ترايل تشامبر|ماينشافت|باستيون|i:echo_shard|
وين بتلاقي هارت أوف ذا سي؟|بكنز مدفون|بأوشن مونيومنت|بالقرية|بالإند|i:heart_of_the_sea|
وين بتلاقي النذر وارت؟|نذر فورترس|باستيون|إند سيتي|المستنقع|i:nether_wart|
شو بصير للنحاس مع الوقت؟|بصير أخضر|بصير ذهب|بنكسر|بصير أسود|b:copper_block|
كيف بتوقف النحاس عن إنه يصدّي؟|بتحط عليه هوني كومب|بتحط عليه مي|بتحط عليه سلايم|بتحطه بالنذر|i:honeycomb|
بشو بتشيل الشمع أو الصدا عن النحاس؟|فأس|معول|مقص|مجرفة|b:copper_bulb|
شو بصير لو مشي الهوجلن بالأوفروورلد؟|بصير زوجلن|بموت فوراً|بصير خنزير|ما بصير إشي|m:hoglin|
شو بخوّف الهوجلن؟|فطر واربد|ذهب|سول فاير|قطة|m:hoglin|
شو بخوّف الفانتوم؟|القطط|الذئاب|المشاعل|البوم|m:phantom|
كيف بتجيب بيضة التنين؟|بتوقعها عمشعل أو بتدفشها ببيستون|بمعول دايموند|بسلك تتش|بتكبس عليها|i:dragon_breath|
بشو بتلقط نفس التنين؟|قنينة زجاج|سطل|صحن|سلة|i:dragon_breath|
شو بتعمل من الشولكر شل وصندوق؟|شولكر بوكس|إندر تشست|برميل|هوبر|i:shulker_shell|
شو بصير بالقروي لو ضربه البرق؟|بصير ساحرة|بصير بيلجر|بصير زومبي|بموت|m:villager|
مين بخاف من الأرماديلو؟|العنكبوت|الزومبي|الكريبر|السكيلتون|m:armadillo|
شو بتعطي الدلفين عشان يدلّك على كنز؟|سمك|لحمة|جزر|ذهب|m:dolphin|
أي بلوك بشفط المي؟|إسفنج|صوف|رمل|قش|i:water_bucket|
شو بصير بالإسفنج المبلول بالنذر؟|بنشف فوراً|بنفجر|بصير لافا|بختفي|b:netherrack|
مي على لافا واقفة (المصدر)، شو بصير؟|أوبسيديان|كوبلستون|حجر|بازلت|i:lava_bucket|
لافا ماشية ولمست مي، شو بصير؟|كوبلستون|أوبسيديان|غرانيت|بازلت|i:lava_bucket|
لافا فوق سول سويل وجنبها بلو آيس، شو بطلع؟|بازلت|أوبسيديان|بلاكستون|كوبلستون|b:basalt|
أي بلوك بنزّل سرعتك وبتلزق فيه؟|هوني بلوك|سلايم بلوك|جليد|حجر|b:honey_block|
أي بلوك بنطّطك لفوق؟|سلايم بلوك|هوني بلوك|صوف|قش|b:slime_block|
أي بلوك بشيل أغلب ضرر الوقوع؟|بلوك قش|حجر|خشب|زجاج|b:hay_block|
شو بصير لو حطيت كامب فاير فوق بلوك قش؟|دخانه بطلع أعلى|بنطفي|بنفجر|بصير أزرق|i:campfire|
شو لون السول فاير؟|أزرق|أحمر|أخضر|بنفسجي|b:soul_sand|
كيف بتعطي اسم للموب؟|نيم تاغ من السندان|كتاب|يافطة|صبغة|i:name_tag|
شو بصير لو سميت موب Dinnerbone؟|بنقلب راسه لتحت|بصير ذهب|بطير|بصير أصغر|i:name_tag|
شو بصير لو سميت خروف jeb_؟|صوفه بتلوّن زي قوس قزح|بصير أسرع|بختفي|بصير أسود|m:sheep|
كيف بترجّع كرة الغاست عليه؟|بتضربها|بترمي عليها مي|بتهرب|بتلبس ذهب|m:ghast|
شو بتلبس عشان البيجلن يتركك؟|قطعة ذهب|قطعة حديد|يقطينة|قطعة جلد|m:piglin|
شو بصير لو فتحت صندوق قدام البيجلن؟|بعصّب عليك|بعطيك ذهب|بهرب|ما بصير إشي|m:piglin|
مين بشتغل عليه اللوم؟|رسمات البانر|الدروع|الجرعات|الخرائط|b:loom|
وين بتدمج خريطة مع ورق عشان تكبر؟|كارتوغرافي تيبل|لوم|سندان|سميثنغ تيبل|i:map|
وين بتحوّل الدايموند لنذرايت؟|سميثنغ تيبل|سندان|فرن|كرافتنغ تيبل|i:netherite_ingot|
شو بتحط بالإنشانتنغ تيبل مع الغرض؟|لابس|ريدستون|زمرد|كوارتز|b:enchanting_table|
وين بتشيل التسحيرات عن الغرض؟|غرايندستون|سندان|لوم|ستون كتر|b:grindstone|
مين بأخذ أغراض من الصندوق اللي فوقه؟|هوبر|دروبر|ديسبنسر|بيستون|i:hopper|
مين برمي السهم لوحده لما توصله إشارة؟|ديسبنسر|دروبر|هوبر|أوبزيرفر|b:dispenser|
مين بحس لما يتغير البلوك اللي قدامه؟|أوبزيرفر|ريبيتر|كومباريتور|بيستون|b:observer|
مين بأخّر إشارة الريدستون؟|ريبيتر|ليفر|زر|تارغت|i:repeater|
شو أول إشي بتعمله باللعبة؟|بتكسر شجرة|بتدوّر على دايموند|بتروح عالنذر|بتعمل بيكون|b:oak_log|
من شو بتنصنع الويند تشارج؟|بريز رود|بليز رود|ريش|سلايم|i:wind_charge|
شو بتعمل بالفرشاة؟|بتنظف الساسبيشس ساند|بتلوّن الحيطان|بتقص الصوف|بتكسر الزجاج|i:brush|
شو بصير لو أكلت كورس فروت؟|بتنتقل لمكان قريب|بتطير|بتتسمم|بتصير سريع|i:chorus_fruit|
شو بصير بالخنزير لو ضربه البرق؟|بصير زومبي بيجلن|بصير هوجلن|بنشوى|بختفي|m:pig|
مين هدول مش حقيقي؟|Herobrine|Notch|Jeb|Dinnerbone|i:book|
`).map(([q, right, b, c, d, art, why]) => ({ q, options: [right, b, c, d], art: [art], why }));

// جمل صح أو غلط: 1 صح، 0 غلط | الصورة
export const CLAIMS = table(`
الاندرمان بتأذى من المطر|1|m:enderman
التوتم بشتغل لو كان بالشنطة|0|i:totem_of_undying
السلحفاة بتمشي أسرع من الأرنب|0|m:turtle
الحليب بشيل تأثير السم|1|i:milk_bucket
الواردن بشوفك لو وقفت قدامه|0|m:warden
الإليترا بتتصلح بفانتوم ممبرين|1|i:elytra
المي بتنحط بالنذر بالسطل|0|i:water_bucket
الذهب أقوى درع باللعبة|0|i:golden_chestplate
النحلة بتموت بعد ما تقرص|1|m:bee
الثعلب بقدر يمسك توتم بتمه|1|m:fox
الببغاء بموت لو أكل كوكيز|1|m:parrot
البقرة بتوكل جزر عشان تجيب عجل|0|m:cow
الكريبر المشحون انفجاره أقوى|1|m:creeper
الشولكر بوكس بفضّي أغراضه لما تكسره|0|b:shulker_box
الإندر تشست بفرجيك نفس الأغراض بكل مكان|1|b:ender_chest
اليقطينة عراسك بتحميك من الاندرمان|1|b:carved_pumpkin
الآيرون غولم بغرق تحت المي|0|m:iron_golem
السنو غولم بذوب بالصحرا|1|m:snow_golem
الخروف فيك تصبغه قبل ما تقصّه|1|m:sheep
الغاست صحته أكثر من الزومبي|0|m:ghast
السلايم بنقسم لأصغر لما يموت|1|m:slime
القطة بتخوّف الفانتوم|1|m:cat
الدب القطبي بتقدر تركبه|0|m:polar_bear
الماعز بخلّي قرنه يوقع لو نطح حجر|1|m:goat
الأكسولوتل بتأذى لو طلع من المي كثير|1|m:axolotl
الجمل بركب عليه لاعبين|1|m:camel
الشمس بتحرق الهاسك|0|m:husk
السكيلتون بضرب من بعيد|1|m:skeleton
الويذر بتطلع منه نذر ستار|1|m:wither
التنين بوقّع إليترا|0|i:elytra
البيكون بدو سما مفتوحة فوقه|1|b:beacon
الأوبسيديان بنكسر بمعول حديد|0|b:obsidian
الرمل بوقع لو كسرت اللي تحته|1|b:sand
الحصمة ممكن تعطيك صوان|1|b:gravel
الزجاج برجعلك لو كسرته بإيدك|0|b:glass
السرير بنفجر بالنذر|1|b:white_bed
الكوبلستون بنشوى وبصير حجر|1|b:cobblestone
الفحم بنقدر نعمل منه مشاعل|1|i:torch
القوس بحتاج 3 خيطان|1|i:bow
الستيك بعبّي أقل من التفاحة|0|i:cooked_beef
الدلفين بخليك تسبح أسرع|1|m:dolphin
الساحرة بتشرب جرعات وهي بتحارب|1|m:witch
الفيكس بقدر يمر من الحيط|1|m:vex
الذئب بصير إلك بلحمة مشوية|0|m:wolf
القطط بتصير إلك بسمك نيّ|1|m:cat
الواردن بتأثر لو رميت كرة ثلج بعيد|1|m:warden
الصوف بخبّي صوت خطواتك عن السكالك|1|b:white_wool
السكالك سنسر بشتغل بالصوت|1|b:sculk_sensor
الكومبوستر بعطيك بون ميل|1|b:composter
الهوبر بنقل الأغراض لفوق|0|i:hopper
السلايم بلوك بنطّطك|1|b:slime_block
النذرايت بحترق باللافا|0|i:netherite_ingot
الدايموند بحترق باللافا|1|i:diamond
الكيكة بتوكلها 7 مرات|1|i:cake
الكامب فاير بشوي بدون فحم|1|i:campfire
الإندر بيرل بتأذيك شوي لما توصل|1|i:ender_pearl
البوصلة بتأشر على بيتك دايماً|0|i:compass
الساعة بتشتغل بالنذر عادي|0|i:clock_00
التارغت بلوك بعطي ريدستون لما تضربه سهم|1|b:target
الكروس بو بصير يرمي صاروخ ألعاب نارية|1|i:crossbow_standby
الشيلد بحميك من ضربة الواردن الصوتية|0|i:shield
الهابي غاست بطير وفوقه 4|1|m:happy_ghast
البريز بتقدر تضربه بالسهم عادي|0|m:breeze
الكريكينج بتحرك وإنت عم تطلع فيه|0|m:creaking
السنيفر بلاقي بذور قديمة|1|m:sniffer
الأرماديلو بتلفلف لما يخاف|1|m:armadillo
القروي الأخضر (النيتويت) بشتغل|0|m:villager
`).map(([text, right, art]) => ({ text, answer: right === '1', art: [art] }));

// "اختار كل الصح": السؤال | الصورة | الصح | الغلط
export const GROUPS = table(`
مين فيهم بعيش بالنذر؟|m:portal|m:ghast,m:strider,m:hoglin,m:blaze|m:shulker,m:vex
مين فيهم بعيش تحت المي؟|i:water_bucket|m:squid,m:guardian,m:axolotl,m:cod|m:goat,m:strider
مين فيهم الشمس بتحرقه؟|b:glowstone|m:zombie,m:skeleton,m:stray|m:husk,m:creeper,m:spider
مين فيهم بخاف من القطط؟|m:cat|m:creeper,m:phantom|m:zombie,m:skeleton,m:spider,m:slime
مين فيهم بطير؟|i:elytra|m:bat,m:ghast,m:vex,m:phantom|m:chicken,m:shulker
مين فيهم من عيلة الزومبي؟|i:rotten_flesh|m:husk,m:drowned,m:zpiglin|m:stray,m:bogged,m:creeper
مين فيهم من عيلة السكيلتون؟|i:bone|m:stray,m:bogged,m:wither_skeleton|m:husk,m:drowned,m:zombie
مين فيهم فيك تركبه؟|i:saddle|m:pig,m:camel,m:strider,m:horse|m:cow,m:polar_bear
مين فيهم بتعمله إنت بالبلوكات؟|b:carved_pumpkin|m:iron_golem,m:snow_golem,m:wither|m:warden,m:ravager,m:evoker
مين فيهم بهاجم القرى مع العصابة؟|i:goat_horn|m:pillager,m:ravager,m:evoker,m:witch|m:zombie,m:creeper
مين فيهم بخدم وقود بالفرن؟|b:furnace|i:coal,i:lava_bucket,i:blaze_rod,i:stick|i:redstone,i:iron_ingot
مين فيهم بوقع لو كسرت اللي تحته؟|b:gravel|b:sand,b:gravel,b:anvil|b:dirt,b:stone,b:oak_planks
مين فيهم بضوّي؟|i:torch|b:glowstone,b:sea_lantern,b:jack_o_lantern,i:lantern|b:gold_block,b:diamond_block
مين فيهم بتاكله؟|i:apple|i:bread,i:carrot,i:cookie,i:melon_slice|i:wheat,i:sugar
مين فيهم شغلة قروي؟|m:villager|b:lectern,b:loom,b:barrel,b:smoker|b:chest,b:crafting_table
شو بنحتاج عشان نعمل كيكة؟|i:cake|i:milk_bucket,i:sugar,i:egg,i:wheat|i:bread,i:honey_bottle
شو بنحتاج عشان نعمل بروينغ ستاند؟|i:brewing_stand|i:blaze_rod,b:cobblestone|i:blaze_powder,b:obsidian,i:iron_ingot,b:glass
شو بنحتاج عشان نعمل إند كريستال؟|i:end_crystal|b:glass,i:ender_eye,i:ghast_tear|i:ender_pearl,b:obsidian,i:nether_star
شو بنحتاج عشان نعمل فاير تشارج؟|i:fire_charge|i:gunpowder,i:blaze_powder,i:coal|i:blaze_rod,b:tnt,i:redstone
شو بنحتاج عشان نعمل شولكر بوكس؟|b:shulker_box|i:shulker_shell,b:chest|b:ender_chest,i:ender_pearl,b:purpur_block,i:leather
`).map(([q, art, right, wrong]) => ({ q, art: [art], right: right.split(','), wrong: wrong.split(',') }));

// كلمات لمنجم الكلمات: بدون مسافات، وقصيرة
export const WORDS = 'كريبر:m:creeper,خنزير:m:pig,زمرد:i:emerald,قوس:i:bow,واردن:m:warden,بيجلن:m:piglin,غاست:m:ghast,سلايم:m:slime,بليز:m:blaze,ذئب:m:wolf,باندا:m:panda,ماعز:m:goat,ثعلب:m:fox,ضفدع:m:frog,نحلة:m:bee,بقرة:m:cow,خروف:m:sheep,حصان:m:horse,أرنب:m:rabbit,خفاش:m:bat,شولكر:m:shulker,ساحرة:m:witch,هاسك:m:husk,ويذر:m:wither,بريز:m:breeze,ألاي:m:allay,جمل:m:camel,سندان:b:anvil,فرن:b:furnace,بيكون:b:beacon,برميل:b:barrel,توتم:i:totem_of_undying,إليترا:i:elytra,سهم:i:arrow,خبز:i:bread,كيكة:i:cake,بوصلة:i:compass,ساعة:i:clock_00,فأس:i:iron_axe,ريشة:i:feather,بارود:i:gunpowder,سنارة:i:fishing_rod,كتاب:i:book,قمح:i:wheat,جزرة:i:carrot,تفاحة:i:apple,هوبر:i:hopper,بيستون:b:piston,فحم:i:coal,عظم:i:bone,جلد:i:leather,سكر:i:sugar,بيضة:i:egg,خيط:i:string,صوان:i:flint,شمعة:i:candle'.split(',').map((pair) => { const at = pair.indexOf(':'); return [pair.slice(0, at), pair.slice(at + 1)]; });

// فرز سريع: [السؤال، اسم اليمين، أغراضه، اسم الشمال، أغراضه]
export const SORTS = table(`
بتاكله ولا لا؟|بوكله|i:bread,i:carrot,i:apple,i:cookie,i:cooked_beef,i:melon_slice,i:pumpkin_pie,i:golden_carrot,i:baked_potato,i:sweet_berries|ما بتاكل|i:wheat,i:sugar,i:brick,i:coal,i:leather,i:feather,i:nether_wart,i:slime_ball,i:gunpowder,i:egg
طيّب ولا شرير؟|طيّب|m:cow,m:sheep,m:villager,m:allay,m:cat,m:turtle,m:chicken,m:sniffer,m:parrot,m:horse|شرير|m:creeper,m:zombie,m:blaze,m:vex,m:ravager,m:evoker,m:ghast,m:stray,m:phantom,m:hoglin
من النذر ولا من الأوفروورلد؟|النذر|b:netherrack,b:glowstone,b:soul_sand,b:basalt,i:quartz,i:blaze_rod,i:nether_wart,b:nether_bricks,b:ancient_debris,i:ghast_tear|الأوفروورلد|b:grass_block,b:oak_log,i:diamond,b:sand,b:andesite,i:lapis_lazuli,i:wheat,b:clay,i:emerald,b:hay_block
بحترق بالفرن كوقود؟|وقود|i:coal,i:stick,b:oak_planks,i:lava_bucket,i:blaze_rod,b:coal_block,b:dried_kelp_block,i:oak_boat,b:bookshelf,i:bamboo|مش وقود|i:redstone,i:iron_ingot,b:stone,i:gunpowder,i:blaze_powder,b:sand,i:flint,i:diamond,i:magma_cream,b:netherrack
بلوك ولا موب؟|بلوك|b:furnace,b:piston,b:beacon,b:tnt,b:loom,b:target,b:lodestone,b:observer,b:hay_block,b:slime_block|موب|m:slime,m:shulker,m:creeper,m:bee,m:squid,m:goat,m:magma_cube,m:bat,m:endermite,m:strider
ريدستون ولا أكل؟|ريدستون|b:piston,i:repeater,i:comparator,b:observer,i:redstone_torch,i:hopper,b:dispenser,b:target,b:daylight_detector,b:redstone_block|أكل|i:cake,i:bread,i:apple,i:carrot,i:cookie,i:potato,i:mushroom_stew,i:honey_bottle,i:chorus_fruit,i:cooked_salmon
بسبح ولا بمشي؟|بسبح|m:cod,m:salmon,m:squid,m:dolphin,m:guardian,m:axolotl,m:pufferfish,m:glow_squid,m:tropical_fish,m:elder_guardian|بمشي|m:cow,m:creeper,m:panda,m:piglin,m:camel,m:warden,m:ravager,m:husk,m:llama,m:wolf
سلاح ولا أداة شغل؟|سلاح|i:diamond_sword,i:bow,i:trident,i:crossbow_standby,i:mace,i:iron_sword,i:arrow,i:golden_sword,i:netherite_sword,i:stone_sword|شغل|i:shears,i:fishing_rod,i:brush,i:bucket,i:iron_pickaxe,i:diamond_shovel,i:spyglass,i:flint_and_steel,i:lead,i:compass
`).map(([q, a, left, b, right]) => ({ q, bins: [a, b], items: [left.split(','), right.split(',')] }));
