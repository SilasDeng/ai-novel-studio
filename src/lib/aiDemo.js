import { normalizeBible, truncate } from './project';

/**
 * 前端演示用的本地 AI 适配层。
 * 这里的文字全部由浏览器本地生成，用于在没有后端时检查交互与信息架构；
 * 它不是对真实模型的调用。接入后端后将由 src/lib/aiClient.js 切换到 API。
 */

const PROFILES = [
  {
    key: 'scifi',
    label: '科幻',
    style: '克制、冷峻，带有潮湿寓言感的科幻悬疑',
    words: ['科幻', '宇宙', '星', '飞船', '未来', '机器人', '人工智能', 'AI', '赛博', '基因', '克隆', '时空', '轨道'],
    titles: ['潮汐失语者', '第七码头的回声', '星尘维修站'],
    themes: ['记忆的归属与代价', '被保存者与被遗忘者之间的距离'],
    styleHints: ['安静', '潮湿', '寓言'],
    coreConflict: '保存所爱之人的名字，可能意味着抹去另一个人的存在。',
    objects: ['无声唱片', '旧信标', '灰色档案'],
    questions: [
      '在这个世界里，保存一段记忆需要付出什么？',
      '如果只有一个人能记得真相，你希望那个人是谁？',
      '这个故事的“规则”里，最不能触碰的一条是什么？',
      '当技术和人的愿望冲突时，你更想相信哪一边？',
    ],
    worldRules: [
      '记忆可以被转录进介质，但每一次保存都需要有人付出同等代价。',
      '名字是记忆的锚点：失去名字的人仍能生活，却无法确认自己是谁。',
      '只有登记在系统里的身份才被承认，未登记的名字会逐渐从记录中消失。',
    ],
    roles: [
      {
        name: '林见夏',
        role: '主角',
        identity: '旧邮局的记忆修复师',
        personality: '安静、执拗，对旧物有近乎偏执的耐心',
        desire: '找回被人从记录中删除的名字',
        secret: '她自己的记忆里也缺着一小块',
        arc: '从修复旧物的人，变成敢于改写规则的人',
      },
      {
        name: '沈砚',
        role: '关键同伴',
        identity: '灯塔与信标的维护员',
        personality: '寡言、敏锐，习惯用规则解释一切',
        desire: '阻止下一次系统重置',
        secret: '他曾亲手执行过一次删除',
        arc: '从规则的守夜人，变成规则的破坏者',
      },
      {
        name: '周既白',
        role: '对立者',
        identity: '记忆管理局的审查官',
        personality: '礼貌、冷静，相信秩序高于个人',
        desire: '维持记忆系统的稳定',
        secret: '他的家族也曾有人被抹去名字',
        arc: '在职责与旧日愧疚之间松动',
      },
    ],
    plan: [
      { title: '回声抵达之前', summary: '主角第一次触碰被删除的旧记录，发现自己的记忆也对不上。' },
      { title: '被删除的坐标', summary: '一个不该存在的地点出现在地图上，同伴的过去开始浮出水面。' },
      { title: '第七码头的名单', summary: '一份名单把主角所爱之人与整座城市的秘密绑在一起。' },
      { title: '回到失语的海', summary: '在规则彻底闭合前，主角必须决定由谁来记住谁。' },
    ],
  },
  {
    key: 'mystery',
    label: '悬疑',
    style: '冷静、细密，靠细节和不安感推进的悬疑',
    words: [
      '悬疑',
      '失踪',
      '消失',
      '名字',
      '忘记',
      '遗忘',
      '信件',
      '凶手',
      '案',
      '侦探',
      '谋杀',
      '秘密',
      '真相',
      '证据',
      '诡异',
      '调查',
      '推理',
    ],
    titles: ['雾中的第九封信', '沉默的目击者', '钟慢七分钟'],
    themes: ['真相与沉默之间的代价', '每个人都守住了一小部分事实'],
    coreConflict: '揭开真相会让最无辜的人失去最后的庇护。',
    objects: ['未寄出的信', '停摆的钟', '旧钥匙'],
    questions: [
      '你希望读者最先怀疑谁，又最不想怀疑谁？',
      '这桩事件里，最无辜的人正在隐瞒什么？',
      '如果真相会伤害一个好人，主角还要继续查下去吗？',
      '你更想保留哪种悬念：凶手是谁，还是他为什么这样做？',
    ],
    worldRules: [
      '镇上的钟每天都会慢七分钟，没有人说得清是从哪一天开始的。',
      '每年同一天，邮局都会收到一封没有寄件人的信，收信人却总是真实存在的人。',
      '镇上的人习惯不过问别人的姓氏，仿佛遗忘是一种礼貌。',
    ],
    roles: [
      {
        name: '许知微',
        role: '主角',
        identity: '旧镇档案室的临时管理员',
        personality: '细心、克制，对矛盾之处过目不忘',
        desire: '查清一桩被所有人默认从未发生的失踪案',
        secret: '她在案发当晚见过一个不该出现的人',
        arc: '从旁观记录，到承认自己也是事件的一部分',
      },
      {
        name: '陆停舟',
        role: '关键同伴',
        identity: '被停职的县报记者',
        personality: '直接、敏锐，习惯用提问代替回答',
        desire: '拿回一篇被撤下的报道',
        secret: '他手上握着唯一的录音，却一直不敢公开',
        arc: '从利用线索的人，变成愿意为线索作证的人',
      },
      {
        name: '陈见山',
        role: '对立者',
        identity: '镇政府的老文书',
        personality: '和气、周到，说话总留三分余地',
        desire: '让小镇继续保持表面的平静',
        secret: '那份失踪记录是他亲手改的',
        arc: '从维护沉默，到被迫面对沉默留下的后果',
      },
    ],
    plan: [
      { title: '迟到七分钟的钟', summary: '主角发现所有证据都指向一个被镇子默契抹去的时刻。' },
      { title: '没有寄件人的信', summary: '第九封信出现，信里提到了主角自己不愿回想的夜晚。' },
      { title: '第四次口供', summary: '证人们的说法开始互相矛盾，同伴手中的录音成为关键。' },
      { title: '天亮之前', summary: '真相近在眼前，但公开它意味着让一个无辜者重新被伤害。' },
    ],
  },
  {
    key: 'fantasy',
    label: '奇幻',
    style: '富于画面感、保留民间传说气息的奇幻',
    words: ['魔法', '龙', '神', '妖', '仙', '秘境', '法术', '修道', '异世界', '诅咒', '精灵', '王座', '巫', '奇迹'],
    titles: ['拾光者的王冠', '月光背面', '钟楼沉睡之后'],
    themes: ['力量与失去之间的交换', '一个人愿意为记住什么而付出多少'],
    coreConflict: '想要改变命运，必须先交出自己最不愿失去的东西。',
    objects: ['装着月光的玻璃瓶', '缺了一页的星图', '不会响的铜铃'],
    questions: [
      '在这个世界里，力量需要用什么来交换？',
      '你希望主角最先学会的，是使用魔法还是理解代价？',
      '故事里的“禁忌”是谁定下的，又是为了守住什么？',
      '如果结局要留下一件未完成的事，你希望是什么？',
    ],
    worldRules: [
      '所有魔法都必须以真实的记忆作为代价，越强大的奇迹忘掉的东西越重要。',
      '每当钟楼在无风的夜晚自行响起，就意味着有人许下了一个无法撤回的愿望。',
      '名字一旦被写进星图，就会拥有属于自己的命运，但也失去被更改的可能。',
    ],
    roles: [
      {
        name: '阿弥',
        role: '主角',
        identity: '钟楼里负责抄写星图的学徒',
        personality: '好奇、倔强，不擅说谎',
        desire: '找到被星图删去的那一页命运',
        secret: '她许下的愿望已经让钟楼响过一次',
        arc: '从想改变自己的命运，到学会替别人承担代价',
      },
      {
        name: '朔间',
        role: '关键同伴',
        identity: '北方森林的守誓人',
        personality: '温和、犹豫，把承诺看得比生命更重',
        desire: '完成一个已经过期太久的约定',
        secret: '他知道阿弥的家乡为何从星图上消失',
        arc: '从守住旧的誓言，到敢于承认誓言也会犯错',
      },
      {
        name: '白栖',
        role: '对立者',
        identity: '司星阁的首席祭司',
        personality: '庄严、悲悯，对秩序有近乎冷酷的忠诚',
        desire: '阻止下一次星图重写',
        secret: '她是最早一批交出记忆的许愿者',
        arc: '从维护平衡的人，变成愿意打破平衡的人',
      },
    ],
    plan: [
      { title: '无风之夜', summary: '钟楼在无风的夜里第一次响起，主角发现星图缺了一页。' },
      { title: '一瓶月光', summary: '为了读懂星图，主角必须用一段记忆交换一瓶被封存的月光。' },
      { title: '守誓人的旧约', summary: '同伴的过去与星图失页相连，他的承诺成了新的阻碍。' },
      { title: '钟楼再次响起', summary: '当所有人都要忘记一件事时，主角必须选择记住哪一件。' },
    ],
  },
  {
    key: 'historical',
    label: '古风',
    style: '含蓄、舒展，有旧时说书气的古风叙事',
    words: ['皇帝', '宫', '侯', '将军', '王妃', '王朝', '江湖', '长安', '古代', '剑', '侠', '朝堂', '书生', '君'],
    titles: ['长安无雪', '故人照影来', '山河旧梦'],
    themes: ['承诺如何穿过一个坏掉的时代', '旧人重逢时，彼此已经站在不同的立场'],
    coreConflict: '想护住一个人，就必须背弃自己曾经立下的誓言。',
    objects: ['半枚旧玉佩', '没有落款的信', '一柄未开锋的剑'],
    questions: [
      '主角最想守住的，是一个人，还是一件事？',
      '这场旧事里，谁的话看似可信却最不可信？',
      '你希望故事里的“朝廷”和“江湖”保持距离，还是正面相撞？',
      '如果结局只能成全一个人的愿望，你希望那个人是谁？',
    ],
    worldRules: [
      '朝堂与江湖共有一套不成文的规矩：不问来处，但必须还清旧账。',
      '每年初雪之前，所有未结的案子都会被封存，等待下一个雪季重开。',
      '一封没有落款的信，在旧例里比盖了印的文书更算数。',
    ],
    roles: [
      {
        name: '顾青禾',
        role: '主角',
        identity: '城南药铺的学徒',
        personality: '沉静、记性极好，不轻易许诺',
        desire: '查明师父十年前那封无字信的下落',
        secret: '信上的字其实是她亲手抄没的',
        arc: '从避事的学徒，到愿意为一桩旧案站到人前',
      },
      {
        name: '裴渡',
        role: '关键同伴',
        identity: '大理寺里不得志的小吏',
        personality: '散漫、嘴硬，心却比谁都软',
        desire: '还一桩旧案一个迟到的结语',
        secret: '他早已被勒令不得再碰这桩案子',
        arc: '从打算独善其身，到重新披上旧时的脾气',
      },
      {
        name: '崔明烛',
        role: '对立者',
        identity: '执掌旧案卷宗的少卿',
        personality: '清冷、守礼，从不在人前失态',
        desire: '让朝堂安稳度过这个冬天',
        secret: '他亲手封存了那封信的真正底稿',
        arc: '在公义与大局之间，第一次生出迟疑',
      },
    ],
    plan: [
      { title: '药铺里的半枚玉', summary: '主角在旧药柜夹层里发现与自己身世有关的上半枚玉佩。' },
      { title: '一封没有落款的信', summary: '无字信寄到药铺，把主角和一位小吏重新拉到同一桩旧案前。' },
      { title: '初雪封卷', summary: '封存旧案的日子将近，所有人都在劝主角收手。' },
      { title: '故人照影来', summary: '故人重逢，旧誓言与眼前人之间只能选一个。' },
    ],
  },
  {
    key: 'urban',
    label: '都市',
    style: '轻捷、克制，带一点夜色的都市叙事',
    words: ['都市', '公司', '职场', '咖啡', '城市', '出租屋', '写字楼', '地铁', '加班', '工牌', '夜班', '北漂', '沪漂'],
    titles: ['夜班便利店', '城市失眠指南', '玻璃幕墙下'],
    themes: ['在巨大的城市里保住一点自己的节奏', '一个人如何重新认出自己的欲望'],
    coreConflict: '想要停下来，就必须承认自己一直在假装没事。',
    objects: ['一张过期的门禁卡', '凌晨两点的便利店小票', '没有寄出的辞职信'],
    questions: [
      '主角现在最想逃离的，是这份工作，还是某种生活？',
      '城市里哪一个具体场景，最能代表主角的孤独？',
      '你想让这段故事落在“离开”上，还是“留下来但换一种活法”上？',
      '主角和谁说话时，会暂时不像平时那个自己？',
    ],
    worldRules: [
      '末班地铁总比时刻表晚七分钟，常坐的人从不抱怨。',
      '写字楼的灯要到凌晨两点后才算真正熄完，保安对此从不多问。',
      '这座城市的人用“最近怎么样”代替真正想说的话。',
    ],
    roles: [
      {
        name: '许南',
        role: '主角',
        identity: '在内容公司做夜班编辑的年轻人',
        personality: '嘴上随和、心里较真，习惯先照顾别人的情绪',
        desire: '从一份耗尽自己的生活里抽身',
        secret: '她一直没有告诉任何人，自己已经离职了',
        arc: '从维持体面，到承认自己也需要被接住',
      },
      {
        name: '江屿',
        role: '关键同伴',
        identity: '凌晨档电台的主持人',
        personality: '松弛、敏锐，擅长把真心话包装成玩笑',
        desire: '做一档有人愿意听完的深夜节目',
        secret: '他每天播出的，都是主角三年前写下的旧稿',
        arc: '从隔着电波陪伴，到走到现实里来',
      },
      {
        name: '罗玫',
        role: '对立者',
        identity: '公司的内容总监',
        personality: '利落、务实，永远在赶下一个截止时间',
        desire: '守住团队和项目最后的体面',
        secret: '她早就知道主角要走，只是一直没有拆穿',
        arc: '从只看结果的人，到愿意为一个人破一次例',
      },
    ],
    plan: [
      { title: '凌晨两点的便利店', summary: '主角在加班后的便利店遇到熟悉的陌生人，发现对方过着另一种生活。' },
      { title: '迟到的末班车', summary: '一档深夜电台节目里出现了一封写给主角的信。' },
      { title: '没有寄出的辞职信', summary: '主角的决定被工作里的一次意外打乱，不得不重新面对自己。' },
      { title: '城市失眠指南', summary: '当所有人都劝主角留下时，主角第一次说清了自己想要什么。' },
    ],
  },
  {
    key: 'campus',
    label: '校园',
    style: '明亮、细腻，带一点夏日汽水味的青春叙事',
    words: ['校园', '高中', '大学', '同学', '青春', '少年', '教室', '操场', '毕业', '暗恋', '社团', '同桌'],
    titles: ['晚自习以后', '夏日未完成', '操场尽头的风'],
    themes: ['被看见与被理解之间的短跑', '一个人第一次为自己的选择负责'],
    coreConflict: '想成为更坦率的人，就必须先承认自己一直在害怕。',
    objects: ['文学社的旧社刊', '借了没还的钢笔', '一张被撕掉一角的合照'],
    questions: [
      '主角最害怕被谁知道真实的自己？',
      '哪一件小事，会在这段故事里反复被想起？',
      '你希望这段故事是温柔的，还是有一点刺痛？',
      '如果有一个人先伸出手，那个人会是谁？',
    ],
    worldRules: [
      '教学楼三层的灯每天晚上十点半熄，如果有人留下，就会多亮十分钟。',
      '文学社的旧社刊从不署笔名，但每个人都能认出那些字迹。',
      '每年毕业季，操场边都会多出一张没有人认领的合照。',
    ],
    roles: [
      {
        name: '夏栀',
        role: '主角',
        identity: '高二转学生、文学社的新成员',
        personality: '安静、敏感，会把想说的话先写在草稿纸上',
        desire: '在陌生的学校里真正被看见一次',
        secret: '她来这里是为了找一本旧社刊',
        arc: '从躲在文字后面，到当着所有人的面说出自己的想法',
      },
      {
        name: '陈屿',
        role: '关键同伴',
        identity: '文学社社长',
        personality: '温和、周到，习惯替所有人收拾局面',
        desire: '保住这一届即将解散的文学社',
        secret: '他早就知道那本旧社刊是谁藏起来的',
        arc: '从维持和平的人，到愿意为一个人打破沉默',
      },
      {
        name: '温如',
        role: '对立者',
        identity: '班里的学习委员',
        personality: '认真、直率，不擅长转弯',
        desire: '让所有人顺利度过这一年的考试',
        secret: '她比谁都在意那个总在晚自习后留下的空位',
        arc: '从只按规则做事，到学会为朋友多等十分钟',
      },
    ],
    plan: [
      { title: '转学第一天', summary: '主角在文学社招新的旧社刊里看见了自己从未见过的字迹。' },
      { title: '十点半的灯', summary: '教学楼的灯多亮了十分钟，主角和社长第一次说了真心话。' },
      { title: '被撕掉一角的合照', summary: '旧合照出现，社团要被合并的消息也同时传来。' },
      { title: '夏日未完成', summary: '在毕业季到来前，主角必须决定是否把藏了很久的话说出口。' },
    ],
  },
  {
    key: 'romance',
    label: '言情',
    style: '柔软、细致，不说满的现代情感叙事',
    words: ['爱', '暗恋', '婚', '恋爱', '前任', '重逢', '告别', '喜欢', '心跳', '告白', '分手', '相亲'],
    titles: ['潮汐与你', '迟到的回信', '风经过花店'],
    themes: ['表达与错过之间的距离', '重新爱人的勇气'],
    coreConflict: '想留住一个人，就必须先承认自己曾经伤害过对方。',
    objects: ['一封迟到的回信', '没有送出的花', '旧手机里的语音'],
    questions: [
      '这两个人之间，最不能说出口的那句话是什么？',
      '他们上一次分开时，谁先转了身？',
      '你希望这个故事里的误会多一点，还是沉默多一点？',
      '如果结局不是圆满的，你希望他们各自得到什么？',
    ],
    worldRules: [
      '故事里的两个人约好在同一个街角见面，却总有人早到、有人迟到。',
      '每封信都要隔一天才能寄出，因此所有回应都比心意慢一拍。',
      '花店里有一种只开一夜的白花，店主从不问买花的人要送给谁。',
    ],
    roles: [
      {
        name: '苏未',
        role: '主角',
        identity: '街角花店的店主',
        personality: '温和、慢热，对别人的情绪比对自己的更清楚',
        desire: '把没能说出口的那声“再见”说完',
        secret: '三年前她没有赴约，是因为收到了一封假信',
        arc: '从替别人包好花，到终于替自己选一次',
      },
      {
        name: '谢临',
        role: '关键同伴',
        identity: '隔壁旧书店的店主',
        personality: '安静、守时，习惯把喜欢藏在细节里',
        desire: '弄清三年前那场错过到底发生了什么',
        secret: '那封假信是他替别人转交的',
        arc: '从等一个解释，到先迈出坦白的那一步',
      },
      {
        name: '林棠',
        role: '对立者',
        identity: '苏未最好的朋友',
        personality: '爽利、护短，坚信长痛不如短痛',
        desire: '阻止苏未再次被同一段关系拖住',
        secret: '她比任何人都清楚那封假信从何而来',
        arc: '从替朋友做决定，到把选择还给朋友',
      },
    ],
    plan: [
      { title: '花店提前打烊', summary: '一个本该寄到的包裹晚了三年，主角在花店门口遇到旧人。' },
      { title: '借来的伞', summary: '两个人在雨里共撑一把伞，却谁也没提那年没赴的约。' },
      { title: '假信的真话', summary: '当年的误会浮出水面，真正需要面对的是谁先说了谎。' },
      { title: '这一次，按时赴约', summary: '主角决定不再用沉默替别人做决定，重新走向那个街角。' },
    ],
  },
  {
    key: 'contemporary',
    label: '现实',
    style: '平静、克制、落在日常细节里的现实叙事',
    words: ['小镇', '县城', '故乡', '父亲', '母亲', '外婆', '成长', '生活', '普通人', '搬家', '返乡', '辞职'],
    titles: ['缓慢生长', '把日子过成信', '窗外的第五季'],
    themes: ['普通人在变化面前如何做出选择', '一个人如何与自己的来处重新相处'],
    coreConflict: '想往前走，就得承认有些东西已经回不去了。',
    objects: ['一辆旧自行车', '没有寄出的家书', '泛黄的相册'],
    questions: [
      '主角最想离开的，是什么？最舍不得的，又是什么？',
      '这个故事里，有哪一个具体的小物件可以一直留在主角身边？',
      '你希望这个故事里的“改变”是突然发生的，还是慢慢发生的？',
      '如果结尾不给出答案，你希望停在什么画面上？',
    ],
    worldRules: [
      '小城的生活有自己的时间表：早市收摊、末班公交、晚饭后的散步。',
      '镇上的人不轻易说“想念”，只会问“最近忙不忙”。',
      '老邮局的信箱还在，只是寄出的信常常要很久才会有人拆开。',
    ],
    roles: [
      {
        name: '陈默',
        role: '主角',
        identity: '回到故乡的小城邮差',
        personality: '踏实、慢热，遇到难事习惯先沉默',
        desire: '弄清楚父亲为什么把最后一封信留给自己',
        secret: '他回来并不是为了照顾家里，而是为了躲开一次失败',
        arc: '从把自己当成过客，到愿意认真参与这里的生活',
      },
      {
        name: '林阿婆',
        role: '关键同伴',
        identity: '旧书店的店主',
        personality: '嘴硬心软，记性比整条街都好',
        desire: '把旧书店交到一个愿意好好对待它的人手里',
        secret: '她一直替陈默的父亲保管着另一封信',
        arc: '从守着旧物，到学会让旧物回到它该去的人身边',
      },
      {
        name: '赵启',
        role: '对立者',
        identity: '准备改造老街的项目负责人',
        personality: '干练、讲效率，不太会应付怀念',
        desire: '让老街在一年内重新热闹起来',
        secret: '他小时候也住在这条街上',
        arc: '从只看结果，到愿意听完居民的想法',
      },
    ],
    plan: [
      { title: '最后一班公交', summary: '主角回到故乡，在末班公交上发现父亲留下的信。' },
      { title: '没有寄出的家书', summary: '信被拆开，里面提到一个主角从未听说过的约定。' },
      { title: '旧书店的下午', summary: '老街要改造的消息传来，主角不得不面对去留问题。' },
      { title: '窗外的第五季', summary: '主角做出决定，并第一次主动给未来写了一封信。' },
    ],
  },
];

