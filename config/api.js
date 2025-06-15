// API 配置文件
const API_CONFIG = {
  // fal.ai API 配置
  FAL_AI: {
    BASE_URL: 'https://fal.run/fal-ai/flux-pro/kontext',
    API_KEY: 'b4d4aa9a-ed29-4f11-9a80-914404042765:d203f41e336e8ae8d5556c0bf02d7d41', // fal.ai API Key
    TIMEOUT: 60000, // 60秒超时
    
    // 默认参数
    DEFAULT_PARAMS: {
      sync_mode: false,
      num_inference_steps: 28,
      guidance_scale: 3.5,
      strength: 0.85,
      enable_safety_checker: true,
      output_format: 'jpeg',
      output_quality: 95
    }
  },
  
  // 性别选项
  GENDER_OPTIONS: [
    {
      id: 'male',
      name: '男性',
      icon: '👨',
      description: '选择男性发型'
    },
    {
      id: 'female',
      name: '女性',
      icon: '👩',
      description: '选择女性发型'
    }
  ],
  
  // 发型颜色选项
  HAIR_COLORS: [
    {
      id: 1,
      name: '灰色',
      colorCode: '#808080',
      promptValue: 'grey color',
      description: '经典灰色，成熟稳重'
    },
    {
      id: 2,
      name: '黑色',
      colorCode: '#000000',
      promptValue: 'black color',
      description: '深邃黑色，经典百搭'
    },
    {
      id: 3,
      name: '棕色',
      colorCode: '#8B4513',
      promptValue: 'brown color',
      description: '温暖棕色，自然亲和'
    },
    {
      id: 4,
      name: '金色',
      colorCode: '#FFD700',
      promptValue: 'blonde color',
      description: '亮丽金色，时尚前卫'
    },
    {
      id: 5,
      name: '红色',
      colorCode: '#DC143C',
      promptValue: 'red color',
      description: '热情红色，个性张扬'
    },
    {
      id: 6,
      name: '蓝色',
      colorCode: '#1E90FF',
      promptValue: 'blue color',
      description: '酷炫蓝色，潮流前沿'
    },
    {
      id: 7,
      name: '白色',
      colorCode: '#F8F8FF',
      promptValue: 'white color',
      description: '纯净白色，时尚高级'
    },
    {
      id: 8,
      name: '银色',
      colorCode: '#C0C0C0',
      promptValue: 'silver color',
      description: '高贵银色，质感十足'
    },
    {
      id: 9,
      name: '紫色',
      colorCode: '#8A2BE2',
      promptValue: 'purple color',
      description: '神秘紫色，优雅独特'
    },
    {
      id: 10,
      name: '绿色',
      colorCode: '#228B22',
      promptValue: 'green color',
      description: '清新绿色，活力四射'
    },
    {
      id: 11,
      name: '粉色',
      colorCode: '#FF69B4',
      promptValue: 'pink color',
      description: '浪漫粉色，甜美可爱'
    },
    {
      id: 12,
      name: '橙色',
      colorCode: '#FF8C00',
      promptValue: 'orange color',
      description: '活力橙色，阳光温暖'
    },
    {
      id: 13,
      name: '栗色',
      colorCode: '#A0522D',
      promptValue: 'chestnut color',
      description: '自然栗色，温润优雅'
    },
    {
      id: 14,
      name: '酒红色',
      colorCode: '#722F37',
      promptValue: 'burgundy color',
      description: '深邃酒红，成熟魅力'
    },
    {
      id: 15,
      name: '渐变色',
      colorCode: 'linear-gradient(45deg, #667eea, #764ba2)',
      promptValue: 'rainbow gradient color',
      description: '彩虹渐变，炫彩夺目'
    }
  ],
  
  // 男性发型样式
  MALE_HAIR_STYLES: [
    {
      id: 1,
      name: '平头发型',
      description: 'Crew Cut - 经典简洁的平头造型',
      promptTemplate: 'only change the hair style :cool ;{COLOR}; crew cut; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/male/crew_cut_hairstyle.jpg'
    },
    {
      id: 2,
      name: '飞机头发型',
      description: 'Quiff - 时尚立体的飞机头造型',
      promptTemplate: 'only change the hair style :cool ;{COLOR}; quiff hairstyle; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/male/quiff_hairstyle.jpg'
    },
    {
      id: 3,
      name: '渐变寸头',
      description: 'Buzz Cut Fade - 现代渐变寸头造型',
      promptTemplate: 'only change the hair style :cool ;{COLOR}; buzz cut fade; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/male/buzz_cut_fade_hairstyle.jpg'
    },
    {
      id: 4,
      name: '寸头发型',
      description: 'Buzz Cut - 简约干净的寸头造型',
      promptTemplate: 'only change the hair style :cool ;{COLOR}; buzz cut; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/male/buzz_cut_hairstyle.jpg'
    },
    {
      id: 5,
      name: '卷发渐变',
      description: 'Curly Hair Fade - 时尚卷发渐变造型',
      promptTemplate: 'only change the hair style :cool ;{COLOR}; curly hair fade; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/male/curly_hair_fade_hairstyle.jpg'
    },
    {
      id: 6,
      name: '偏分发型',
      description: 'Comb Over - 优雅商务偏分造型',
      promptTemplate: 'only change the hair style :cool ;{COLOR}; comb over hairstyle; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/male/comb_over_hairstyle.jpg'
    },
    {
      id: 7,
      name: '莫霍克发型',
      description: 'Mohawk - 朋克风莫霍克造型',
      promptTemplate: 'only change the hair style :cool ;{COLOR}; mohawk hairstyle; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/male/mohawk_hairstyle.jpg'
    },
    {
      id: 8,
      name: '蓬巴杜发型',
      description: 'Pompadour - 复古经典蓬巴杜造型',
      promptTemplate: 'only change the hair style :cool ;{COLOR}; pompadour hairstyle; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/male/pompadour_hairstyle.jpg'
    },
    {
      id: 9,
      name: '法式短发',
      description: 'French Crop - 简约法式短发造型',
      promptTemplate: 'only change the hair style :cool ;{COLOR}; french crop hairstyle; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/male/french_crop_hairstyle.jpg'
    },
    {
      id: 10,
      name: '锯齿分发',
      description: 'Zig Zag Part - 个性锯齿分线造型',
      promptTemplate: 'only change the hair style :cool ;{COLOR}; zig zag part hairstyle; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/male/zig_zag_part_hairstyle.jpg'
    },
    {
      id: 11,
      name: '脏辫发型',
      description: 'Dreadlocks - 嘻哈风脏辫造型',
      promptTemplate: 'only change the hair style :cool ;{COLOR}; dreadlocks hairstyle; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/male/dreadlocks_haristyle.jpg'
    },
    {
      id: 12,
      name: '背头发型',
      description: 'Slicked Back - 经典商务背头造型',
      promptTemplate: 'only change the hair style :cool ;{COLOR}; slicked back hairstyle; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/male/slicked_back_hairstyle.jpg'
    }
  ],
  
  // 女性发型样式
  FEMALE_HAIR_STYLES: [
    {
      id: 1,
      name: '波波头',
      description: 'Bob Cut - 经典优雅的波波头造型',
      promptTemplate: 'only change the hair style :elegant ;{COLOR}; bob cut hairstyle; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/female/Bob_cut_female_hairstyle.jpg'
    },
    {
      id: 2,
      name: '瀑布编发',
      description: 'Waterfall Braid - 浪漫瀑布编发造型',
      promptTemplate: 'only change the hair style :elegant ;{COLOR}; waterfall braid hairstyle; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/female/Waterfall_braid_female_hairstyle.jpg'
    },
    {
      id: 3,
      name: '挑染红发',
      description: 'Balayage Red - 时尚挑染红发造型',
      promptTemplate: 'only change the hair style :elegant ;{COLOR}; balayage red hairstyle; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/female/Balayage_red_female_hairstyle.jpg'
    },
    {
      id: 4,
      name: '马卡龙色',
      description: 'Pastel Colors - 甜美马卡龙色彩造型',
      promptTemplate: 'only change the hair style :elegant ;{COLOR}; pastel colored hairstyle; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/female/Pastel_colored_hairstyle.jpg'
    },
    {
      id: 5,
      name: '中长发波浪',
      description: 'Shoulder Length Waves - 中长发波浪卷造型',
      promptTemplate: 'only change the hair style :elegant ;{COLOR}; shoulder length blonde bob with curtain bangs and soft waves; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/female/shoulder_length_blonde_bob_with_curtain_bangs_and_soft_waves_female_hairstyle.jpg'
    },
    {
      id: 6,
      name: '精灵短发',
      description: 'Pixie Cut - 时尚干练的精灵短发造型',
      promptTemplate: 'only change the hair style :elegant ;{COLOR}; pixie cut hairstyle; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/female/pixie_cut_hairstyle.jpg'
    },
    {
      id: 7,
      name: '玉米辫',
      description: 'Cornrows - 个性编织玉米辫造型',
      promptTemplate: 'only change the hair style :elegant ;{COLOR}; cornrows hairstyle; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/female/cornrows_hairstyle.jpg'
    },
    {
      id: 8,
      name: '脏辫发型',
      description: 'Dreadlocks - 嘻哈风脏辫造型',
      promptTemplate: 'only change the hair style :elegant ;{COLOR}; dreadlocks hairstyle; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/female/dreadlocks_haristyle.jpg'
    },
    {
      id: 9,
      name: '双马尾',
      description: 'Pigtails - 可爱活泼的双马尾造型',
      promptTemplate: 'only change the hair style :elegant ;{COLOR}; pigtails hairstyle; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/female/pigtails_hairstyle.jpg'
    },
    {
      id: 10,
      name: '马尾辫',
      description: 'Ponytail - 经典简约的马尾辫造型',
      promptTemplate: 'only change the hair style :elegant ;{COLOR}; ponytail hairstyle; keep character consistent;',
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/female/ponytail_hairstyle.jpg'
    }
  ],
  
  // 根据性别获取发型列表
  getHairStylesByGender(gender) {
    if (gender === 'male') {
      return this.MALE_HAIR_STYLES
    } else if (gender === 'female') {
      return this.FEMALE_HAIR_STYLES
    }
    return []
  },
  
  // 动态生成AI提示词
  generatePrompt(hairStyle, hairColor) {
    if (!hairStyle || !hairColor) {
      return 'only change the hair style :cool ;grey color; buzz cut; keep character consistent;'
    }
    
    return hairStyle.promptTemplate.replace('{COLOR}', hairColor.promptValue)
  }
}

module.exports = API_CONFIG 