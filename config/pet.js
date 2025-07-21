// 宠物造型配置文件
const PET_CONFIG = {
  // 萌宠造型选项
  PET_STYLES: [
    { 
      id: 1, 
      name: '厨师造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/chef.jpg', 
      description: '可爱的厨师造型，戴着厨师帽的萌宠',
      style: 'chef',
      category: 'professional'
    },
    { 
      id: 2, 
      name: '医生造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/doctor.jpg', 
      description: '专业的医生造型，穿着白大褂的萌宠',
      style: 'doctor',
      category: 'professional'
    },
    { 
      id: 3, 
      name: '万圣节造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/halloween.jpg', 
      description: '神秘的万圣节造型，充满节日气氛',
      style: 'halloween',
      category: 'holiday'
    },
    { 
      id: 4, 
      name: '龙造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/dragon.jpg', 
      description: '威风的龙造型，神话传说中的神兽',
      style: 'dragon',
      category: 'fantasy'
    },
    { 
      id: 5, 
      name: '特朗普造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/donald_trump.jpg', 
      description: '独特的特朗普造型，幽默有趣',
      style: 'Donald Trump',
      category: 'celebrity'
    },
    { 
      id: 6, 
      name: '修女造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/nun.jpg', 
      description: '圣洁的修女造型，庄重神圣',
      style: 'nun',
      category: 'religious'
    },
    { 
      id: 7, 
      name: '忍者造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/ninja.jpg', 
      description: '神秘的忍者造型，身手敏捷',
      style: 'ninja',
      category: 'warrior'
    },
    { 
      id: 8, 
      name: '小黄人造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/minion.jpg', 
      description: '可爱的小黄人造型，萌萌哒',
      style: 'minion',
      category: 'cartoon'
    },
    { 
      id: 9, 
      name: '熊猫造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/panda.jpg', 
      description: '憨厚的熊猫造型，黑白相间',
      style: 'panda',
      category: 'animal'
    },
    { 
      id: 10, 
      name: '维京人造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/viking.jpg', 
      description: '勇猛的维京人造型，战士风范',
      style: 'viking',
      category: 'warrior'
    },
    { 
      id: 11, 
      name: '吸血鬼造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/vampire.jpg', 
      description: '神秘的吸血鬼造型，暗夜贵族',
      style: 'vampire',
      category: 'supernatural'
    },
    { 
      id: 12, 
      name: '阿拉伯头巾造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/traditional_arab_headdress.jpg', 
      description: '传统阿拉伯头巾造型，异域风情',
      style: 'traditional Arab headdress',
      category: 'cultural'
    },
    { 
      id: 13, 
      name: '教皇造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/pope.jpg', 
      description: '威严的教皇造型，神圣庄重',
      style: 'pope',
      category: 'religious'
    },
    { 
      id: 14, 
      name: '兔女郎造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/playboy_bunny.jpg', 
      description: '性感的兔女郎造型，魅力十足',
      style: 'playboy bunny',
      category: 'entertainment'
    },
    { 
      id: 15, 
      name: '法老造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/pharaoh.jpg', 
      description: '威严的法老造型，古埃及风',
      style: 'pharaoh',
      category: 'historical'
    },
    { 
      id: 16, 
      name: '企鹅造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/penguin.jpg', 
      description: '憨萌的企鹅造型，黑白礼服',
      style: 'penguin',
      category: 'animal'
    },
    { 
      id: 17, 
      name: '护士造型', 
      image: 'cloud://cloudbase-4gd3fd27776a1757.636c-cloudbase-4gd3fd27776a1757-1363155185/images/pet_style/nurse.jpg', 
      description: '温柔的护士造型，白衣天使',
      style: 'nurse',
      category: 'professional'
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