const SHAKE = (text) => {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
};

const FALLBACK_PROFILE = PROFILES[PROFILES.length - 1];

export function detectProfile(text = '') {
  const haystack = String(text).toLowerCase();
  let best = FALLBACK_PROFILE;
  let bestScore = 0;
  for (const profile of PROFILES) {
    let score = 0;
    for (const word of profile.words) {
      if (haystack.includes(word.toLowerCase())) {
        score += word.length >= 2 ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = profile;
    }
  }
  return best;
}

function detectGenreLabel(text = '') {
  const scores = PROFILES.map((profile) => {
    const haystack = String(text).toLowerCase();
    const score = profile.words.reduce(
      (sum, word) => sum + (haystack.includes(word.toLowerCase()) ? 1 : 0),
      0,
    );
    return { label: profile.label, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
  if (!scores.length) return FALLBACK_PROFILE.label;
  const [first, second] = scores;
  if (second && second.score >= Math.max(2, first.score - 1)) {
    return `${first.label} / ${second.label}`;
  }
  return first.label;
}

export function detectSetting(text = '') {
  const sample = String(text);
  const rules = [
    [/岛|海|潮|灯塔|港口/, '被潮声包围的岛屿'],
    [/星|宇宙|飞船|空间站|轨道|星系/, '漂浮在星系边缘的空间站'],
    [/宫|皇|王朝|长安|古代|朝堂/, '被旧礼法围住的王城'],
    [/校园|学校|教室|操场|大学|高中|社团/, '南方小城的校园'],
    [/镇|村|山谷|山上/, '山脚下的小镇'],
    [/公司|写字楼|地铁|都市|城市|工位/, '昼夜不停的都市'],
    [/便利店|出租屋|夜班|末班车|老街/, '城市边缘的旧街区'],
    [/花店|书店|咖啡馆|小店/, '街角的小店'],
  ];
  for (const [pattern, label] of rules) {
    if (pattern.test(sample)) return label;
  }
  return '一座被日常遮蔽的小城';
}

function ensureSentence(text) {
  const value = String(text || '').trim().replace(/[。！？!?]+$/g, '');
  if (!value) return '一个还没有被说出口的念头';
  return `${value}。`;
}

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', abort);
      resolve();
    }, ms);
    function abort() {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    }
    signal?.addEventListener('abort', abort, { once: true });
  });
}

