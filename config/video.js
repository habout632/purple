// 视频生成API配置文件

// 🔐 导入环境配置（敏感信息）
let ENV_CONFIG = {}
try {
  ENV_CONFIG = require('./env.js')
} catch (e) {
  console.warn('⚠️ [VIDEO_CONFIG] 未找到 env.js 配置文件，请参考 env.example.js')
}

const VIDEO_CONFIG = {
  // API基础配置
  API_KEY: ENV_CONFIG.FAL_AI_API_KEY || "",
  BASE_URL: "https://fal.run",
  
  // 模型配置
  MODELS: {
    // WAN 2.2 5B Image to Video
    "wan_2_2_5b": {
      api_url: "https://fal.run/fal-ai/wan/v2.2-5b/image-to-video",
      name: "WAN 2.2 5B",
      display_name: "WAN 2.2 5B",
      description: "阿里巴巴最新5B参数图像转视频模型，支持精确运镜控制和提示词",
      type: "multimodal_to_video",
      max_duration: 5, // 最大时长（秒）
      default_params: {
        num_frames: 81,
        frames_per_second: 24,
        negative_prompt: "gaudy, overexposed, static, blurred details, subtitles, style, artwork, painting, still, overall gray, worst quality, low quality, JPEG compression residue, ugly, incomplete, extra fingers, poorly drawn hands, poorly drawn faces, deformed, disfigured, deformed limbs, fused fingers, still picture, cluttered background, three legs, many people in the background, walking backwards",
        resolution: "720p",
        aspect_ratio: "auto",
        num_inference_steps: 40,
        enable_safety_checker: true,
        enable_prompt_expansion: false,
        guidance_scale: 3.5,
        shift: 5,
        interpolator_model: "film",
        num_interpolated_frames: 0,
        adjust_fps_for_interpolation: true
      },
      supported_params: [
        "image_url",
        "prompt",
        "num_frames",
        "frames_per_second",
        "negative_prompt",
        "resolution",
        "aspect_ratio",
        "num_inference_steps",
        "enable_safety_checker",
        "enable_prompt_expansion",
        "guidance_scale",
        "shift",
        "interpolator_model",
        "num_interpolated_frames",
        "adjust_fps_for_interpolation"
      ],
      features: [
        "高质量动画效果",
        "可调节动作强度",
        "支持多种宽高比",
        "快速生成（2-5分钟）"
      ],
      cost_credits: 20
    },

    // VEO3 Image to Video
    "veo3": {
      api_url: "https://fal.run/fal-ai/veo3/image-to-video",
      name: "VEO3",
      display_name: "VEO3",
      description: "Google DeepMind最新图像转视频模型，顶级质量支持音频",
      type: "image_to_video",
      max_duration: "8s", // 最大时长（秒）
      default_params: {
        prompt: "",
        image_url: "",
        duration: "8s",
        generate_audio: false
      },
      supported_params: [
        "prompt",
        "image_url",
        "duration",
        "generate_audio"
      ],
      features: [
        "顶级视频质量",
        "智能音频生成",
        "强大的提示词理解",
        "电影级视觉效果"
      ],
      cost_credits: 30
    },

    // Hailuo-V2 Image to Video
    "hailuo_v2": {
      api_url: "https://fal.run/fal-ai/minimax/hailuo-02/standard/image-to-video",
      name: "Hailuo-V2",
      display_name: "Hailuo-V2",
      description: "MiniMax最新图像转视频模型，支持高质量动画生成",
      type: "image_to_video",
      max_duration: 10, // 最大时长（秒）
      default_params: {
        prompt: "",
        image_url: "",
        duration: "6", // 只能是"6"或"10"
        prompt_optimizer: true,
        resolution: "768P"
      },
      supported_params: [
        "prompt",
        "image_url",
        "duration",
        "prompt_optimizer",
        "resolution"
      ],
      features: [
        "高质量动画效果",
        "智能提示词优化",
        "支持6/10秒时长",
        "768P高清分辨率"
      ],
      cost_credits: 25
    },

    // SeedanceV1 Pro Image to Video
    "seedance_v1_pro": {
      api_url: "https://fal.run/fal-ai/bytedance/seedance/v1/pro/image-to-video",
      name: "SeedanceV1 Pro",
      display_name: "SeedanceV1 Pro",
      description: "字节跳动专业级图像转视频模型，支持长时长生成",
      type: "image_to_video",
      max_duration: 12, // 最大时长（秒）
      default_params: {
        prompt: "",
        image_url: "",
        duration: "5",
        resolution: "1080p"
      },
      supported_params: [
        "prompt",
        "image_url",
        "duration",
        "resolution"
      ],
      features: [
        "专业级视频质量",
        "支持3-12秒时长",
        "1080p全高清",
        "精确运镜控制"
      ],
      cost_credits: 35
    }
  },

  // 默认模型
  DEFAULT_MODEL: "wan_2_2_5b",

  // 处理配置
  PROCESSING: {
    retry_count: 3,
    timeout: 600, // 视频生成超时时间（秒）- 10分钟
    poll_interval: 3000, // 轮询间隔（毫秒）
    max_poll_attempts: 200 // 最大轮询次数 - 10分钟
  },

  // 宽高比选项
  ASPECT_RATIOS: [
    { key: "16:9", name: "16:9 (横屏)", width: 16, height: 9 },
    { key: "9:16", name: "9:16 (竖屏)", width: 9, height: 16 },
    { key: "1:1", name: "1:1 (方形)", width: 1, height: 1 },
    { key: "4:3", name: "4:3 (传统)", width: 4, height: 3 }
  ],

  // FPS选项
  FPS_OPTIONS: [
    { value: 8, name: "8 FPS (省流量)" },
    { value: 12, name: "12 FPS (标准)" },
    { value: 16, name: "16 FPS (流畅)" },
    { value: 24, name: "24 FPS (电影级)" },
    { value: 30, name: "30 FPS (超流畅)" }
  ],

  // 预设提示词模板
  PROMPT_TEMPLATES: {
    // 宠物动作类 - 中文
    pet_actions_cn: [
      "宠物自然摆动，摇尾巴，眼睛轻柔眨动",
      "宠物好奇地歪头，耳朵抽动，轻柔呼吸",  
      "宠物坐着环顾四周，眼神警觉明亮",
      "宠物伸展身体打哈欠，显得舒适放松",
      "宠物快乐地玩耍，跳跃移动，充满欢乐"
    ],
    
    // 宠物动作类 - 英文 (API使用)
    pet_actions_en: [
      "The pet moves naturally, tail wagging, eyes blinking softly",
      "The pet tilts head curiously, ears twitching, gentle breathing",  
      "The pet sits and looks around with alert, bright eyes",
      "The pet stretches and yawns, showing comfortable relaxation",
      "The pet plays happily, jumping and moving with joy"
    ],
    
    // 风格化动作 - 中文
    styled_actions_cn: {
      chef: "厨师宠物挥动爪子，厨具漂浮周围，烹饪冒起蒸汽",
      doctor: "医生宠物用听诊器检查，医疗工具轻柔发光",
      halloween: "神秘的万圣节气氛，神秘雾气漩涡，南瓜在背景中发光",
      dragon: "威严的龙宠物喷出彩色薄雾，鳞片闪烁魔法光芒",
      ninja: "忍者宠物进行快速动作，飞镖在月光下闪烁",
      angel: "天使宠物展开发光翅膀，神圣光芒平和散发",
      "清代官袍": "身穿清代官袍的宠物威严站立，补子闪闪发光，朝珠轻摆",
      "汉服曲裾": "身穿汉服曲裾的宠物优雅转身，广袖飘逸，腰带轻摆",
      "唐制齐胸衫裙": "身穿唐代齐胸衫裙的宠物华丽展示，披帛飘动",
      "民国旗袍": "身穿民国旗袍的宠物优雅走动，盘扣精致，开衩摇摆"
    },
    
    // 风格化动作 - 英文 (API使用)  
    styled_actions_en: {
      chef: "The pet chef waves paws, kitchen utensils float around, steam rises from cooking",
      doctor: "The pet doctor examines with stethoscope, medical tools glow softly",
      halloween: "Spooky Halloween atmosphere, mysterious fog swirls, pumpkins glow in background",
      dragon: "Majestic dragon pet breathes colorful mist, scales shimmer with magical light",
      ninja: "Ninja pet performs swift movements, throwing stars sparkle in moonlight",
      angel: "Angelic pet with glowing wings, divine light radiates peacefully around",
      "清代官袍": "The pet in Qing Dynasty official robes stands majestically, the rank badge shimmering, court beads swaying gently",
      "汉服曲裾": "The pet in Hanfu curved-hem dress turns gracefully, wide sleeves flowing, sash swaying gently",
      "唐制齐胸衫裙": "The pet in Tang Dynasty high-waist dress displays magnificently, silk scarf flowing",
      "民国旗袍": "The pet in Republican era qipao walks elegantly, pankou buttons exquisite, side slit swaying"
    },

    // 环境效果 - 中文
    environment_effects_cn: [
      "轻柔微风吹动毛发，柔和灯光营造温暖氛围",
      "魔法火花漂浮周围，营造迷人氛围", 
      "彩色粒子在空中舞蹈，梦幻背景",
      "柔和发光效果，空灵宁静场景",
      "动态灯光变化，电影般氛围"
    ],
    
    // 环境效果 - 英文 (API使用)
    environment_effects_en: [
      "Gentle breeze moves fur, soft lighting creates warm atmosphere",
      "Magical sparkles float around, creating enchanting ambiance", 
      "Colorful particles dance in the air, dreamy background",
      "Soft glowing effects, ethereal and peaceful scene",
      "Dynamic lighting changes, cinematic atmosphere"
    ]
  },

  // 获取模型配置
  getModelConfig(modelKey) {
    return this.MODELS[modelKey] || this.MODELS[this.DEFAULT_MODEL]
  },

  // 获取所有可用模型
  getAllModels() {
    return Object.keys(this.MODELS).map(key => ({
      key: key,
      ...this.MODELS[key]
    }))
  },

  // 生成基于风格的提示词 (返回中英文版本)
  generateStylePrompt(petStyle, motionType = 'natural') {
    const templates = this.PROMPT_TEMPLATES
    
    if (petStyle && templates.styled_actions_en[petStyle.style]) {
      return {
        chinese: templates.styled_actions_cn[petStyle.style] || templates.styled_actions_en[petStyle.style],
        english: templates.styled_actions_en[petStyle.style]
      }
    }
    
    // 返回通用动作提示词
    const randomIndex = Math.floor(Math.random() * templates.pet_actions_en.length)
    return {
      chinese: templates.pet_actions_cn[randomIndex],
      english: templates.pet_actions_en[randomIndex]
    }
  },

  // 验证API参数
  validateParams(modelKey, params) {
    const model = this.getModelConfig(modelKey)
    if (!model) {
      throw new Error(`未知模型: ${modelKey}`)
    }

    const errors = []
    
    // 检查必需参数  
    if (model.type === 'multimodal_to_video') {
      if (!params.image_url && !params.prompt) {
        errors.push('需要提供图片URL或提示词')
      }
    }

    // 检查数值范围

    if (params.duration && (params.duration < 1 || params.duration > model.max_duration)) {
      errors.push(`视频时长必须在1-${model.max_duration}秒之间`)
    }

    if (errors.length > 0) {
      throw new Error(errors.join('; '))
    }

    return true
  },

  // 构建API请求体
  buildRequestBody(modelKey, params) {
    const model = this.getModelConfig(modelKey)
    const requestBody = { ...model.default_params }
    
    // 合并用户参数
    Object.keys(params).forEach(key => {
      if (model.supported_params.includes(key)) {
        requestBody[key] = params[key]
      }
    })

    return requestBody
  },

  // 调试日志
  debugLog(...args) {
    if (console && console.log) {
      console.log('[VIDEO_CONFIG]', ...args)
    }
  },

  debugWarn(...args) {
    if (console && console.warn) {  
      console.warn('[VIDEO_CONFIG]', ...args)
    }
  },

  debugError(...args) {
    if (console && console.error) {
      console.error('[VIDEO_CONFIG]', ...args)
    }
  },

  // 配置验证
  validateConfig() {
    const issues = []
    
    if (!this.API_KEY) {
      issues.push('API_KEY 未配置')
    }
    
    if (!this.MODELS || Object.keys(this.MODELS).length === 0) {
      issues.push('MODELS 配置为空')
    }
    
    // 检查默认模型是否存在
    if (!this.MODELS[this.DEFAULT_MODEL]) {
      issues.push(`默认模型 ${this.DEFAULT_MODEL} 不存在`)
    }
    
    // 检查每个模型配置
    Object.keys(this.MODELS).forEach(key => {
      const model = this.MODELS[key]
      if (!model.api_url) {
        issues.push(`模型 ${key} 缺少 api_url`)
      }
      if (!model.name) {
        issues.push(`模型 ${key} 缺少 name`)
      }
    })
    
    if (issues.length > 0) {
      this.debugWarn('配置验证发现问题:', issues)
      return false
    }
    
    this.debugLog('视频配置验证通过')
    return true
  }
}

// 导出配置
module.exports = VIDEO_CONFIG 