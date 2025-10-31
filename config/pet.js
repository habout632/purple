// 宠物造型配置文件

// 🔐 导入环境配置（敏感信息）
let ENV_CONFIG = {}
try {
  ENV_CONFIG = require('./env.js')
} catch (e) {
  console.warn('⚠️ [PET_CONFIG] 未找到 env.js 配置文件，请参考 env.example.js')
}

const PET_CONFIG = {
  // AI模型配置
  MODELS: {
    "flux_kontext_pro": {
      "api_url": "https://fal.run/fal-ai/flux-pro/kontext",
      "name": "Flux Kontext Pro",
      "parameters": {
        "num_inference_steps": 40,
        "guidance_scale": 12,
        "safety_tolerance": "2",
        "format": "jpeg"
      },
      "template": "Put a {prompt} Costume on the pet, keep character consistent"
    },
    "seededit": {
      "api_url": "https://fal.run/fal-ai/bytedance/seededit/v3/edit-image",
      "name": "SeedEdit v3",
      "parameters": {
        "guidance_scale": 0.5
      },
      "template": "给宠物穿上 {prompt} 衣服"
    }
  },
  
  // 默认模型
  DEFAULT_MODEL: "seededit",
  
  // API密钥（从环境配置读取）
  API_KEY: ENV_CONFIG.FAL_AI_API_KEY || "",
  
  // 处理配置
  PROCESSING: {
    "retry_count": 3,
    "timeout": 120,
    "delay_between_requests": 2,
    "output_format": "jpeg"
  },

  // 萌宠造型选项
  PET_STYLES: [
    { 
      id: 1, 
      name: '厨师造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/chef.jpg', 
      description: '可爱的厨师造型，戴着厨师帽的萌宠',
      style: 'chef',
      category: 'professional',
      model: 'flux_kontext_pro'
    },
    { 
      id: 2, 
      name: '医生造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/doctor.jpg', 
      description: '专业的医生造型，穿着白大褂的萌宠',
      style: 'doctor',
      category: 'professional',
      model: 'flux_kontext_pro'
    },
    { 
      id: 3, 
      name: '万圣节造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/halloween.jpg', 
      description: '神秘的万圣节造型，充满节日气氛',
      style: 'halloween',
      category: 'holiday',
      model: 'flux_kontext_pro'
    },
    { 
      id: 4, 
      name: '龙造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/dragon.jpg', 
      description: '威风的龙造型，神话传说中的神兽',
      style: 'dragon',
      category: 'fantasy',
      model: 'flux_kontext_pro'
    },
    { 
      id: 5, 
      name: '特朗普造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/donald_trump.jpg', 
      description: '独特的特朗普造型，幽默有趣',
      style: 'Donald Trump',
      category: 'celebrity',
      model: 'flux_kontext_pro'
    },
    { 
      id: 6, 
      name: '修女造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/nun.jpg', 
      description: '圣洁的修女造型，庄重神圣',
      style: 'nun',
      category: 'religious',
      model: 'flux_kontext_pro'
    },
    { 
      id: 7, 
      name: '忍者造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/ninja.jpg', 
      description: '神秘的忍者造型，身手敏捷',
      style: 'ninja',
      category: 'warrior',
      model: 'flux_kontext_pro'
    },
    { 
      id: 8, 
      name: '小黄人造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/minion.jpg', 
      description: '可爱的小黄人造型，萌萌哒',
      style: 'minion',
      category: 'cartoon',
      model: 'flux_kontext_pro'
    },
    { 
      id: 9, 
      name: '熊猫造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/panda.jpg', 
      description: '憨厚的熊猫造型，黑白相间',
      style: 'panda',
      category: 'animal',
      model: 'flux_kontext_pro'
    },
    { 
      id: 10, 
      name: '维京人造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/viking.jpg', 
      description: '勇猛的维京人造型，战士风范',
      style: 'viking',
      category: 'warrior',
      model: 'flux_kontext_pro'
    },
    { 
      id: 11, 
      name: '吸血鬼造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/vampire.jpg', 
      description: '神秘的吸血鬼造型，暗夜贵族',
      style: 'vampire',
      category: 'supernatural',
      model: 'flux_kontext_pro'
    },
    { 
      id: 12, 
      name: '阿拉伯头巾造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/traditional_arab_headdress.jpg', 
      description: '传统阿拉伯头巾造型，异域风情',
      style: 'traditional Arab headdress',
      category: 'cultural',
      model: 'flux_kontext_pro'
    },
    { 
      id: 13, 
      name: '教皇造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/pope.jpg', 
      description: '威严的教皇造型，神圣庄重',
      style: 'pope',
      category: 'religious',
      model: 'flux_kontext_pro'
    },
    { 
      id: 14, 
      name: '兔女郎造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/playboy_bunny.jpg', 
      description: '性感的兔女郎造型，魅力十足',
      style: 'playboy bunny',
      category: 'entertainment',
      model: 'flux_kontext_pro'
    },
    { 
      id: 15, 
      name: '法老造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/pharaoh.jpg', 
      description: '威严的法老造型，古埃及风',
      style: 'pharaoh',
      category: 'historical',
      model: 'flux_kontext_pro'
    },
    { 
      id: 16, 
      name: '企鹅造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/penguin.jpg', 
      description: '憨萌的企鹅造型，黑白礼服',
      style: 'penguin',
      category: 'animal',
      model: 'flux_kontext_pro'
    },
    { 
      id: 17, 
      name: '护士造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/nurse.jpg', 
      description: '温柔的护士造型，白衣天使',
      style: 'nurse',
      category: 'professional',
      model: 'flux_kontext_pro'
    },
    // 中国特色造型 - 汉服系列
    { 
      id: 18, 
      name: '汉服曲裾', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/汉服曲裾.jpg', 
      description: '曲裾（深衣制、绕襟、广袖、腰带、古典优雅）',
      style: '曲裾（深衣制、绕襟、广袖、腰带、古典优雅）',
      category: 'hanfu',
      model: 'seededit'
    },
    { 
      id: 19, 
      name: '汉服襦裙', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/汉服襦裙.jpg', 
      description: '襦裙（上襦下裙、齐胸襦裙、飘逸广袖、绸带）',
      style: '襦裙（上襦下裙、齐胸襦裙、飘逸广袖、绸带）',
      category: 'hanfu',
      model: 'seededit'
    },
    { 
      id: 20, 
      name: '汉服圆领袍', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/汉服圆领袍.jpg', 
      description: '圆领袍（圆领长袍、宽袖、腰带、典雅庄重）',
      style: '圆领袍（圆领长袍、宽袖、腰带、典雅庄重）',
      category: 'hanfu',
      model: 'seededit'
    },
    { 
      id: 21, 
      name: '汉服褙子', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/汉服褙子.jpg', 
      description: '褙子（对襟褙子、飘逸长袖、腰系丝带、清雅）',
      style: '褙子（对襟褙子、飘逸长袖、腰系丝带、清雅）',
      category: 'hanfu',
      model: 'seededit'
    },
    // 历代服饰
    { 
      id: 22, 
      name: '唐制齐胸衫裙', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/唐制齐胸衫裙.jpg', 
      description: '唐制齐胸衫裙（高腰襦裙、披帛、宽袖、华丽）',
      style: '唐制齐胸衫裙（高腰襦裙、披帛、宽袖、华丽）',
      category: 'tang',
      model: 'seededit'
    },
    { 
      id: 23, 
      name: '宋制褙子百迭裙', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/宋制褙子百迭裙.jpg', 
      description: '宋制褙子＋百迭裙（对襟褙子、百褶长裙、素雅）',
      style: '宋制褙子＋百迭裙（对襟褙子、百褶长裙、素雅）',
      category: 'song',
      model: 'seededit'
    },
    { 
      id: 24, 
      name: '明制马面裙立领袄', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/明制马面裙立领袄.jpg', 
      description: '明制马面裙＋立领袄（马面褶裙、立领短袄、精致）',
      style: '明制马面裙＋立领袄（马面褶裙、立领短袄、精致）',
      category: 'ming',
      model: 'seededit'
    },
    { 
      id: 25, 
      name: '民国旗袍', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/民国旗袍.jpg', 
      description: '民国旗袍（长衩/短衩、盘扣、滚边、优雅知性）',
      style: '民国旗袍（长衩/短衩、盘扣、滚边、优雅知性）',
      category: 'republic',
      model: 'seededit'
    },
    { 
      id: 26, 
      name: '长衫马褂', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/长衫马褂.jpg', 
      description: '长衫＋马褂（长衫、对襟马褂、瓜皮帽、书生气质）',
      style: '长衫＋马褂（长衫、对襟马褂、瓜皮帽、书生气质）',
      category: 'republic',
      model: 'seededit'
    },
    // 古代官服
    { 
      id: 27, 
      name: '秦汉深衣冠冕', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/秦汉深衣冠冕.jpg', 
      description: '秦汉深衣＋冠冕（黑色绕襟深衣、通天冠、庄严）',
      style: '秦汉深衣＋冠冕（黑色绕襟深衣、通天冠、庄严）',
      category: 'ancient_official',
      model: 'seededit'
    },
    { 
      id: 28, 
      name: '唐代幞头袍服', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/唐代幞头袍服.jpg', 
      description: '唐代幞头袍服（圆领袍、乌纱幞头、玉带、威严）',
      style: '唐代幞头袍服（圆领袍、乌纱幞头、玉带、威严）',
      category: 'ancient_official',
      model: 'seededit'
    },
    { 
      id: 29, 
      name: '宋代大袖公服', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/宋代大袖公服.jpg', 
      description: '宋代大袖公服（宽袖袍、方心曲领、笏板、文雅）',
      style: '宋代大袖公服（宽袖袍、方心曲领、笏板、文雅）',
      category: 'ancient_official',
      model: 'seededit'
    },
    { 
      id: 30, 
      name: '明代飞鱼服', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/明代飞鱼服.jpg', 
      description: '明代飞鱼服（飞鱼纹绣、曳撒、绣春刀、英武）',
      style: '明代飞鱼服（飞鱼纹绣、曳撒、绣春刀、英武）',
      category: 'ancient_official',
      model: 'seededit'
    },
    { 
      id: 31, 
      name: '清代官袍', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/清代官袍.jpg', 
      description: '清代官袍（补子、朝珠、暖帽、翎管、权威）',
      style: '清代官袍（补子、朝珠、暖帽、翎管、权威）',
      category: 'ancient_official',
      model: 'seededit'
    },
    { 
      id: 32, 
      name: '清代黄马褂', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/清代黄马褂.png', 
      description: '清代黄马褂（明黄缎面、团龙暗纹、至高荣耀）',
      style: '清代黄马褂（明黄缎面、团龙暗纹、至高荣耀）',
      category: 'ancient_official',
      model: 'seededit'
    },
    { 
      id: 33, 
      name: '民国中山装', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/民国中山装.jpg', 
      description: '民国中山装（立翻领、五粒扣、四个贴袋、现代）',
      style: '民国中山装（立翻领、五粒扣、四个贴袋、现代）',
      category: 'republic',
      model: 'seededit'
    },
    // 道教服饰
    { 
      id: 34, 
      name: '道士服', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/道士服.jpg', 
      description: '道士服（太极图道袍、云袜、十方鞋、拂尘、仙风道骨）',
      style: '道士服（太极图道袍、云袜、十方鞋、拂尘、仙风道骨）',
      category: 'taoist',
      model: 'seededit'
    },
    { 
      id: 35, 
      name: '道童双髻青衫', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/道童双髻青衫.jpg', 
      description: '道童双髻＋青衫（双丸子髻、青布道袍、清纯灵动）',
      style: '道童双髻＋青衫（双丸子髻、青布道袍、清纯灵动）',
      category: 'taoist',
      model: 'seededit'
    },
    // 神话人物
    { 
      id: 36, 
      name: '哪吒造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/哪吒造型.jpg', 
      description: '哪吒造型（莲花衣、混天绫、风火轮、丸子头、神童）',
      style: '哪吒造型（莲花衣、混天绫、风火轮、丸子头、神童）',
      category: 'mythology',
      model: 'seededit'
    },
    { 
      id: 37, 
      name: '孙悟空', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/孙悟空.jpg', 
      description: '孙悟空（锁子黄金甲、凤翅紫金冠、金箍棒、威风）',
      style: '孙悟空（锁子黄金甲、凤翅紫金冠、金箍棒、威风）',
      category: 'mythology',
      model: 'seededit'
    },
    { 
      id: 38, 
      name: '杨戬', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/杨戬.jpg', 
      description: '杨戬（银鳞甲、三尖两刃刀、哮天犬、英勇）',
      style: '杨戬（银鳞甲、三尖两刃刀、哮天犬、英勇）',
      category: 'mythology',
      model: 'seededit'
    },
    { 
      id: 39, 
      name: '嫦娥广袖流仙裙', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/嫦娥广袖流仙裙.jpg', 
      description: '嫦娥广袖流仙裙（月白色广袖长裙、披帛、玉兔、仙气）',
      style: '嫦娥广袖流仙裙（月白色广袖长裙、披帛、玉兔、仙气）',
      category: 'mythology',
      model: 'seededit'
    },
    // 武侠风格
    { 
      id: 40, 
      name: '武侠青衫负剑', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/武侠青衫负剑.jpg', 
      description: '武侠青衫负剑（青布长衫、长剑、发带、侠客风范）',
      style: '武侠青衫负剑（青布长衫、长剑、发带、侠客风范）',
      category: 'wuxia',
      model: 'seededit'
    },
    { 
      id: 41, 
      name: '蜀山剑侠', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/蜀山剑侠.jpg', 
      description: '蜀山剑侠（白发、飞剑、云纹披风、仙侠飘逸）',
      style: '蜀山剑侠（白发、飞剑、云纹披风、仙侠飘逸）',
      category: 'wuxia',
      model: 'seededit'
    },
    // 戏曲服装
    { 
      id: 42, 
      name: '京剧生旦净丑', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/京剧生旦净丑.jpg', 
      description: '京剧生旦净丑（水袖、翎子、髯口、厚底靴、戏曲）',
      style: '京剧生旦净丑（水袖、翎子、髯口、厚底靴、戏曲）',
      category: 'opera',
      model: 'seededit'
    },
    { 
      id: 43, 
      name: '凤冠霞帔', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/凤冠霞帔.jpg', 
      description: '凤冠霞帔（点翠凤冠、大红霞帔、流苏、新娘盛装）',
      style: '凤冠霞帔（点翠凤冠、大红霞帔、流苏、新娘盛装）',
      category: 'opera',
      model: 'seededit'
    },
    { 
      id: 44, 
      name: '川剧变脸披风', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/川剧变脸披风.jpg', 
      description: '川剧变脸披风（黑色斗篷、脸谱面具、神秘）',
      style: '川剧变脸披风（黑色斗篷、脸谱面具、神秘）',
      category: 'opera',
      model: 'seededit'
    },
    // 民俗服饰
    { 
      id: 45, 
      name: '舞狮头金鳞裤', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/舞狮头金鳞裤.jpg', 
      description: '舞狮头＋金鳞裤（彩绒狮头、金鳞灯笼裤、喜庆）',
      style: '舞狮头＋金鳞裤（彩绒狮头、金鳞灯笼裤、喜庆）',
      category: 'folklore',
      model: 'seededit'
    },
    { 
      id: 46, 
      name: '舞龙青衣', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/舞龙青衣.jpg', 
      description: '舞龙青衣（青色对襟衣、龙杆、红绸带、威武）',
      style: '舞龙青衣（青色对襟衣、龙杆、红绸带、威武）',
      category: 'folklore',
      model: 'seededit'
    },
    { 
      id: 47, 
      name: '秧歌红绸袄', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/秧歌红绸袄.jpg', 
      description: '秧歌红绸袄（大红绸袄、绿绸裤、腰鼓、欢庆）',
      style: '秧歌红绸袄（大红绸袄、绿绸裤、腰鼓、欢庆）',
      category: 'folklore',
      model: 'seededit'
    },
    { 
      id: 48, 
      name: '踩高跷彩裤', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/踩高跷彩裤.jpg', 
      description: '踩高跷彩裤（高跷、五彩扎脚裤、绣球、技艺）',
      style: '踩高跷彩裤（高跷、五彩扎脚裤、绣球、技艺）',
      category: 'folklore',
      model: 'seededit'
    },
    { 
      id: 49, 
      name: '端午龙舟手短打', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/端午龙舟手短打.jpg', 
      description: '端午龙舟手短打（短打对襟衣、龙舟桨、头巾、竞技)',
      style: '端午龙舟手短打（短打对襟衣、龙舟桨、头巾、竞技)',
      category: 'folklore',
      model: 'seededit'
    },
    // 新中式
    { 
      id: 50, 
      name: '新中式盘扣夹克', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/新中式盘扣夹克.jpg', 
      description: '新中式盘扣夹克（立领、盘扣、暗纹织锦、时尚）',
      style: '新中式盘扣夹克（立领、盘扣、暗纹织锦、时尚）',
      category: 'modern_chinese',
      model: 'seededit'
    },
    { 
      id: 51, 
      name: '汉元素机能外套', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/汉元素机能外套.jpg', 
      description: '汉元素机能外套（交领、机能口袋、汉字织唛、潮流）',
      style: '汉元素机能外套（交领、机能口袋、汉字织唛、潮流）',
      category: 'modern_chinese',
      model: 'seededit'
    },
    { 
      id: 52, 
      name: '国潮卫衣', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/国潮卫衣.jpg', 
      description: '国潮卫衣（汉字青龙/牡丹印花、连帽、街头）',
      style: '国潮卫衣（汉字青龙/牡丹印花、连帽、街头）',
      category: 'modern_chinese',
      model: 'seededit'
    },
    // 职业装
    { 
      id: 53, 
      name: '外卖骑手黄袍', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/外卖骑手黄袍.jpg', 
      description: '外卖骑手黄袍加身（明黄防晒衣、外卖箱、现代）',
      style: '外卖骑手黄袍加身（明黄防晒衣、外卖箱、现代）',
      category: 'professional',
      model: 'seededit'
    },
    { 
      id: 54, 
      name: '中国邮政绿制服', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/中国邮政绿制服.jpg', 
      description: '中国邮政绿制服＋邮差包（墨绿色制服、斜挎邮包）',
      style: '中国邮政绿制服＋邮差包（墨绿色制服、斜挎邮包）',
      category: 'professional',
      model: 'seededit'
    },
    // 动画角色
    { 
      id: 55, 
      name: '黑猫警长', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/黑猫警长.jpg', 
      description: '黑猫警长（黑色头盔、黑披风、红领结、白手套)',
      style: '黑猫警长（黑色头盔、黑披风、红领结、白手套)',
      category: 'animation',
      model: 'seededit'
    },
    { 
      id: 56, 
      name: '葫芦娃', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/葫芦娃.jpg', 
      description: '葫芦娃（彩色腰布、葫芦叶围脖、赤脚、童真）',
      style: '葫芦娃（彩色腰布、葫芦叶围脖、赤脚、童真）',
      category: 'animation',
      model: 'seededit'
    },
    { 
      id: 57, 
      name: '哪吒传奇', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/哪吒传奇.jpg', 
      description: '哪吒传奇（双髻、红肚兜、混天绫、乾坤圈)',
      style: '哪吒传奇（双髻、红肚兜、混天绫、乾坤圈)',
      category: 'animation',
      model: 'seededit'
    },
    { 
      id: 58, 
      name: '敖丙龙角蓝袍', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/敖丙龙角蓝袍.jpg', 
      description: '敖丙龙角蓝袍（龙角头箍、冰蓝鳞甲袍、长枪、高贵）',
      style: '敖丙龙角蓝袍（龙角头箍、冰蓝鳞甲袍、长枪、高贵）',
      category: 'animation',
      model: 'seededit'
    },
    { 
      id: 59, 
      name: '齐天大圣', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/齐天大圣.jpg', 
      description: '齐天大圣（金箍棒、凤翅紫金冠、锁子甲新版、英武）',
      style: '齐天大圣（金箍棒、凤翅紫金冠、锁子甲新版、英武）',
      category: 'animation',
      model: 'seededit'
    },
    { 
      id: 60, 
      name: '天书奇谭袁公', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/天书奇谭袁公.jpg', 
      description: '天书奇谭袁公（白袍、鹤氅、白眉白须、仙风）',
      style: '天书奇谭袁公（白袍、鹤氅、白眉白须、仙风）',
      category: 'animation',
      model: 'seededit'
    },
    { 
      id: 61, 
      name: '霹雳布袋戏素还真', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/霹雳布袋戏素还真.jpg', 
      description: '霹雳布袋戏素还真（莲花冠、白莲披风、拂尘、飘逸）',
      style: '霹雳布袋戏素还真（莲花冠、白莲披风、拂尘、飘逸）',
      category: 'animation',
      model: 'seededit'
    },
    { 
      id: 62, 
      name: '铠甲勇士炎龙侠', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/铠甲勇士炎龙侠.jpg', 
      description: '铠甲勇士炎龙侠（红色铠甲、炎龙召唤器、烈焰刀)',
      style: '铠甲勇士炎龙侠（红色铠甲、炎龙召唤器、烈焰刀)',
      category: 'animation',
      model: 'seededit'
    },
    { 
      id: 63, 
      name: '巴啦啦小魔仙小蓝', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/巴啦啦小魔仙小蓝.jpg', 
      description: '巴啦啦小魔仙小蓝（粉蓝魔仙裙、星月权杖、可爱）',
      style: '巴啦啦小魔仙小蓝（粉蓝魔仙裙、星月权杖、可爱）',
      category: 'animation',
      model: 'seededit'
    },
    { 
      id: 64, 
      name: '喜羊羊', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/喜羊羊.jpg', 
      description: '喜羊羊（铃铛围兜、白色卷毛、粉色蝴蝶结、萌趣）',
      style: '喜羊羊（铃铛围兜、白色卷毛、粉色蝴蝶结、萌趣）',
      category: 'animation',
      model: 'seededit'
    },
    { 
      id: 65, 
      name: '熊大熊二伐木工', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/熊大熊二伐木工.jpg', 
      description: '熊大熊二伐木工（棕色毛发、蓝色背带裤、安全帽)',
      style: '熊大熊二伐木工（棕色毛发、蓝色背带裤、安全帽)',
      category: 'animation',
      model: 'seededit'
    },
    // 国际化造型 - 经典人物
    { 
      id: 66, 
      name: '卓别林', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Charlie_Chaplin.jpg', 
      description: '经典的卓别林造型，圆顶帽、小胡子、手杖',
      style: 'Charlie Chaplin',
      category: 'celebrity',
      model: 'flux_kontext_pro'
    },
    { 
      id: 67, 
      name: '小红帽', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Little_Red_Riding_Hood.jpg', 
      description: '童话故事小红帽，红色斗篷和篮子',
      style: 'Little Red Riding Hood',
      category: 'fairy_tale',
      model: 'flux_kontext_pro'
    },
    { 
      id: 68, 
      name: '法官', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Judge.jpg', 
      description: '威严的法官造型，黑色法袍和假发',
      style: 'Judge',
      category: 'professional',
      model: 'flux_kontext_pro'
    },
    { 
      id: 69, 
      name: '骑士', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/knight.jpg', 
      description: '中世纪骑士，闪亮盔甲和剑盾',
      style: 'knight',
      category: 'medieval',
      model: 'flux_kontext_pro'
    },
    { 
      id: 70, 
      name: '埃及艳后', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Cleopatra.jpg', 
      description: '古埃及女王克丽奥佩特拉，金色头饰和眼妆',
      style: 'Cleopatra',
      category: 'historical',
      model: 'flux_kontext_pro'
    },
    { 
      id: 71, 
      name: '权力的游戏', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Game_of_Thrones.jpg', 
      description: '权力的游戏风格，中世纪奇幻服装',
      style: 'Game of Thrones',
      category: 'fantasy',
      model: 'flux_kontext_pro'
    },
    { 
      id: 72, 
      name: '德古拉', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Dracula.jpg', 
      description: '经典德古拉吸血鬼，黑色斗篷和獠牙',
      style: 'Dracula',
      category: 'supernatural',
      model: 'flux_kontext_pro'
    },
    { 
      id: 73, 
      name: '消防员', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Firefighter.jpg', 
      description: '英勇的消防员，防火服和安全帽',
      style: 'Firefighter',
      category: 'professional',
      model: 'flux_kontext_pro'
    },
    { 
      id: 74, 
      name: '天使', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Angel.jpg', 
      description: '圣洁的天使，白色羽翼和光环',
      style: 'Angel',
      category: 'supernatural',
      model: 'flux_kontext_pro'
    },
    // 超级英雄系列
    { 
      id: 75, 
      name: '雷神托尔', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Thor.jpg', 
      description: '漫威雷神托尔，雷神之锤和斗篷',
      style: 'Thor',
      category: 'superhero',
      model: 'flux_kontext_pro'
    },
    { 
      id: 76, 
      name: '美国队长', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Captain_America.jpg', 
      description: '漫威美国队长，星盾和战斗服',
      style: 'Captain America',
      category: 'superhero',
      model: 'flux_kontext_pro'
    },
    // 职业和角色
    { 
      id: 77, 
      name: '宇航员', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Astronaut.jpg', 
      description: '太空宇航员，白色宇航服和头盔',
      style: 'Astronaut',
      category: 'professional',
      model: 'flux_kontext_pro'
    },
    { 
      id: 78, 
      name: '恶魔', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Devil.jpg', 
      description: '邪恶恶魔，红色皮肤和牛角',
      style: 'Devil',
      category: 'supernatural',
      model: 'flux_kontext_pro'
    },
    { 
      id: 79, 
      name: '罗马角斗士', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Roman_Gladiator.jpg', 
      description: '古罗马角斗士，盔甲和长剑',
      style: 'Roman Gladiator',
      category: 'historical',
      model: 'flux_kontext_pro'
    },
    { 
      id: 80, 
      name: '侦探', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Detective.jpg', 
      description: '经典侦探，风衣和放大镜',
      style: 'Detective',
      category: 'professional',
      model: 'flux_kontext_pro'
    },
    // 动物和生物
    { 
      id: 81, 
      name: '鲨鱼', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Shark.jpg', 
      description: '凶猛的鲨鱼造型，灰色鱼鳍',
      style: 'Shark',
      category: 'animal',
      model: 'flux_kontext_pro'
    },
    { 
      id: 82, 
      name: '雪人', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Snowman.jpg', 
      description: '可爱的雪人，胡萝卜鼻子和帽子',
      style: 'Snowman',
      category: 'seasonal',
      model: 'flux_kontext_pro'
    },
    { 
      id: 83, 
      name: '独角兽', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Unicorn.jpg', 
      description: '梦幻独角兽，彩虹鬃毛和尖角',
      style: 'Unicorn',
      category: 'fantasy',
      model: 'flux_kontext_pro'
    },
    { 
      id: 84, 
      name: '恐龙', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/dinosoar.jpg', 
      description: '史前恐龙，绿色鳞片和尖刺',
      style: 'dinosaur',
      category: 'prehistoric',
      model: 'flux_kontext_pro'
    },
    // 创意造型
    { 
      id: 85, 
      name: '二维码', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/QR_Code.jpg', 
      description: '创意二维码造型，黑白方格图案',
      style: 'QR Code',
      category: 'creative',
      model: 'flux_kontext_pro'
    },
    // 体育制服
    { 
      id: 86, 
      name: '凯尔特人球衣', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Boston_Celtics_NBA_Basketball_Uniform.jpg', 
      description: 'NBA波士顿凯尔特人队篮球制服',
      style: 'Boston Celtics NBA Basketball Uniform',
      category: 'sports',
      model: 'flux_kontext_pro'
    },
    { 
      id: 87, 
      name: '公牛队球衣', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Chigaco_bulls_NBA_Basketball_Uniform.jpg', 
      description: 'NBA芝加哥公牛队篮球制服',
      style: 'Chicago Bulls NBA Basketball Uniform',
      category: 'sports',
      model: 'flux_kontext_pro'
    },
    { 
      id: 88, 
      name: '蜜蜂制服', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Bee_Uniform.jpg', 
      description: '可爱的蜜蜂制服，黄黑条纹和翅膀',
      style: 'Bee Uniform',
      category: 'animal',
      model: 'flux_kontext_pro'
    },
    { 
      id: 89, 
      name: '水手制服', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Sailor_Uniform.jpg', 
      description: '经典水手制服，白蓝配色和帽子',
      style: 'Sailor Uniform',
      category: 'professional',
      model: 'flux_kontext_pro'
    },
    // 动漫角色
    { 
      id: 90, 
      name: '鸣人', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Naruto.jpg', 
      description: '火影忍者鸣人，橙色忍者服和护额',
      style: 'Naruto',
      category: 'anime',
      model: 'flux_kontext_pro'
    },
    { 
      id: 91, 
      name: '路飞', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Luffy.jpg', 
      description: '海贼王路飞，草帽和红色背心',
      style: 'Luffy',
      category: 'anime',
      model: 'flux_kontext_pro'
    },
    // 恐怖造型
    { 
      id: 92, 
      name: '死神', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Grim_Reaper.jpg', 
      description: '死神造型，黑色斗篷和镰刀',
      style: 'Grim Reaper',
      category: 'supernatural',
      model: 'flux_kontext_pro'
    },
    { 
      id: 93, 
      name: '科学怪人', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Frankenstein.jpg', 
      description: '弗兰肯斯坦怪物，绿色皮肤和缝合痕迹',
      style: 'Frankenstein',
      category: 'supernatural',
      model: 'flux_kontext_pro'
    },
    { 
      id: 94, 
      name: '骷髅', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Skeleton.jpg', 
      description: '白骨骷髅造型，骨架服装',
      style: 'Skeleton',
      category: 'supernatural',
      model: 'flux_kontext_pro'
    },
    // 文化服饰
    { 
      id: 95, 
      name: '和服', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/kimono.jpg', 
      description: '传统日式和服，花纹丝绸和腰带',
      style: 'kimono',
      category: 'cultural',
      model: 'flux_kontext_pro'
    },
    { 
      id: 96, 
      name: '巴西桑巴', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/Brazilian_samba.jpg', 
      description: '巴西桑巴舞者，羽毛头饰和彩色服装',
      style: 'Brazilian samba',
      category: 'cultural',
      model: 'flux_kontext_pro'
    },
    { 
      id: 97, 
      name: '摇滚乐手', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/rock_and_roll.jpg', 
      description: '摇滚乐手造型，皮夹克和电吉他',
      style: 'rock and roll',
      category: 'music',
      model: 'flux_kontext_pro'
    }
  ],

  // 获取所有宠物造型
  getAllPetStyles() {
    return this.PET_STYLES
  },

  // 根据ID获取宠物造型
  getPetStyleById(id) {
    return this.PET_STYLES.find(style => style.id === id)
  },

  // 宠物造型专用的 fal.ai 参数配置
  PET_API_PARAMS: {
    guidance_scale: 11.5,  // 宠物造型使用较低的 guidance_scale 以获得更自然的效果
    // 其他参数继承 API_CONFIG.FAL_AI.DEFAULT_PARAMS
  },

  // 生成宠物造型提示词
  generatePetPrompt(petStyle) {
    if (!petStyle || !petStyle.style) {
      return 'keep character consistent, Put a cute costume on the pet'
    }
    
    // 根据模型类型选择对应的模板
    const modelType = petStyle.model || this.DEFAULT_MODEL;
    const modelConfig = this.MODELS[modelType];
    
    if (modelConfig && modelConfig.template) {
      // 使用模型配置的模板
      return modelConfig.template.replace('{prompt}', petStyle.style);
    }
    
    // 默认模板（兼容性）
    return `keep character consistent, Put a ${petStyle.style} costume on the pet`
  },

  // 获取宠物造型专用的 API 参数
  getPetAPIParams() {
    return this.PET_API_PARAMS
  },

  // 调试日志
  debugLog(...args) {
    if (console && console.log) {
      console.log('[PET_CONFIG]', ...args)
    }
  },

  debugWarn(...args) {
    if (console && console.warn) {
      console.warn('[PET_CONFIG]', ...args)
    }
  },

  // 验证配置
  validateConfig() {
    const issues = []
    
    if (!this.PET_STYLES || this.PET_STYLES.length === 0) {
      issues.push('PET_STYLES 配置缺失或为空')
    }
    
    // 检查每个造型是否有必要的字段
    this.PET_STYLES.forEach((style, index) => {
      if (!style.id) issues.push(`造型 ${index} 缺少 id 字段`)
      if (!style.name) issues.push(`造型 ${index} 缺少 name 字段`)
      if (!style.style) issues.push(`造型 ${index} 缺少 style 字段`)
    })
    
    if (issues.length > 0) {
      this.debugWarn('配置验证发现问题:', issues)
      return false
    }
    
    this.debugLog('配置验证通过')
    return true
  }
}

// 导出配置
module.exports = PET_CONFIG 