function currentBible(project) {
  if (project?.bible?.status === 'confirmed') return project.bible;
  return project?.proposedBible || project?.bible || {};
}

function castFor(project, profile) {
  const bible = currentBible(project);
  const characters = Array.isArray(bible.characters) ? bible.characters.filter((c) => c.name) : [];
  if (characters.length) return characters;
  return profile.roles;
}

export function createProposal(idea, messages = [], { variant = 0 } = {}) {
  const profile = detectProfile(`${idea} ${messages.map((m) => m.content).join(' ')}`);
  const allText = `${idea} ${messages.map((m) => m.content).join(' ')}`;
  const setting = detectSetting(allText);
  const seedHash = SHAKE(`${idea}-${variant}`);
  const theme = profile.themes[(seedHash + variant) % profile.themes.length];
  const object = profile.objects[(seedHash + variant) % profile.objects.length];
  const title = profile.titles[(seedHash + variant) % profile.titles.length];
  const genre = detectGenreLabel(allText);
  const [protagonist, companion, opposing] = profile.roles;
  const ideaSentence = ensureSentence(idea);
  const userAnswers = messages
    .filter((message) => message.role === 'user')
    .map((message) => message.content.trim())
    .filter(Boolean);

  const logline = `${ideaSentence}当${object}把${protagonist.name}与${companion.name}引到同一条路上，${protagonist.name}不得不在“${theme}”这道题前，作出会改变所有人的选择。`;
  const synopsis = `${protagonist.name}生活在${setting}，日常的身份是“${protagonist.identity}”。${protagonist.desire}，但${protagonist.secret}。故事的起点是：${ideaSentence}${object}的出现让原本互不相干的人开始靠近，也让${profile.coreConflict}${protagonist.name}与${companion.name}一边试探彼此，一边沿着线索走向${opposing.name}守住的秘密。`;
  const worldRules = [
    ...profile.worldRules,
    `与“${theme}”有关的每一次选择，都会在故事里留下可以看见的痕迹。`,
  ];

  const outlineChapters = profile.plan.map((planChapter, index) => ({
    title: planChapter.title,
    summary: planChapter.summary,
    ...(index === 0 && userAnswers.length > 1
      ? { summary: `${planChapter.summary}（结合了你在探索中说到的想法。）` }
      : {}),
  }));

  const draft = normalizeBible({
    status: 'draft',
    title,
    genre,
    style: profile.style,
    logline,
    synopsis,
    theme,
    coreConflict: profile.coreConflict,
    worldRules,
    characters: profile.roles.map((role) => ({ ...role })),
    relationships: [
      {
        from: protagonist.name,
        to: companion.name,
        relation: '彼此试探的同行者',
        note: '两个人各握着一部分真相，也各自隐瞒了一件与对方有关的事。',
      },
      {
        from: protagonist.name,
        to: opposing.name,
        relation: '立场相对的对手',
        note: `${opposing.name}相信秩序与规则，${protagonist.name}则想为一个人打破它。`,
      },
      {
        from: companion.name,
        to: opposing.name,
        relation: '旧日的牵连',
        note: '他们曾经站在同一边，后来因为一次选择分道扬镳。',
      },
    ],
    outline: {
      main: `${protagonist.name}沿着${object}留下的线索，追查${theme}背后的真相，并被迫在“${profile.coreConflict.replace(/。$/, '')}”这道题前作出选择。`,
      progress: '故事尚在雏形阶段，第一章还没有开始。',
      chapters: outlineChapters,
    },
    requirements: [
      `故事种子：${truncate(idea, 120)}`,
      ...userAnswers.slice(1).map((answer) => truncate(answer, 120)),
    ],
    openQuestions: profile.questions.slice(0, 2),
  });

  return draft;
}

