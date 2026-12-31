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
