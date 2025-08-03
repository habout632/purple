// 视频生成API配置文件
const VIDEO_CONFIG = {
  // API基础配置
  API_KEY: "b4d4aa9a-ed29-4f11-9a80-914404042765:d203f41e336e8ae8d5556c0bf02d7d41",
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
      max_duration: 10, // 最大时长（秒）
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

    // VEO3 Image/Text to Video
    "veo3": {
      api_url: "https://fal.run/fal-ai/veo3",
      name: "VEO3",
      display_name: "VEO3",
      description: "Google DeepMind最新视频生成模型，顶级质量支持音频",
      type: "multimodal_to_video",
      max_duration: 8, // 最大时长（秒）
      default_params: {
        prompt: "",
        aspect_ratio: "16:9",
        duration: 5,
        loop: false,
        guidance_scale: 3.0,
        num_inference_steps: 25
      },
      supported_params: [
        "image_url",
        "prompt",
        "aspect_ratio", 
        "duration",
        "loop",
        "guidance_scale",
        "num_inference_steps"
      ],
      features: [
        "顶级视频质量",
        "原生音频生成",
        "强大的提示词理解",
        "电影级视觉效果"
      ],
      cost_credits: 30
    }
  },

  // 默认模型
  DEFAULT_MODEL: "wan_2_2_5b",

  // 处理配置
  PROCESSING: {
    retry_count: 3,
    timeout: 300, // 视频生成超时时间（秒）
    poll_interval: 3000, // 轮询间隔（毫秒）
    max_poll_attempts: 100 // 最大轮询次数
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
    // 宠物动作类
    pet_actions: [
      "The pet moves naturally, tail wagging, eyes blinking softly",
      "The pet tilts head curiously, ears twitching, gentle breathing",  
      "The pet sits and looks around with alert, bright eyes",
      "The pet stretches and yawns, showing comfortable relaxation",
      "The pet plays happily, jumping and moving with joy"
    ],
    
    // 风格化动作
    styled_actions: {
      chef: "The pet chef waves paws, kitchen utensils float around, steam rises from cooking",
      doctor: "The pet doctor examines with stethoscope, medical tools glow softly",
      halloween: "Spooky Halloween atmosphere, mysterious fog swirls, pumpkins glow in background",
      dragon: "Majestic dragon pet breathes colorful mist, scales shimmer with magical light",
      ninja: "Ninja pet performs swift movements, throwing stars sparkle in moonlight",
      angel: "Angelic pet with glowing wings, divine light radiates peacefully around"
    },

    // 环境效果
    environment_effects: [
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

  // 生成基于风格的提示词
  generateStylePrompt(petStyle, motionType = 'natural') {
    const templates = this.PROMPT_TEMPLATES
    
    if (petStyle && templates.styled_actions[petStyle.style]) {
      return templates.styled_actions[petStyle.style]
    }
    
    // 返回通用动作提示词
    const generalPrompts = templates.pet_actions
    return generalPrompts[Math.floor(Math.random() * generalPrompts.length)]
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