export async function requestExploreReply({ idea, messages = [], signal } = {}) {
  await wait(780, signal);
  return exploreReply({ idea, messages });
}

export function exploreReply({ idea, messages = [] }) {
  const userMessages = messages.filter((message) => message.role === 'user');
  const profile = detectProfile(`${idea} ${userMessages.map((message) => message.content).join(' ')}`);
  const theme = profile.themes[SHAKE(idea) % profile.themes.length];
  const userCount = Math.max(1, userMessages.length);
  const question = profile.questions[(userCount - 1) % profile.questions.length];
  const latest = userMessages[userMessages.length - 1]?.content?.trim() || idea;

  if (userCount === 1) {
    return {
      content: `我先把你递给我们的这个画面放在桌上：${truncate(idea, 72)}。它带着「${profile.label}」的气质，最吸引我的是它留下的一片空白——${theme}。\n\n先只问一个问题：${question}\n\n右侧有一个可以随时推翻的初步方向，它还不是正式设定。`,
      question,
      suggestions: ['我想先突出主角的执念', '我更在意故事里的秘密', '先让 AI 给出一个初稿'],
    };
  }

  return {
    content: `你刚才说“${truncate(latest, 56)}”，这让我更清楚地看到，这个故事真正的重心正在向“${theme}”靠近。\n\n我还想追问一个：${question}`,
    question,
    suggestions: ['让这个选择更难一点', '把结局写得更温柔些', '先让 AI 给出一个初稿'],
  };
}

export function generateChapterText(project, chapter, instruction = '', options = {}) {
  const bible = currentBible(project);
  const profile = detectProfile(
    `${project?.seed?.idea || ''} ${bible.genre || ''} ${bible.synopsis || ''}`,
  );
  const setting = detectSetting(
    `${project?.seed?.idea || ''} ${bible.synopsis || ''} ${bible.worldRules?.join(' ') || ''}`,
  );
  const cast = castFor(project, profile);
  const protagonist = cast[0] || profile.roles[0];
  const companion = cast[1] || profile.roles[1];
  const opposing = cast[2] || profile.roles[2];
  const object = profile.objects[SHAKE(bible.title || project?.title || '') % profile.objects.length];
  const theme = bible.theme || profile.themes[0];
  const chapterNumber = Number.isFinite(chapter?.number) ? chapter.number : (project?.chapters?.length || 0) + 1;
  const plan = bible.outline?.chapters?.[chapterNumber - 1];
  const nextPlan = bible.outline?.chapters?.[chapterNumber];
  const previous = [...(project?.chapters || [])]
    .filter((item) => item.id !== chapter?.id && item.number < chapterNumber)
    .sort((a, b) => b.number - a.number)[0];
  const previousSummary = previous?.summary || '';
  const variant = SHAKE(`${chapter?.id || chapterNumber}-${instruction}`) % 5;
  const continuing = Boolean(chapter?.content?.trim());

  const openings = [
    `天光还没有完全亮透，${setting}浸在一层很淡的灰色里。${protagonist.name}醒来时，最先听见的不是人声，而是远处某种缓慢而固执的响动。`,
    `${object}是在午后被发现的。它安静地躺在最不起眼的位置，像一件早就等在那里的东西。${protagonist.name}弯下腰，指尖碰到它的时候，忽然想起自己已经很久没有想起过${protagonist.desire.replace(/^想/, '')}。`,
    `风先到了。它穿过${setting}，把檐下的阴影吹得轻轻晃动。${protagonist.name}站在门口，看着那条熟悉的路，心里却浮出一个完全陌生的念头。`,
    `这是一天里最安静的时刻。${setting}像一本摊开的旧书，所有声音都落进了纸页的缝隙。${protagonist.name}把手里的${object}翻到背面，才发现那里多了一道以前没有注意过的痕迹。`,
    `没有人留意那个微小的变化，只有${protagonist.name}留意到了。街上的声音照旧，光线照旧，连空气里那股熟悉的气味都照旧，只有${object}的影子偏了一点。`,
  ];

  const openingsForContinuation = [
    `${protagonist.name}没有立刻做出决定。${object}还握在手里，比想象中更沉，像一段被谁塞回来的旧日子。`,
    `话说到这里，两个人都没有再往下接。${setting}的声音从远处一点点漫过来，把这片沉默衬得更深。`,
    `${protagonist.name}把视线从${object}上移开，看向门外。风正顺着台阶往上爬，带着一点不属于这个时节的凉。`,
    `事情并没有在这里停下。${protagonist.name}知道，真正的选择还在后面等着，而且不会比眼前更容易。`,
  ];

  const middlePool = [
    `“你真的确定要继续吗？”${companion.name}问。声音不高，却让周围那些原本模糊的东西忽然清楚了。${protagonist.name}没有立刻回答，只是把手指慢慢收拢，感受着掌心里那一点坚硬的轮廓。`,
    `“如果答案不是你想要的，你还会找下去吗？”${companion.name}又问。${protagonist.name}抬起头，看见对方眼底的迟疑，忽然明白，害怕的人并不只有自己。`,
    `“有些事不是弄清楚就够了。”${opposing.name}的声音从背后传来，平静得近乎温和，“你还要想好，知道之后要拿它怎么办。”${protagonist.name}转过身，第一次认真打量这个一直挡在路上的人。`,
    `${companion.name}沉默了一会儿，伸手把${object}推回${protagonist.name}面前。那动作很轻，却像一个明确的表态：这一次，选择权在${protagonist.name}手里。`,
    `“你相信${theme}吗？”${companion.name}问得很慢，像是在确认一个比表面更重要的问题。${protagonist.name}望向远处，许久才说：“我以前以为，只要把它弄清楚，就能安心。”`,
  ];

  const endings = [
    `${protagonist.name}终于把那个问题问出口的时候，${setting}忽然安静了一瞬。答案还没有出现，但有些东西已经再也回不到原来的位置。`,
    `夜色一点点落下来。${protagonist.name}把${object}放进口袋，忽然意识到，自己接下来要面对的，不只是${opposing.name}，还有那个一直站在自己这一边的人。`,
    `远处传来一声很轻的响动。${protagonist.name}停下脚步，回头看了一眼。就在这一眼之间，事情开始朝着谁也没有预料到的方向滑去。`,
    `“那就从明天开始。”${protagonist.name}说。这句话落下去的时候，像一颗很小的石子，却在看不见的地方激起了一圈又一圈波纹。`,
    `${protagonist.name}没有再问。那些还没有被说破的部分，像一道被夜色遮住的裂缝，正在安静地扩大。`,
  ];

  const paragraphs = [];

  if (continuing) {
    paragraphs.push(openingsForContinuation[variant % openingsForContinuation.length]);
  } else {
    paragraphs.push(openings[variant % openings.length]);
  }

  if (previousSummary) {
    paragraphs.push(
      `上一章留下的画面并没有散：${truncate(previousSummary, 92)}。${protagonist.name}原以为只要不去想，它就会像水痕一样干掉，可它偏偏在此时又浮了上来。`,
    );
  } else if (plan?.summary) {
    paragraphs.push(
      `最初的变化很不起眼。${plan.summary}${protagonist.name}还没意识到，这只是一个更大的缺口被打开的声音。`,
    );
  } else {
    paragraphs.push(
      `${object}就在手边。${protagonist.name}看了它很久，忽然发现，自己已经没有办法像从前那样假装没有看见。`,
    );
  }

  paragraphs.push(middlePool[(variant + chapterNumber) % middlePool.length]);

  if (instruction && instruction.trim()) {
    paragraphs.push(
      `关于“${truncate(instruction.trim(), 26)}”的念头，${protagonist.name}没有说出口。它像一粒掉进衣领的沙，细小，却让人无法忽略。`,
    );
  }

  if (nextPlan?.title) {
    paragraphs.push(
      `风从远处吹来，带着一点新的气味。${protagonist.name}知道，属于“${nextPlan.title}”的那一部分，已经开始了。`,
    );
  } else {
    paragraphs.push(endings[(variant + chapterNumber) % endings.length]);
  }

  return paragraphs.join('\n\n');
}

export async function* streamChapterText({
  project,
  chapter,
  instruction = '',
  mode = 'generate',
  signal,
} = {}) {
  await wait(480, signal);
  const text = generateChapterText(project, chapter, instruction, { mode });
  const chunkSize = 18;
  for (let index = 0; index < text.length; index += chunkSize) {
    await wait(26, signal);
    yield text.slice(index, index + chunkSize);
  }
}

export async function draftStoryBible({ idea, messages = [], variant = 0 } = {}) {
  await wait(700);
  const draft = createProposal(idea, messages, { variant });
  return draft;
}

export async function generateChapterSummary({ chapter, project } = {}) {
  await wait(550);
  return summarizeChapter(chapter, project);
}

export function summarizeChapter(chapter, project) {
  const content = String(chapter?.content || '').replace(/\r/g, '').trim();
  if (!content) return '本章还没有正文，生成后会在这里留下摘要与连续性线索。';
  const paragraphs = content
    .split(/\n+/)
    .map((item) => item.trim())
    .filter(Boolean);
  const sentences = paragraphs
    .join(' ')
    .split(/(?<=[。！？!?])/)
    .map((item) => item.trim())
    .filter(Boolean);
  const summary = sentences.slice(0, 2).join('') || paragraphs[0];
  const bible = currentBible(project);
  const names = (bible.characters || [])
    .map((character) => character.name)
    .filter((name) => name && content.includes(name));
  const namePart = names.length ? ` 出场人物：${names.slice(0, 4).join('、')}。` : '';
  return `${truncate(summary, 150)}${namePart}`;
}

export function extractStoryUpdates({ chapter, project } = {}) {
  const summary = summarizeChapter(chapter, project);
  const bible = currentBible(project);
  const names = (bible.characters || [])
    .map((character) => character.name)
    .filter((name) => name && (chapter?.content || '').includes(name));
  return {
    summary,
    characters: names,
    keyEvent: `第 ${chapter?.number || 1} 章：${truncate(summary, 80)}`,
  };
}

export function rewriteChapterText(project, chapter, instruction = '') {
  const original = chapter?.content || '';
  const text = instruction.trim();
  const profile = detectProfile(
    `${project?.seed?.idea || ''} ${currentBible(project).genre || ''}`,
  );

  if (/压缩|缩短|精简|简洁/.test(text) && original.trim()) {
    const paragraphs = original.split(/\n+/).filter(Boolean);
    const compressed = paragraphs
      .map((paragraph) => {
        const sentences = paragraph.split(/(?<=[。！？!?])/).filter(Boolean);
        return sentences.slice(0, Math.max(1, Math.ceil(sentences.length / 2))).join('');
      })
      .join('\n\n');
    return compressed || original;
  }

  if (/扩写|丰富|展开/.test(text) && original.trim()) {
    const paragraphs = original.split(/\n+/).filter(Boolean);
    const inserts = [
      `${profile.label === '悬疑' ? '屋子里很安静，安静得能听见纸张受潮后细微的舒展声。' : `风从${detectSetting(project?.seed?.idea || '')}的空隙里穿过去，带走了午后最后一点热气。`}`,
      '有些问题一旦问出口，就不再只是问题，而会变成必须由某个人承担的答案。',
      '光线在桌面上移动了一小段距离。没有人说话，时间却像被谁轻轻拉长了。',
    ];
    return paragraphs
      .map((paragraph, index) => {
        if (index === 0) return `${paragraph}\n\n${inserts[0]}`;
        if (index === Math.floor(paragraphs.length / 2)) return `${paragraph}\n\n${inserts[1]}`;
        return paragraph;
      })
      .join('\n\n');
  }

  const fresh = generateChapterText(project, chapter, instruction, { mode: 'rewrite' });
  return fresh;
}

export function rewriteWithStyle(project, chapter, instruction = '') {
  const base = chapter?.content?.trim();
  if (!base) return '';
  if (/克制|冷静|简洁/.test(instruction)) {
    return rewriteChapterText(project, chapter, '压缩篇幅，保持克制');
  }
  return rewriteChapterText(project, chapter, instruction);
}

export async function requestChapterRewrite({ project, chapter, instruction = '' } = {}) {
  await wait(850);
  return rewriteChapterText(project, chapter, instruction);
}

export function suggestedChapterTitle(project, chapter) {
  const bible = currentBible(project);
  const plan = bible.outline?.chapters?.[(chapter?.number || 1) - 1];
  return plan?.title || `第 ${chapter?.number || 1} 章`;
}
