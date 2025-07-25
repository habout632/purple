// 获取应用实例和配置
const app = getApp()
const API_CONFIG = require('../../config/api.js')
const { getInviteQrCode } = require('../../utils/invite.js')

Page({
  data: {
    step: 0, // 当前步骤：0-欢迎页面，1-选择发型，1.5-变化动画，2-展示结果
    userAvatar: '', // 用户上传的头像
    statusBarHeight: 0, // 状态栏高度
    
    // 模式相关
    isAutoMode: false, // 是否启用自动模式
    
    // 界面控制
    showPresetGroup: true, // 是否显示预设发型组（默认展开）
    showCustomGroup: false, // 是否显示自定义发型组
    
    selectedGender: null, // 选中的性别
    selectedHairLength: null, // 选中的发型长度
    selectedBangsType: null, // 选中的刘海类型
    selectedStyleType: null, // 选中的发型样式
    selectedHairColor: null, // 选中的发型颜色
    selectedDyeingType: null, // 选中的染发类型
    selectedHairStyle: null, // 选中的发型
    genderOptions: API_CONFIG.GENDER_OPTIONS, // 性别选项
    hairLengths: API_CONFIG.HAIR_LENGTHS, // 发型长度选项
    bangsTypes: API_CONFIG.BANGS_TYPES, // 刘海类型选项
    styleTypes: API_CONFIG.HAIR_STYLES_TYPES, // 发型样式选项
    hairColors: API_CONFIG.HAIR_COLORS, // 从配置文件获取颜色列表
    dyeingTypes: API_CONFIG.DYEING_TYPES, // 染发类型选项
    hairStyles: [], // 发型列表，根据性别动态加载
    trendyHairStyles: [], // 潮流时尚发型列表
    babyHairStyles: [], // 宝宝发型列表
    specialHairStyles: [], // 特殊发型列表
    resultImage: '', // 更换发型后的结果图
    isProcessing: false, // 是否正在处理
    progressWidth: 0, // 进度条宽度
    progressText: '准备中...', // 进度文本
    elapsedTime: '0.0', // 已用时间
    aiStartTime: null, // 用于记录AI处理开始时间
    transformStartTime: null, // 用于记录整个过程的开始时间
    aiProcessing: false, // AI是否正在处理
    aiCompleted: false, // AI是否已完成
    
    // AI分析相关
    aiAnalysisStep: 0, // AI分析步骤：0-未开始，1-正在分析，2-分析完成
    aiAnalysisContent: '', // AI分析的流式输出内容
    finalFluxPrompt: '', // 最终生成的 FLUX 提示词
    aiRecommendation: null, // AI推荐结果（用户友好的显示）
    showDetailedAnalysis: false, // 是否显示详细分析报告
    formattedAnalysisContent: '', // 格式化的分析内容
    
    // 五款推荐造型
    recommendedStyles: [], // 解析出的五款推荐造型
    currentStyleIndex: 0, // 当前选中的造型索引
    specialRecommendationIndex: 0, // 特别推荐的造型索引
    
    // 单图滑动切换相关数据
    sliderPosition: 0, // 滑块位置 (0-100)，0为before，100为after
    userInteracted: false, // 用户是否已交互
    autoSlideTimer: null, // 自动滑动定时器
    currentDemoImage: '/images/before.jpg', // 当前显示的图片
    currentImageType: 'before', // 当前图片类型：before/after
    currentImageLabel: '变身前', // 当前图片标签
    
    // 滚动相关
    scrollTop: 0, // AI分析内容滚动位置
    
    // LLM输出控制
    llmOutputStarted: false, // 标记LLM是否已开始输出
    
    userInviteCode: '', // 用户的邀请码
    inviteQRCodeUrl:'', // 用户邀请二维码
    inviterCode: '',     // 邀请人的邀请码
    userInfo: null,
    points: 0,
    generateCount: 0,
    
    // 登录相关 - 完全可选登录
    isLoggingIn: false, // 是否正在登录中
    isInviteSharing: false // 是否是邀请分享
  },

  onLoad() {
    // 页面加载时的初始化 - 直接进入人物造型设计
    wx.showLoading({
      title: '正在加载人物造型...',
      mask: true
    })
    
    // 检查API配置
    if (!API_CONFIG.FAL_AI.API_KEY) {
      API_CONFIG.debugWarn('AI API Key not configured, will use fallback mode')
    }
    
    // 获取系统信息，设置状态栏高度
    const systemInfo = wx.getSystemInfoSync()
    this.setData({
      step: 0,  // 从介绍页面开始
      statusBarHeight: systemInfo.statusBarHeight || 20
    })
    
    setTimeout(() => {
      wx.hideLoading()
    }, 1000)

    // 监听用户信息变化
    const updateUserInfo = () => {
      if (app.globalData.userInfo) {
        this.setData({
          userInfo: app.globalData.userInfo,
          points: app.globalData.points,
          generateCount: app.globalData.generateCount,
          inviteCode: app.globalData.inviteCode,
          userInviteCode: app.globalData.userInviteCode,
          inviteQRCodeUrl: app.globalData.inviteQRCodeUrl,
        })
      }
    }

    // 首次加载检查
    updateUserInfo()

    // 定时检查用户信息和积分更新
    this.userInfoTimer = setInterval(() => {
      updateUserInfo()
    }, 5000)
  },

  // 预加载demo展示图片
  preloadDemoImages() {
    const demoImages = ['/images/before.jpg', '/images/after.jpg']
    
    demoImages.forEach(imagePath => {
      wx.getImageInfo({
        src: imagePath,
        success: (res) => {
          API_CONFIG.debugLog(`Demo image loaded: ${imagePath}, size: ${res.width}x${res.height}`)
        },
        fail: (err) => {
          API_CONFIG.debugWarn(`Failed to load demo image: ${imagePath}`, err)
        }
      })
    })
  },

  // 处理导航栏返回按钮点击
  handleBackPress() {
    // 如果用户已经开始操作（有头像或选择了任何选项），弹出确认框
    if (this.data.userAvatar || this.data.selectedGender || this.data.step > 0) {
      wx.showModal({
        title: '确认退出',
        content: '返回后当前页面所有信息将会清空，确认要退出吗？',
        confirmText: '确认退出',
        cancelText: '继续设计',
        confirmColor: '#8b5cf6',
        success: (res) => {
          if (res.confirm) {
            // 用户确认退出，返回上一页
            wx.navigateBack({
              fail: () => {
                // 如果没有上一页，回到首页
                wx.redirectTo({
                  url: '/pages/index/index'
                })
              }
            })
          }
          // 如果用户取消，不做任何操作
        }
      })
    } else {
      // 如果用户还没开始任何操作，直接返回
      wx.navigateBack({
        fail: () => {
          wx.redirectTo({
            url: '/pages/index/index'
          })
        }
      })
    }
  },

  // 开始人物造型设计
  startHairstyleDesign() {
    // 直接弹出照片选择，无需登录检查
    this.uploadAvatar()
  },

  // 上传头像
  uploadAvatar() {
    wx.showActionSheet({
      itemList: ['从相册选择', '拍照'],
      success: (res) => {
        let sourceType = res.tapIndex === 0 ? ['album'] : ['camera']
        
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
          sourceType: sourceType,
      success: (res) => {
            wx.showLoading({
              title: '正在处理...',
              mask: true
            })
            
            setTimeout(() => {
        this.setData({
          userAvatar: res.tempFilePaths[0],
          step: 1
              })
              wx.hideLoading()
              wx.showToast({
                title: '图片上传成功',
                icon: 'success',
                duration: 1500
              })
            }, 800)
          },
          fail: () => {
            wx.showToast({
              title: '取消上传',
              icon: 'none'
            })
          }
        })
      }
    })
  },

  // 选择性别
  selectGender(e) {
    const genderId = e.currentTarget.dataset.id
    const selectedGender = this.data.genderOptions.find(gender => gender.id === genderId)
    
    // 根据性别加载对应的发型列表
    const hairStylesList = API_CONFIG.getHairStylesByGender(genderId)
    const trendyHairStylesList = API_CONFIG.getTrendyHairstylesByGender(genderId)
    const babyHairStylesList = API_CONFIG.getBabyHairstylesByGender(genderId)
    const specialHairStylesList = API_CONFIG.getSpecialHairstylesByGender(genderId)
    
    this.setData({
      selectedGender: selectedGender,
      hairStyles: hairStylesList,
      trendyHairStyles: trendyHairStylesList,
      babyHairStyles: babyHairStylesList,
      specialHairStyles: specialHairStylesList,
      selectedHairLength: null, // 重置长度选择
      selectedBangsType: null, // 重置刘海选择
      selectedStyleType: null, // 重置样式选择
      selectedHairColor: null, // 重置颜色选择
      selectedDyeingType: null, // 重置染发类型选择
      selectedHairStyle: null,  // 重置发型选择
      showPresetGroup: true, // 重置预设发型组状态（默认展开）
      showCustomGroup: false // 重置自定义发型组状态
    })

    // 提供触觉反馈
    wx.vibrateShort()
    
    wx.showToast({
      title: `已选择${selectedGender.name}发型`,
      icon: 'success',
      duration: 1200
    })
  },

  // 选择发型长度
  selectHairLength(e) {
    const lengthId = parseInt(e.currentTarget.dataset.id)
    const selectedLength = this.data.hairLengths.find(length => length.id === lengthId)
    
    this.setData({
      selectedHairLength: selectedLength
    })

    // 提供触觉反馈
    wx.vibrateShort()
    
    wx.showToast({
      title: `已选择${selectedLength.name}`,
      icon: 'success',
      duration: 1000
    })
  },

  // 选择刘海类型
  selectBangsType(e) {
    const bangsId = parseInt(e.currentTarget.dataset.id)
    const selectedBangs = this.data.bangsTypes.find(bangs => bangs.id === bangsId)
    
    this.setData({
      selectedBangsType: selectedBangs
    })

    // 提供触觉反馈
    wx.vibrateShort()
    
    wx.showToast({
      title: `已选择${selectedBangs.name}`,
      icon: 'success',
      duration: 1000
    })
  },

  // 选择发型样式
  selectStyleType(e) {
    const styleId = parseInt(e.currentTarget.dataset.id)
    const selectedStyle = this.data.styleTypes.find(style => style.id === styleId)
    
    this.setData({
      selectedStyleType: selectedStyle
    })

    // 提供触觉反馈
    wx.vibrateShort()
    
    wx.showToast({
      title: `已选择${selectedStyle.name}`,
      icon: 'success',
      duration: 1000
    })
  },

  // 选择发型颜色
  selectHairColor(e) {
    const colorId = parseInt(e.currentTarget.dataset.id)
    const selectedColor = this.data.hairColors.find(color => color.id === colorId)
    
    this.setData({
      selectedHairColor: selectedColor
    })

    // 提供触觉反馈
    wx.vibrateShort()
    
    wx.showToast({
      title: `已选择${selectedColor.name}`,
      icon: 'success',
      duration: 1000
    })
  },

  // 选择染发类型
  selectDyeingType(e) {
    const dyeingId = parseInt(e.currentTarget.dataset.id)
    const selectedDyeing = this.data.dyeingTypes.find(dyeing => dyeing.id === dyeingId)
    
    this.setData({
      selectedDyeingType: selectedDyeing
    })

    // 提供触觉反馈
    wx.vibrateShort()
    
    wx.showToast({
      title: `已选择${selectedDyeing.name}`,
      icon: 'success',
      duration: 1000
    })
  },

  // 切换预设发型组的展开/折叠状态
  togglePresetGroup() {
    this.setData({
      showPresetGroup: !this.data.showPresetGroup
    })

    // 提供触觉反馈
    wx.vibrateShort()
    
    if (this.data.showPresetGroup) {
      wx.showToast({
        title: '展开预设发型',
        icon: 'none',
        duration: 1000
      })
    }
  },

  // 切换自定义发型组的展开/折叠状态
  toggleCustomGroup() {
    this.setData({
      showCustomGroup: !this.data.showCustomGroup
    })

    // 提供触觉反馈
    wx.vibrateShort()
    
    if (this.data.showCustomGroup) {
      wx.showToast({
        title: '展开自定义选项',
        icon: 'none',
        duration: 1000
      })
    }
  },

  // 开始生成发型（新的入口方法）
  startGeneration() {
    if (this.data.isProcessing) {
      wx.showToast({
        title: '正在处理中，请稍候',
        icon: 'none'
      })
      return
    }

    // 检查用户是否登录以及积分是否足够（需要10积分）
    if (!this.data.userInfo) {
      // 用户未登录，提示登录获取免费积分
      wx.showModal({
        title: '需要登录体验',
        content: '🎁 登录即可获得免费积分！\n\n• 登录获得50免费积分\n• 生成人物造型需消耗10积分\n• 每次生成都是独特的AI魔法✨',
        confirmText: '立即登录',
        cancelText: '稍后再说',
        success: (res) => {
          if (res.confirm) {
            this.handleLogin()
          }
        }
      })
      return
    }

    if (this.data.points < 10) {
      // 用户已登录但积分不足
      wx.showModal({
        title: '积分不足',
        content: '🎭 生成人物造型需要10积分\n\n当前积分：' + this.data.points + '\n需要积分：10\n\n💡 你可以通过以下方式获得积分：\n• 邀请好友注册\n• 分享作品到朋友圈',
        confirmText: '知道了',
        showCancel: false
      })
      return
    }

    // 检查是否至少选择了性别
    if (!this.data.selectedGender) {
      wx.showToast({
        title: '请先选择发型类型',
        icon: 'none'
      })
      return
    }

    // 检查是否需要选择具体发型
    const hasSpecificStyle = this.data.selectedHairStyle
    const hasAnyCustomization = this.data.selectedHairLength || 
                                this.data.selectedBangsType || 
                                this.data.selectedStyleType || 
                                this.data.selectedHairColor || 
                                this.data.selectedDyeingType

    // 如果用户没有选择具体发型也没有任何定制选项，提示至少选择一个选项
    if (!hasSpecificStyle && !hasAnyCustomization) {
      wx.showToast({
        title: '请至少选择一个发型选项，或选择具体发型',
        icon: 'none',
        duration: 3000
      })
      return
    }

    // 确保有发型数据可用（即使用户没有选择具体发型）
    if (!this.data.hairStyles || this.data.hairStyles.length === 0) {
      const hairStylesList = API_CONFIG.getHairStylesByGender(this.data.selectedGender.id)
    this.setData({
        hairStyles: hairStylesList
    })
    }
    
    // 设置处理状态并开始生成
      this.setData({
      isProcessing: true,
        step: 1.5, // 进入变化动画阶段
        progressWidth: 0,
        progressText: '正在连接AI服务...'
      })
      
    // 提供触觉反馈
    wx.vibrateShort()
    
    wx.showToast({
      title: '开始AI魔法变身',
      icon: 'success',
      duration: 1500
    })

    // 延迟一下再进入变化动画步骤
    setTimeout(() => {
      this.startTransformationAnimation()
    }, 500)
  },

  // 选择发型
  selectHairStyle(e) {
    const styleId = parseInt(e.currentTarget.dataset.id)
    const selectedStyle = this.data.hairStyles.find(style => style.id === styleId)
    
    // 只设置选中状态，不直接开始生成
    this.setData({
      selectedHairStyle: selectedStyle
    })

    // 提供触觉反馈
    wx.vibrateShort()
    
    wx.showToast({
      title: `已选择${selectedStyle.name}`,
      icon: 'success',
      duration: 1000
    })
  },

  // 开始变化动画和进度模拟
  startTransformationAnimation() {
    // 重新设计进度步骤，前端动画和后台AI处理并行进行
    const progressSteps = [
      { width: 10, text: '🔍 正在分析用户图片特征...', delay: 600 },
      { width: 20, text: '👤 识别面部轮廓和比例...', delay: 700 },
      { width: 30, text: '🎨 解析选定的发型颜色...', delay: 600 },
      { width: 40, text: '💇‍♀️ 加载发型模板数据...', delay: 500 },
      { width: 50, text: '🤖 启动AI智能引擎...', delay: 800 },
      { width: 60, text: '⚡ AI正在理解发型需求...', delay: 900 },
      { width: 70, text: '🎭 生成个性化发型方案...', delay: 1000 },
      { width: 80, text: '✨ 调整发型与脸型匹配度...', delay: 800 },
      { width: 90, text: '🔧 精细优化发型细节...', delay: 700 }
    ]

    let currentStep = 0
    let startTime = Date.now()
    let aiProcessing = false // 标记AI是否正在处理
    let aiCompleted = false // 标记AI是否已完成

    // 记录整个过程的开始时间
    this.setData({
      transformStartTime: startTime,
      aiProcessing: false,
      aiCompleted: false
    })

    // 同时启动AI处理（并行处理）
    setTimeout(() => {
      this.generateResultWithAI()
    }, 1000) // 延迟1秒后开始AI处理，让动画先开始

    const updateProgress = () => {
      if (currentStep < progressSteps.length) {
        const step = progressSteps[currentStep]
        const elapsedTime = ((Date.now() - startTime) / 1000).toFixed(1)
        
        this.setData({
          progressWidth: step.width,
          progressText: step.text,
          elapsedTime: elapsedTime
        })

        currentStep++

        // 继续下一步动画
        setTimeout(() => {
          updateProgress()
        }, step.delay)
      } else {
        // 前端动画完成（90%），检查AI是否完成
        this.checkAICompletion()
      }
    }

    // 开始进度动画
    updateProgress()
  },

  // 检查AI完成状态
  checkAICompletion() {
    const checkInterval = setInterval(() => {
      const elapsedTime = ((Date.now() - this.data.transformStartTime) / 1000).toFixed(1)
      this.setData({
        elapsedTime: elapsedTime
      })

      if (this.data.aiCompleted) {
        // AI已完成，直接跳到100%
        clearInterval(checkInterval)
        this.setData({
          progressWidth: 100,
          progressText: '🎉 魔法变身大功告成！'
        })
        
        // 短暂延迟后显示结果
        setTimeout(() => {
          this.setData({
            step: 2,
            isProcessing: false,
            transformStartTime: null
          })
        }, 500)
      } else if (this.data.aiProcessing) {
        // AI正在处理，显示相应状态
        if (this.data.progressWidth < 95) {
          this.setData({
            progressWidth: Math.min(95, this.data.progressWidth + 1),
            progressText: '🔮 AI魔法师正在施展终极变身术...'
          })
        }
      } else {
        // AI还未开始或出错，继续等待
        this.setData({
          progressText: '⏳ 等待AI魔法师准备就绪...'
        })
      }
    }, 200) // 每200ms检查一次
  },

  // 使用 fal.ai API 生成结果图
  async generateResultWithAI() {
    // 标记AI开始处理
    this.setData({
      aiProcessing: true
    })

    // 检查API配置
    if (!API_CONFIG.FAL_AI.API_KEY) {
      wx.showToast({
        title: 'AI服务暂不可用',
        icon: 'none',
        duration: 2000
      })
      this.generateResultWithCanvas()
      return
    }

    try {
      // 首先将图片转换为base64
      const imageBase64 = await this.convertImageToBase64(this.data.userAvatar)
      
      // 根据模式选择提示词
      let dynamicPrompt
      if (this.data.isAutoMode && this.data.finalFluxPrompt) {
        // 自动模式：使用AI分析生成的提示词
        dynamicPrompt = this.data.finalFluxPrompt
        API_CONFIG.debugLog('=== 自动模式提示词检查 ===')
        API_CONFIG.debugLog('finalFluxPrompt:', this.data.finalFluxPrompt)
        API_CONFIG.debugLog('最终使用的提示词:', dynamicPrompt)
        API_CONFIG.debugLog('==============================')
      } else {
        // 自由探索模式：根据是否选择了具体发型来决定生成方式
        if (this.data.selectedHairStyle) {
          // 用户选择了具体发型，使用传统的生成方法
          dynamicPrompt = API_CONFIG.generatePrompt(this.data.selectedHairStyle, this.data.selectedHairColor, this.data.selectedHairLength, this.data.selectedBangsType, this.data.selectedStyleType, this.data.selectedDyeingType)
          API_CONFIG.debugLog('使用具体发型的提示词:', dynamicPrompt)
        } else {
          // 用户没有选择具体发型，但选择了其他定制选项，使用自定义生成方法
          dynamicPrompt = API_CONFIG.generateCustomPrompt(this.data.selectedHairColor, this.data.selectedHairLength, this.data.selectedBangsType, this.data.selectedStyleType, this.data.selectedDyeingType)
          API_CONFIG.debugLog('使用自定义特征的提示词:', dynamicPrompt)
        }
      }
      
      // 打印调试信息
      API_CONFIG.debugLog('=== AI 请求调试信息 ===')
      API_CONFIG.debugLog('当前模式:', this.data.isAutoMode ? 'AI自动模式' : '自由探索模式')
      
      if (this.data.isAutoMode) {
        API_CONFIG.debugLog('AI分析推荐:', this.data.aiRecommendation)
      } else {
        API_CONFIG.debugLog('选择的发型:', this.data.selectedHairStyle?.name || '未选择')
        API_CONFIG.debugLog('选择的长度:', this.data.selectedHairLength?.name || '未选择')
        API_CONFIG.debugLog('选择的刘海:', this.data.selectedBangsType?.name || '未选择')
        API_CONFIG.debugLog('选择的样式:', this.data.selectedStyleType?.name || '未选择')
        API_CONFIG.debugLog('选择的颜色:', this.data.selectedHairColor?.name || '未选择')
        API_CONFIG.debugLog('选择的染发类型:', this.data.selectedDyeingType?.name || '未选择')
        
        // 显示提示词生成策略
        if (this.data.selectedHairStyle) {
          API_CONFIG.debugLog('📍 提示词生成策略: 基于具体发型模板 + 用户定制选项')
        } else {
          API_CONFIG.debugLog('📍 提示词生成策略: 纯用户定制选项（无具体发型约束）')
        }
      }
      
      API_CONFIG.debugLog('动态生成的提示词:', dynamicPrompt)
      API_CONFIG.debugLog('图片Base64长度:', imageBase64.length)
      API_CONFIG.debugLog('========================')
      
      // 获取当前选择的发型（用于判断是否使用LORA模型）
      let currentHairStyle = null
      if (this.data.selectedHairStyle) {
        currentHairStyle = this.data.selectedHairStyle
      } else if (this.data.isAutoMode && this.data.recommendedStyles && this.data.recommendedStyles[this.data.currentStyleIndex]) {
        // 在AI模式下，从推荐样式中获取对应的发型信息
        const recommendedStyle = this.data.recommendedStyles[this.data.currentStyleIndex]
        if (recommendedStyle.fluxPrompt) {
          // 如果推荐样式包含栗子头相关的提示词，标记为使用LORA
          if (recommendedStyle.fluxPrompt.includes('rounded dome shape') || 
              recommendedStyle.fluxPrompt.includes('chestnut-like silhouette') ||
              recommendedStyle.name === '栗子头') {
            currentHairStyle = { useLora: true, name: '栗子头' }
          }
        }
      }

      // 使用新的API配置生成方法
      const { apiConfig, requestData } = API_CONFIG.generateHairStyleRequest(
        imageBase64, 
        dynamicPrompt, 
        currentHairStyle
      )

      // 添加随机种子
      requestData.seed = Math.floor(Math.random() * 2147483647)

      // 最终API调用前的汇总日志
      API_CONFIG.debugLog('🚀 === 即将发起 API 调用 ===')
      API_CONFIG.debugLog('最终确认 - 使用模型:', apiConfig.modelType)
      API_CONFIG.debugLog('最终确认 - API端点:', apiConfig.baseUrl)
      API_CONFIG.debugLog('最终确认 - 是否LORA:', apiConfig.useLora)
      API_CONFIG.debugLog('最终确认 - 发型名称:', currentHairStyle?.name || '未指定')
      API_CONFIG.debugLog('最终确认 - 提示词:', requestData.prompt)
      API_CONFIG.debugLog('最终确认 - 随机种子:', requestData.seed)
      
      if (apiConfig.useLora) {
        API_CONFIG.debugLog('🎯 栗子头 LORA 模型最终确认:')
        API_CONFIG.debugLog('  - 即将使用 flux kontext dev + lora')
        API_CONFIG.debugLog('  - 期望获得更精准的栗子头效果')
        API_CONFIG.debugLog('  - LORA文件已配置:', !!requestData.diffusers_lora_file)
      }
      API_CONFIG.debugLog('===============================')

      const response = await this.callFalAI(requestData, apiConfig)
      
      if (response.success) {
        if (response.data.images && response.data.images.length > 0) {
          // LORA 模型成功响应的特殊日志
          if (apiConfig.useLora) {
            API_CONFIG.debugLog('🎉 === 栗子头 LORA 模型生成成功！===')
            API_CONFIG.debugLog('🔥 LORA模型成功生成栗子头发型')
            API_CONFIG.debugLog('生成的图片URL:', response.data.images[0].url)
            API_CONFIG.debugLog('图片数量:', response.data.images.length)
            API_CONFIG.debugLog('发型效果:', '栗子头专业效果')
            API_CONFIG.debugLog('模型优势:', '使用微调LORA模型，效果更精准')
            API_CONFIG.debugLog('=====================================')
          }
          // 调用消耗积分接口
          app.consumePoints(10, '生成AI发型')
            .then(data => {
              // 更新页面显示的积分
              this.setData({
                points: data.remainingPoints
              })
            })
            .catch(err => {
              console.error('消耗积分失败：', err)
            })

          // AI生成成功
          this.setData({
            resultImage: response.data.images[0].url,
            aiCompleted: true,
            aiProcessing: false
          })
          
          wx.showToast({
            title: '✨ AI魔法完成！',
            icon: 'success',
            duration: 2000
          })
        } else {
          // 返回格式异常，使用Canvas fallback
          API_CONFIG.debugWarn('Unexpected API response format:', response.data)
          this.generateResultWithCanvas()
        }
      } else {
        // API调用失败，显示错误信息并使用Canvas fallback
        API_CONFIG.debugError('❌ AI API failed:', response.error)
        
        // LORA 模型调用失败的特殊错误日志
        if (apiConfig.useLora) {
          API_CONFIG.debugError('💥 === 栗子头 LORA 模型调用失败 ===')
          API_CONFIG.debugError('🔥 LORA模型调用失败详情:')
          API_CONFIG.debugError('  - 失败的发型:', currentHairStyle?.name || '栗子头')
          API_CONFIG.debugError('  - 失败的端点:', apiConfig.baseUrl)
          API_CONFIG.debugError('  - 错误信息:', response.error)
          API_CONFIG.debugError('  - 可能原因: LORA文件问题、网络问题或API限制')
          API_CONFIG.debugError('  - 建议操作: 将自动回退到标准模型')
          API_CONFIG.debugError('========================================')
          
          wx.showToast({
            title: 'LORA模型繁忙，使用预览模式',
            icon: 'none',
            duration: 2000
          })
        } else {
        wx.showToast({
          title: 'AI服务繁忙，使用预览模式',
          icon: 'none',
          duration: 2000
        })
        }
        
        this.generateResultWithCanvas()
      }
    } catch (error) {
      API_CONFIG.debugError('❌ AI generation error:', error)
      
      // LORA 模型异常的特殊错误日志
      if (apiConfig && apiConfig.useLora) {
        API_CONFIG.debugError('💥 === 栗子头 LORA 模型异常 ===')
        API_CONFIG.debugError('🔥 LORA模型异常详情:')
        API_CONFIG.debugError('  - 异常的发型:', currentHairStyle?.name || '栗子头')
        API_CONFIG.debugError('  - 异常类型:', error.name || 'Unknown')
        API_CONFIG.debugError('  - 异常信息:', error.message || error)
        API_CONFIG.debugError('  - 建议操作: 检查网络连接和LORA配置')
        API_CONFIG.debugError('=====================================')
        
        wx.showToast({
          title: 'LORA模型网络异常，使用预览模式',
          icon: 'none',
          duration: 2000
        })
      } else {
      wx.showToast({
        title: '网络不稳定，使用预览模式',
        icon: 'none',
        duration: 2000
      })
      }
      
      this.generateResultWithCanvas()
    }
  },

  // 调用 fal.ai API
  callFalAI(requestData, apiConfig = null) {
    // 如果没有提供apiConfig，使用默认配置
    if (!apiConfig) {
      apiConfig = {
        baseUrl: API_CONFIG.FAL_AI.BASE_URL,
        useLora: false,
        modelType: 'flux-kontext-pro'
      }
    }

    // 详细的API调用前日志
    const startTime = Date.now()
    API_CONFIG.debugLog('🌐 === 开始 API 调用 ===')
    API_CONFIG.debugLog('调用时间:', new Date().toLocaleString())
    API_CONFIG.debugLog('模型类型:', apiConfig.modelType)
    API_CONFIG.debugLog('API端点:', apiConfig.baseUrl)
    API_CONFIG.debugLog('是否使用LORA:', apiConfig.useLora)
    
    if (apiConfig.useLora) {
      API_CONFIG.debugLog('🔥 LORA模型调用详情:')
      API_CONFIG.debugLog('  - loras 参数:', requestData.loras ? '已配置' : '未配置')
      if (requestData.loras && Array.isArray(requestData.loras)) {
        API_CONFIG.debugLog('  - loras 数组长度:', requestData.loras.length)
        requestData.loras.forEach((lora, index) => {
          API_CONFIG.debugLog(`  - LoRA ${index + 1}: path=${lora.path.substring(0, 50)}..., scale=${lora.scale}`)
        })
      }
      API_CONFIG.debugLog('  - LORA 参数格式验证:', requestData.loras ? '✅ 正确格式' : '❌ 格式错误')
    }
    
    API_CONFIG.debugLog('📤 请求详情:')
    API_CONFIG.debugLog('  - 请求方法: POST')
    API_CONFIG.debugLog('  - 超时时间:', API_CONFIG.FAL_AI.TIMEOUT + 'ms')
    API_CONFIG.debugLog('  - 请求头: Authorization, Content-Type, User-Agent')
    API_CONFIG.debugLog('  - 提示词:', requestData.prompt?.substring(0, 100) + '...')
    API_CONFIG.debugLog('  - 图片数据大小:', requestData.image_url?.length + ' 字符')
    API_CONFIG.debugLog('  - 其他参数:', {
      guidance_scale: requestData.guidance_scale,
      safety_tolerance: requestData.safety_tolerance,
      output_format: requestData.output_format,
      sync_mode: requestData.sync_mode,
      seed: requestData.seed
    })

    return new Promise((resolve) => {
      wx.request({
        url: apiConfig.baseUrl,
        method: 'POST',
        header: {
          'Authorization': `Key ${API_CONFIG.FAL_AI.API_KEY}`,
          'Content-Type': 'application/json',
          'User-Agent': 'WeChatMiniProgram/1.0'
        },
        data: requestData,
        timeout: API_CONFIG.FAL_AI.TIMEOUT,
        success: (res) => {
          const endTime = Date.now()
          const duration = endTime - startTime
          
          API_CONFIG.debugLog('📥 === API 响应成功 ===')
          API_CONFIG.debugLog('响应时间:', new Date().toLocaleString())
          API_CONFIG.debugLog('调用耗时:', duration + 'ms')
          API_CONFIG.debugLog('状态码:', res.statusCode)
          API_CONFIG.debugLog('使用的模型:', apiConfig.modelType)
          API_CONFIG.debugLog('API端点:', apiConfig.baseUrl)
          
          if (apiConfig.useLora) {
            API_CONFIG.debugLog('🎯 === FLUX KONTEXT LORA 响应成功 ===')
            API_CONFIG.debugLog('  - 🚀 LORA模型调用成功！')
            API_CONFIG.debugLog('  - 💥 栗子头发型生成完成')
            API_CONFIG.debugLog('  - 📊 响应数据类型:', typeof res.data)
            if (res.data && res.data.images) {
              API_CONFIG.debugLog('  - 🎨 生成图片数量:', res.data.images.length)
              API_CONFIG.debugLog('  - 🖼️ 首张图片URL前缀:', res.data.images[0]?.url?.substring(0, 50) + '...')
              API_CONFIG.debugLog('  - ✨ LORA特化效果:', '栗子头造型已应用')
            }
            API_CONFIG.debugLog('  - 🔥 LORA处理状态: 完美成功')
            API_CONFIG.debugLog('==========================================')
          }
          
          API_CONFIG.debugLog('完整响应数据:', res.data)
          
          if (res.statusCode === 200) {
            API_CONFIG.debugLog('✅ API调用成功完成')
            resolve({
              success: true,
              data: res.data
            })
          } else {
            API_CONFIG.debugError('❌ API响应状态异常:')
            API_CONFIG.debugError('状态码:', res.statusCode)
            API_CONFIG.debugError('错误详情:', res.data)
            
            if (apiConfig.useLora) {
              API_CONFIG.debugError('🔥 === FLUX KONTEXT LORA HTTP错误诊断 ===')
              API_CONFIG.debugError('  - ❌ LORA API调用返回错误状态')
              API_CONFIG.debugError('  - 📊 HTTP状态码:', res.statusCode)
              if (res.statusCode === 401) {
                API_CONFIG.debugError('  - 🚨 401错误: API Key无效或权限不足')
                API_CONFIG.debugError('  - 💡 建议: 检查API Key配置和LORA模型访问权限')
              } else if (res.statusCode === 400) {
                API_CONFIG.debugError('  - 🚨 400错误: 请求参数错误')
                API_CONFIG.debugError('  - 💡 建议: 检查loras参数格式是否正确')
              } else if (res.statusCode === 429) {
                API_CONFIG.debugError('  - 🚨 429错误: API调用频率超限')
                API_CONFIG.debugError('  - 💡 建议: 稍后重试或升级API配额')
              }
              API_CONFIG.debugError('  - 🔄 建议: 尝试使用标准flux模型作为备选方案')
              API_CONFIG.debugError('============================================')
            }
            
            resolve({
              success: false,
              error: `HTTP ${res.statusCode}: ${res.data?.detail || res.data?.message || 'Unknown error'}`
            })
          }
        },
        fail: (err) => {
          const endTime = Date.now()
          const duration = endTime - startTime
          
          API_CONFIG.debugError('💥 === API 调用失败 ===')
          API_CONFIG.debugError('失败时间:', new Date().toLocaleString())
          API_CONFIG.debugError('调用耗时:', duration + 'ms')
          API_CONFIG.debugError('失败的模型:', apiConfig.modelType)
          API_CONFIG.debugError('失败的端点:', apiConfig.baseUrl)
          API_CONFIG.debugError('是否LORA调用:', apiConfig.useLora)
          API_CONFIG.debugError('错误详情:', err)
          
          if (apiConfig.useLora) {
            API_CONFIG.debugError('🔥 === FLUX KONTEXT LORA 调用失败诊断 ===')
            API_CONFIG.debugError('  - ❌ 栗子头发型生成失败')
            API_CONFIG.debugError('  - 🔍 失败原因分析:')
            API_CONFIG.debugError('    1. LORA模型文件URL无效或不可访问')
            API_CONFIG.debugError('    2. API Key权限不足或配额耗尽')
            API_CONFIG.debugError('    3. loras参数格式错误')
            API_CONFIG.debugError('    4. 网络连接问题或超时')
            API_CONFIG.debugError('  - 🛠️ 建议排查步骤:')
            API_CONFIG.debugError('    1. 验证LORA文件URL有效性')
            API_CONFIG.debugError('    2. 检查API Key和配额状态')
            API_CONFIG.debugError('    3. 确认loras参数格式正确')
            API_CONFIG.debugError('  - 📍 失败端点:', apiConfig.baseUrl)
            API_CONFIG.debugError('  - 🚨 建议回退到标准flux模型')
            API_CONFIG.debugError('=============================================')
          }
          
          resolve({
            success: false,
            error: err.errMsg || 'Network error'
          })
        }
      })
    })
  },

  // 将图片转换为base64格式
  convertImageToBase64(imagePath) {
    return new Promise((resolve, reject) => {
      wx.getFileSystemManager().readFile({
        filePath: imagePath,
        encoding: 'base64',
        success: (res) => {
          // 检测图片格式
          let mimeType = 'image/jpeg'
          
          if (imagePath.toLowerCase().includes('.png')) {
            mimeType = 'image/png'
          } else if (imagePath.toLowerCase().includes('.webp')) {
            mimeType = 'image/webp'
          }
          
          const base64Data = `data:${mimeType};base64,${res.data}`
          resolve(base64Data)
        },
        fail: (err) => {
          API_CONFIG.debugError('Failed to convert image to base64:', err)
          reject(err)
        }
      })
    })
  },

  // Canvas fallback方法（当AI API不可用时）
  generateResultWithCanvas() {
    // 标记AI开始处理
    this.setData({
      aiProcessing: true
    })

    wx.showToast({
      title: '使用本地预览模式',
      icon: 'none',
      duration: 2000
    })

    // 使用Canvas生成合成图像
    const ctx = wx.createCanvasContext('resultCanvas', this)
    
    // 先绘制用户头像
    ctx.drawImage(this.data.userAvatar, 0, 0, 300, 300)
    
    // 再绘制发型参考图（如果有的话）
    if (this.data.selectedHairStyle && this.data.selectedHairStyle.image) {
      ctx.globalAlpha = 0.3 // 设置透明度以显示叠加效果
      ctx.drawImage(this.data.selectedHairStyle.image, 0, 0, 300, 300)
      ctx.globalAlpha = 1.0 // 恢复透明度
    }
    
    ctx.draw(false, () => {
      setTimeout(() => {
        wx.canvasToTempFilePath({
          canvasId: 'resultCanvas',
          success: (res) => {
            // Canvas生成成功
            this.setData({
              resultImage: res.tempFilePath,
              aiCompleted: true,
              aiProcessing: false
            })
            wx.showToast({
              title: '预览生成完成',
              icon: 'success'
            })
          },
          fail: () => {
            // 如果Canvas也失败，直接使用原图
            this.setData({
              resultImage: this.data.userAvatar,
              aiCompleted: true,
              aiProcessing: false
            })
            wx.showToast({
              title: '使用原图预览',
              icon: 'none'
            })
          }
        }, this)
      }, 1500) // 模拟一些处理时间
    })
  },

  // 重新生成结果
  regenerateResult() {
    if (this.data.isProcessing) {
      wx.showToast({
        title: '请等待当前处理完成',
        icon: 'none'
      })
      return
    }

    // 检查用户是否登录以及积分是否足够（需要10积分）
    if (!this.data.userInfo) {
      // 用户未登录，提示登录获取免费积分
      wx.showModal({
        title: '需要登录体验',
        content: '🎁 登录即可获得免费积分！\n\n• 登录获得50免费积分\n• 重新生成人物造型需消耗10积分\n• 每次生成都是独特的AI魔法✨',
        confirmText: '立即登录',
        cancelText: '稍后再说',
        success: (res) => {
          if (res.confirm) {
            this.handleLogin()
          }
        }
      })
      return
    }

    if (this.data.points < 10) {
      // 用户已登录但积分不足
      wx.showModal({
        title: '积分不足',
        content: '🎭 重新生成人物造型需要10积分\n\n当前积分：' + this.data.points + '\n需要积分：10\n\n💡 你可以通过以下方式获得积分：\n• 邀请好友注册\n• 分享作品到朋友圈',
        confirmText: '知道了',
        showCancel: false
      })
      return
    }

    wx.showModal({
      title: '重新生成',
      content: '将使用相同的发型和颜色重新生成，确定继续吗？',
      confirmText: '重新生成',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          // 重置进度状态
          this.setData({
            step: 1.5, // 回到动画阶段
            isProcessing: true,
            progressWidth: 0,
            progressText: '正在重新生成...',
            elapsedTime: '0.0',
            resultImage: '', // 清空之前的结果
            transformStartTime: null, // 重置时间记录
            aiStartTime: null, // 重置AI时间记录
            aiProcessing: false, // 重置AI处理状态
            aiCompleted: false // 重置AI完成状态
          })

          // 提供触觉反馈
          wx.vibrateShort()
          
          wx.showToast({
            title: '开始重新生成',
            icon: 'success',
            duration: 1500
          })

          // 延迟一下再开始动画
          setTimeout(() => {
            this.startTransformationAnimation()
          }, 500)
        }
      }
    })
  },

  // 重新选择发型
  reSelect() {
    if (this.data.isProcessing) {
      wx.showToast({
        title: '请等待当前处理完成',
        icon: 'none'
      })
      return
    }

    wx.showModal({
      title: '重新选择',
      content: '确定要重新选择发型吗？',
      confirmText: '确定',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          this.setData({
            step: 1,
            selectedGender: null,
            selectedHairLength: null,
            selectedBangsType: null,
            selectedStyleType: null,
            selectedHairColor: null,
            selectedDyeingType: null,
            selectedHairStyle: null,
            hairStyles: [],
            trendyHairStyles: [],
            babyHairStyles: [],
            specialHairStyles: [],
            resultImage: '',
            isProcessing: false,
            progressWidth: 0,
            progressText: '准备中...',
            elapsedTime: '0.0',
            transformStartTime: null, // 重置时间记录
            aiStartTime: null, // 重置AI时间记录
            aiProcessing: false, // 重置AI处理状态
            aiCompleted: false, // 重置AI完成状态
            showPresetGroup: true, // 重置预设发型组状态（默认展开）
            showCustomGroup: false // 重置自定义发型组状态
          })
          wx.showToast({
            title: '已重置',
            icon: 'success'
          })
        }
      }
    })
  },

  // 保存结果到相册
  saveResult() {
    if (!this.data.resultImage) {
      wx.showToast({
        title: '没有可保存的图片',
        icon: 'none'
      })
      return
    }

    wx.showLoading({
      title: '正在保存...',
      mask: true
    })

    // 如果是网络图片，先下载到本地
    if (this.data.resultImage.startsWith('http')) {
      wx.downloadFile({
        url: this.data.resultImage,
        success: (res) => {
          if (res.statusCode === 200) {
            this.saveImageToAlbum(res.tempFilePath)
          } else {
            wx.hideLoading()
            wx.showToast({
              title: '下载图片失败',
              icon: 'none'
            })
          }
        },
        fail: () => {
          wx.hideLoading()
          wx.showToast({
            title: '下载图片失败',
            icon: 'none'
          })
        }
      })
    } else {
      this.saveImageToAlbum(this.data.resultImage)
    }
  },

  // 保存图片到相册
  saveImageToAlbum(filePath) {
    wx.saveImageToPhotosAlbum({
      filePath: filePath,
      success: () => {
        wx.hideLoading()
        wx.showToast({
          title: '保存成功',
          icon: 'success',
          duration: 2000
        })
      },
      fail: (err) => {
        wx.hideLoading()
        if (err.errMsg.includes('auth')) {
          wx.showModal({
            title: '需要授权',
            content: '需要授权访问相册才能保存照片',
            confirmText: '去授权',
            success: (res) => {
              if (res.confirm) {
                wx.openSetting()
              }
            }
          })
        } else {
          wx.showToast({
            title: '保存失败',
            icon: 'none'
          })
        }
      }
    })
  },

  // 分享结果
  shareResult() {
    if (!this.data.resultImage) {
      wx.showToast({
        title: '没有可分享的图片',
        icon: 'none'
      })
      return
    }

    // 显示分享操作菜单
    wx.showActionSheet({
      itemList: ['分享给微信好友', '生成分享图片'],
      success: (res) => {
        if (res.tapIndex === 0) {
          // 分享给微信好友
          this.shareToFriend()
        } else if (res.tapIndex === 1) {
          // 生成分享图片
          this.generateShareImage()
        }
      },
      fail: () => {
        // 用户取消了操作
      }
    })
  },

  // 分享给微信好友
  shareToFriend() {
    if (!this.data.resultImage) {
      wx.showToast({
        title: '没有可分享的图片',
        icon: 'none'
      })
      return
    }

    // 微信小程序不支持主动调用分享，需要引导用户使用右上角分享
    wx.showModal({
      title: '分享你的AI新造型',
      content: '点击右上角的【···】按钮，选择【发送给朋友】即可分享你的AI造型效果给好友！',
      showCancel: true,
      cancelText: '取消',
      confirmText: '知道了',
      success: (res) => {
        if (res.confirm) {
          // 确保分享菜单开启，并设置分享内容
          wx.showShareMenu({
            withShareTicket: true,
            menus: ['shareAppMessage', 'shareTimeline']
          })
          
          // 给用户一个视觉提示，指向右上角
          wx.showToast({
            title: '请点击右上角【···】分享',
            icon: 'none',
            duration: 3000
          })
        }
      }
    })
  },

  // 生成分享图片
  generateShareImage() {
    if (!this.data.resultImage) {
      wx.showToast({
        title: '没有可分享的图片',
        icon: 'none'
      })
      return
    }

    wx.showLoading({
      title: '正在生成分享图...',
      mask: true
    })

    console.log(`🖼️ 开始生成分享图片，原图URL: ${this.data.resultImage}`)
    
    // 先进行图片预处理验证
    this.preprocessImage(this.data.resultImage)
      .then(validImagePath => {
        console.log(`✅ 图片预处理成功: ${validImagePath}`)
        
    // 如果是网络图片，先下载到本地
        if (validImagePath.startsWith('http')) {
          return this.downloadImageWithRetry(validImagePath, 3)
        } else {
          console.log(`📁 使用本地图片: ${validImagePath}`)
          return Promise.resolve(validImagePath)
        }
      })
      .then(localPath => {
        console.log(`✅ 图片准备完成，本地路径: ${localPath}`)
        this.createShareCanvas(localPath)
      })
      .catch(error => {
        console.error('❌ 图片处理失败:', error)
        wx.hideLoading()
        
        // 检查是否是域名配置问题
        if (error.message && error.message.includes('domain list')) {
          wx.showModal({
            title: '域名配置问题',
            content: `图片下载失败，这是因为微信小程序的域名配置问题。\n\n需要在微信小程序后台的"开发设置"中配置以下域名：\n• request合法域名：v3.fal.media\n• downloadFile合法域名：v3.fal.media\n\n您可以选择：`,
            confirmText: '重新生成',
            cancelText: '分享邀请码',
            success: (res) => {
              if (res.confirm) {
                // 重新生成发型
                this.generateResultWithAI()
              } else if (res.cancel) {
                // 分享邀请码
                this.triggerShare()
              }
            }
          })
        } else {
          // 显示错误详情和备用方案
          wx.showModal({
            title: '图片处理失败',
            content: `处理图片时出错: ${error.message || '未知错误'}\n\n您可以选择：\n1. 重试处理\n2. 分享邀请码`,
            confirmText: '重试',
            cancelText: '分享邀请码',
            success: (res) => {
              if (res.confirm) {
                // 重试处理
                this.generateShareImage()
              } else if (res.cancel) {
                // 分享邀请码
                this.triggerShare()
              }
            }
          })
        }
      })
  },

  // 带重试机制的图片下载
  downloadImageWithRetry(url, retryCount = 3) {
    return new Promise((resolve, reject) => {
      const attemptDownload = (attempt) => {
        console.log(`📥 尝试下载图片 (第${attempt}次尝试): ${url}`)
        
      wx.downloadFile({
          url: url,
          header: {
            'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15'
          },
        success: (res) => {
            console.log(`📋 下载响应状态: ${res.statusCode}`)
            
          if (res.statusCode === 200) {
              // 验证下载的图片是否有效
              wx.getImageInfo({
                src: res.tempFilePath,
                success: (imageInfo) => {
                  console.log(`✅ 图片验证成功: ${imageInfo.width}x${imageInfo.height}`)
                  resolve(res.tempFilePath)
                },
                fail: (imageError) => {
                  console.error(`❌ 图片验证失败:`, imageError)
                  if (attempt < retryCount) {
                    console.log(`🔄 图片验证失败，准备重试 (${attempt + 1}/${retryCount})`)
                    setTimeout(() => attemptDownload(attempt + 1), 1000 * attempt)
          } else {
                    reject(new Error(`图片验证失败: ${imageError.errMsg}`))
                  }
                }
              })
            } else {
              console.error(`❌ 下载失败，状态码: ${res.statusCode}`)
              if (attempt < retryCount) {
                console.log(`🔄 下载失败，准备重试 (${attempt + 1}/${retryCount})`)
                setTimeout(() => attemptDownload(attempt + 1), 1000 * attempt)
              } else {
                reject(new Error(`下载失败，状态码: ${res.statusCode}`))
              }
          }
        },
          fail: (downloadError) => {
            console.error(`❌ 下载请求失败:`, downloadError)
            
            // 检查是否是域名配置问题
            if (downloadError.errMsg && downloadError.errMsg.includes('domain list')) {
              console.error(`🚨 域名配置问题: ${downloadError.errMsg}`)
              reject(new Error(`域名配置问题: 请在微信小程序后台的"开发设置"中，将 ${this.extractDomainFromUrl(url)} 添加到 downloadFile 合法域名列表中`))
              return
            }
            
            if (attempt < retryCount) {
              console.log(`🔄 下载请求失败，准备重试 (${attempt + 1}/${retryCount})`)
              setTimeout(() => attemptDownload(attempt + 1), 1000 * attempt)
            } else {
              reject(new Error(`下载请求失败: ${downloadError.errMsg}`))
            }
          }
        })
      }
      
      attemptDownload(1)
    })
  },

  // 从URL中提取域名
  extractDomainFromUrl(url) {
    try {
      const matches = url.match(/^https?:\/\/([^\/?#]+)(?:[\/?#]|$)/i)
      return matches ? matches[1] : url
    } catch (error) {
      return url
    }
  },



  // 图片预处理和优化
  preprocessImage(imagePath) {
    return new Promise((resolve, reject) => {
      // 如果是本地图片，直接返回
      if (!imagePath.startsWith('http')) {
        resolve(imagePath)
        return
      }

      // 检查是否是已知的可信域名（fal.ai），跳过验证直接返回
      const trustedDomains = ['fal.media', 'v3.fal.media', 'storage.googleapis.com']
      const isTrustedDomain = trustedDomains.some(domain => imagePath.includes(domain))
      
      if (isTrustedDomain) {
        console.log(`📋 跳过可信域名验证: ${imagePath}`)
        resolve(imagePath)
        return
      }

      // 对于其他域名，尝试进行HEAD请求验证
      wx.request({
        url: imagePath,
        method: 'HEAD',
        success: (res) => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(imagePath)
          } else {
            console.warn(`⚠️ 图片HEAD请求失败，状态码: ${res.statusCode}，但继续尝试使用`)
            resolve(imagePath) // 即使HEAD失败，也尝试使用该URL
          }
        },
        fail: (error) => {
          console.warn(`⚠️ 图片URL验证失败: ${error.errMsg}，但继续尝试使用`)
          // 如果是域名配置问题，不要直接拒绝，而是尝试继续使用
          if (error.errMsg && error.errMsg.includes('domain list')) {
            console.log(`📋 域名配置问题，跳过验证继续使用: ${imagePath}`)
            resolve(imagePath)
          } else {
            resolve(imagePath) // 其他错误也尝试继续使用
          }
        }
      })
    })
  },

  // 创建分享画布
  createShareCanvas(imagePath) {
    // 首先获取图片信息以计算宽高比
    wx.getImageInfo({
      src: imagePath,
      success: (imageInfo) => {
        // 直接使用带小程序二维码的分享画布（不再区分是否有邀请码）
        this.drawShareCanvasWithQRCode(imagePath, imageInfo)
      },
      fail: () => {
        // 如果获取图片信息失败，使用默认尺寸
        const defaultImageInfo = { width: 500, height: 500 }
        this.drawShareCanvasWithQRCode(imagePath, defaultImageInfo)
      }
    })
  },

  // 根据图片信息绘制分享画布
  // drawShareCanvasWithImageInfo(imagePath, imageInfo) {
  //   // 先下载邀请码图片
  //   if (!this.data.inviteQRCodeUrl) {
  //     wx.showToast({
  //       title: '邀请码未生成',
  //       icon: 'none'
  //     })
  //     return
  //   }

  //   wx.downloadFile({
  //     url: this.data.inviteQRCodeUrl,
  //     success: (qrRes) => {
  //       if (qrRes.statusCode === 200) {
  //         this.drawShareCanvasWithQRCode(imagePath, imageInfo, qrRes.tempFilePath)
  //       } else {
  //         wx.showToast({
  //           title: '二维码下载失败',
  //           icon: 'none'
  //         })
  //       }
  //     },
  //     fail: (err) => {
  //       console.error('下载二维码失败：', err)
  //       wx.showToast({
  //         title: '二维码下载失败',
  //         icon: 'none'
  //       })
  //     }
  //   })
  // },

  // 绘制带小程序二维码的分享画布
  drawShareCanvasWithQRCode(imagePath, imageInfo) {
    const ctx = wx.createCanvasContext('shareCanvas', this)
    
    // 设置画布尺寸为手机屏幕比例 (9:16，全屏效果)
    const canvasWidth = 750
    const canvasHeight = 1334 // iPhone 6/7/8比例
    
    // 创建强烈的渐变背景 - 从深紫到亮紫再到金色
    const gradient = ctx.createLinearGradient(0, 0, canvasWidth, canvasHeight)
    gradient.addColorStop(0, '#4c1d95') // 深紫色
    gradient.addColorStop(0.3, '#7c3aed') // 紫色
    gradient.addColorStop(0.6, '#a855f7') // 亮紫色
    gradient.addColorStop(1, '#f59e0b') // 金色
    ctx.setFillStyle(gradient)
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)
    
    // 添加装饰性几何图形增强视觉效果
    ctx.setGlobalAlpha(0.1)
    ctx.setFillStyle('#ffffff')
    // 大圆形装饰
    ctx.beginPath()
    ctx.arc(canvasWidth * 0.8, canvasHeight * 0.2, 200, 0, 2 * Math.PI)
    ctx.fill()
    // 小圆形装饰
    ctx.beginPath()
    ctx.arc(canvasWidth * 0.2, canvasHeight * 0.8, 120, 0, 2 * Math.PI)
    ctx.fill()
    ctx.setGlobalAlpha(1)
    
    // 顶部标题区域 - 大胆的设计
    ctx.setFillStyle('#ffffff')
    ctx.setFontSize(56)
    ctx.setTextAlign('center')
    ctx.setGlobalAlpha(0.95)
    ctx.fillText('✨ 紫色AI造型师', canvasWidth / 2, 80)
    
    ctx.setFontSize(32)
    ctx.setGlobalAlpha(0.9)
    ctx.fillText('AI魔法变身 · 完美蜕变', canvasWidth / 2, 130)
    ctx.setGlobalAlpha(1)
    
    // Before/After 对比图片布局
    const maxImageHeight = 650 // 最大图片高度
    const imageSpacing = 20 // 图片之间的间距
    const maxSingleImageWidth = 320 // 最大单张图片宽度
    const imageY = 220 // 与顶部文字留出更多空白，为标签预留空间
    
    // 计算等比例缩放后的图片尺寸
    const imageAspectRatio = imageInfo.width / imageInfo.height
    let singleImageWidth, singleImageHeight
    
    if (imageAspectRatio >= 1) {
      // 横图或正方形：以宽度为基准
      singleImageWidth = Math.min(maxSingleImageWidth, maxImageHeight * imageAspectRatio)
      singleImageHeight = singleImageWidth / imageAspectRatio
    } else {
      // 竖图：以高度为基准
      singleImageHeight = maxImageHeight
      singleImageWidth = singleImageHeight * imageAspectRatio
      
      // 如果宽度超出限制，重新以宽度为基准计算
      if (singleImageWidth > maxSingleImageWidth) {
        singleImageWidth = maxSingleImageWidth
        singleImageHeight = singleImageWidth / imageAspectRatio
      }
    }
    
    // 计算左右图片的位置
    const leftImageX = (canvasWidth - singleImageWidth * 2 - imageSpacing) / 2
    const rightImageX = leftImageX + singleImageWidth + imageSpacing
    
    // 绘制标签文字（在图片上方）
    ctx.setFillStyle('#ffffff')
    ctx.setFontSize(36)
    ctx.setTextAlign('center')
    ctx.setGlobalAlpha(0.95)
    
    // 变身前标签
    ctx.fillText('变身前', leftImageX + singleImageWidth / 2, imageY - 30)
    
    // 变身后标签
    ctx.fillText('变身后', rightImageX + singleImageWidth / 2, imageY - 30)
    
    ctx.setGlobalAlpha(1)
    
    // 为图片添加发光边框效果
    ctx.shadowColor = '#ffffff'
    ctx.shadowBlur = 25
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 0
    
    const cornerRadius = 25
    const padding = 15
    
    // 绘制左侧图片背景（变身前）
    ctx.setFillStyle('#ffffff')
    ctx.setGlobalAlpha(0.25)
    this.drawRoundRect(ctx, leftImageX - padding, imageY - padding, singleImageWidth + padding * 2, singleImageHeight + padding * 2, cornerRadius)
    ctx.fill()
    
    // 绘制右侧图片背景（变身后）
    this.drawRoundRect(ctx, rightImageX - padding, imageY - padding, singleImageWidth + padding * 2, singleImageHeight + padding * 2, cornerRadius)
    ctx.fill()
    ctx.setGlobalAlpha(1)
    
    // 绘制变身前图片（原始头像）- 等比例缩放到容器内
    if (this.data.userAvatar) {
      // 获取原始图片信息并等比例缩放
      wx.getImageInfo({
        src: this.data.userAvatar,
        success: (originalImageInfo) => {
          const originalAspectRatio = originalImageInfo.width / originalImageInfo.height
          let leftImageWidth, leftImageHeight, leftImageDrawX, leftImageDrawY
          
          if (originalAspectRatio > singleImageWidth / singleImageHeight) {
            // 原图较宽，以宽度为基准
            leftImageWidth = singleImageWidth
            leftImageHeight = singleImageWidth / originalAspectRatio
            leftImageDrawX = leftImageX
            leftImageDrawY = imageY + (singleImageHeight - leftImageHeight) / 2
          } else {
            // 原图较高，以高度为基准
            leftImageHeight = singleImageHeight
            leftImageWidth = singleImageHeight * originalAspectRatio
            leftImageDrawX = leftImageX + (singleImageWidth - leftImageWidth) / 2
            leftImageDrawY = imageY
          }
          
          ctx.drawImage(this.data.userAvatar, leftImageDrawX, leftImageDrawY, leftImageWidth, leftImageHeight)
          
          // 绘制变身后图片（换发型后的结果）- 等比例缩放到容器内
          const resultAspectRatio = imageInfo.width / imageInfo.height
          let rightImageWidth, rightImageHeight, rightImageDrawX, rightImageDrawY
          
          if (resultAspectRatio > singleImageWidth / singleImageHeight) {
            // 结果图较宽，以宽度为基准
            rightImageWidth = singleImageWidth
            rightImageHeight = singleImageWidth / resultAspectRatio
            rightImageDrawX = rightImageX
            rightImageDrawY = imageY + (singleImageHeight - rightImageHeight) / 2
          } else {
            // 结果图较高，以高度为基准
            rightImageHeight = singleImageHeight
            rightImageWidth = singleImageHeight * resultAspectRatio
            rightImageDrawX = rightImageX + (singleImageWidth - rightImageWidth) / 2
            rightImageDrawY = imageY
          }
          
          ctx.drawImage(imagePath, rightImageDrawX, rightImageDrawY, rightImageWidth, rightImageHeight)
          
          // 继续后续的绘制逻辑...
          this.finishShareCanvasDrawing(ctx, canvasWidth, canvasHeight, imageY, singleImageHeight)
        },
        fail: () => {
          // 如果获取原始图片信息失败，使用默认缩放
          ctx.drawImage(this.data.userAvatar, leftImageX, imageY, singleImageWidth, singleImageHeight)
          
          // 绘制结果图片
          const resultAspectRatio = imageInfo.width / imageInfo.height
          let rightImageWidth, rightImageHeight, rightImageDrawX, rightImageDrawY
          
          if (resultAspectRatio > singleImageWidth / singleImageHeight) {
            rightImageWidth = singleImageWidth
            rightImageHeight = singleImageWidth / resultAspectRatio
            rightImageDrawX = rightImageX
            rightImageDrawY = imageY + (singleImageHeight - rightImageHeight) / 2
          } else {
            rightImageHeight = singleImageHeight
            rightImageWidth = singleImageHeight * resultAspectRatio
            rightImageDrawX = rightImageX + (singleImageWidth - rightImageWidth) / 2
            rightImageDrawY = imageY
          }
          
          ctx.drawImage(imagePath, rightImageDrawX, rightImageDrawY, rightImageWidth, rightImageHeight)
          
          // 继续后续的绘制逻辑...
          this.finishShareCanvasDrawing(ctx, canvasWidth, canvasHeight, imageY, singleImageHeight)
        }
      })
    } else {
      // 如果没有原始图片，只绘制结果图片
      const resultAspectRatio = imageInfo.width / imageInfo.height
      let rightImageWidth, rightImageHeight, rightImageDrawX, rightImageDrawY
      
      if (resultAspectRatio > singleImageWidth / singleImageHeight) {
        rightImageWidth = singleImageWidth
        rightImageHeight = singleImageWidth / resultAspectRatio
        rightImageDrawX = rightImageX
        rightImageDrawY = imageY + (singleImageHeight - rightImageHeight) / 2
      } else {
        rightImageHeight = singleImageHeight
        rightImageWidth = singleImageHeight * resultAspectRatio
        rightImageDrawX = rightImageX + (singleImageWidth - rightImageWidth) / 2
        rightImageDrawY = imageY
      }
      
      ctx.drawImage(imagePath, rightImageDrawX, rightImageDrawY, rightImageWidth, rightImageHeight)
      
      // 继续后续的绘制逻辑...
      this.finishShareCanvasDrawing(ctx, canvasWidth, canvasHeight, imageY, singleImageHeight)
    }
    
    // 重置阴影
    ctx.shadowColor = 'transparent'
    ctx.shadowBlur = 0
  },

  // 完成分享画布的绘制（底部文字、二维码等）
  finishShareCanvasDrawing(ctx, canvasWidth, canvasHeight, imageY, singleImageHeight) {
    // 底部装饰文字（减少图片与文字间距）
    const bottomTextY = imageY + singleImageHeight + 60 // 减少图片与文字间距
    ctx.setFillStyle('#ffffff')
    ctx.setFontSize(40) // 增大字体，更醒目
    ctx.setTextAlign('center')
    ctx.setGlobalAlpha(0.95)
    ctx.fillText('🎭 你也想要同款造型吗？', canvasWidth / 2, bottomTextY)
    ctx.setFontSize(32) // 增大字体
    ctx.setGlobalAlpha(0.9)
    ctx.fillText('扫码立即体验AI魔法变身', canvasWidth / 2, bottomTextY + 50) // 减少行间距
    ctx.setGlobalAlpha(1)
    
    // 绘制小程序二维码在底部中间
    const qrSize = 160 // 增大二维码尺寸
    const qrX = (canvasWidth - qrSize) / 2 // 水平居中
    const qrY = bottomTextY + 100 // 在文字下方，减少间距
    
    // 二维码背景圆角矩形
    ctx.setFillStyle('rgba(255, 255, 255, 0.95)')
    this.drawRoundRect(ctx, qrX - 15, qrY - 15, qrSize + 30, qrSize + 30, 20)
    ctx.fill()
    
    // 绘制小程序二维码
    ctx.drawImage('/images/applet_qrcode_12cm.jpg', qrX, qrY, qrSize, qrSize)
    
    // 二维码说明文字
    ctx.setFillStyle('#000000')
    ctx.setFontSize(24) // 增大说明文字
    ctx.setTextAlign('center')
    ctx.fillText('扫码体验', qrX + qrSize/2, qrY + qrSize + 35)
    
    ctx.draw(false, () => {
      setTimeout(() => {
        wx.canvasToTempFilePath({
          canvasId: 'shareCanvas',
          success: (res) => {
            wx.hideLoading()
            wx.previewImage({
              urls: [res.tempFilePath],
              current: res.tempFilePath
            })
            wx.showToast({
              title: '长按图片保存分享',
              icon: 'none',
              duration: 3000
            })
          },
          fail: () => {
            wx.hideLoading()
            wx.showToast({
              title: '生成分享图片失败',
              icon: 'none'
            })
          }
        }, this)
      }, 1500) // 增加等待时间确保绘制完成
    })
  },



  // 绘制圆角矩形的辅助方法
  drawRoundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.lineTo(x + width - radius, y)
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
    ctx.lineTo(x + width, y + height - radius)
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
    ctx.lineTo(x + radius, y + height)
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
    ctx.lineTo(x, y + radius)
    ctx.quadraticCurveTo(x, y, x + radius, y)
    ctx.closePath()
  },

  // 分享给朋友
  onShareAppMessage() {
    // 检查是否是邀请分享
    if (this.data.isInviteSharing) {
    return {
        title: `🎭 超神奇的AI造型师！邀请码：${this.data.userInviteCode}，快来体验AI魔法变身吧！`,
        path: `/pages/index/index?inviteCode=${this.data.userInviteCode}`,
        imageUrl: '/images/applet_qrcode_12cm.jpg'
      }
    }
    
    // 默认分享结果
    return {
      title: `🎭 超神奇的AI造型师！邀请码：${this.data.userInviteCode}，快来体验AI魔法变身吧！`,
      path: `/pages/index/index?inviteCode=${this.data.userInviteCode}`,
      imageUrl: '/images/applet_qrcode_12cm.jpg'
    }
  },

  // 分享到朋友圈
  onShareTimeline() {
    // 检查是否是邀请分享
    if (this.data.isInviteSharing) {
    return {
        title: `🎭 超神奇的AI造型师！邀请码：${this.data.userInviteCode}，快来体验AI魔法变身吧！`,
        imageUrl: '/images/applet_qrcode_12cm.jpg'
      }
    }
    
    // 默认分享结果
    return {
      title: `🎭 超神奇的AI造型师！邀请码：${this.data.userInviteCode}，快来体验AI魔法变身吧！`,
      imageUrl: '/images/applet_qrcode_12cm.jpg'
    }
  },

  // 预览结果大图
  previewResult() {
    if (!this.data.resultImage) {
      wx.showToast({
        title: '没有可预览的图片',
        icon: 'none'
      })
      return
    }

    wx.previewImage({
      urls: [this.data.resultImage],
      current: this.data.resultImage
    })
  },

  // 启动自动滑动演示
  startAutoSlideDemo() {
    if (this.data.userInteracted) return
    
    let direction = 1 // 1为向右(变身后)，-1为向左(变身前)
    let currentPosition = this.data.sliderPosition
    
    this.data.autoSlideTimer = setInterval(() => {
      if (this.data.userInteracted) {
        clearInterval(this.data.autoSlideTimer)
        return
      }
      
      currentPosition += direction * 3 // 每次移动3%，更快的速度
      
      // 到达边界时改变方向，并在边界停留一会
      if (currentPosition >= 100) {
        direction = -1
        currentPosition = 100
        // 在变身后图片停留更短时间
        setTimeout(() => {}, 600)
      } else if (currentPosition <= 0) {
        direction = 1
        currentPosition = 0
        // 在变身前图片停留更短时间
        setTimeout(() => {}, 400)
      }
      
      // 更新滑块位置和图片
      this.updateSliderPosition(currentPosition)
    }, 60) // 每60ms更新一次，更快的动画效果
  },

  // 更新滑块位置和对应的图片
  updateSliderPosition(position) {
    // 限制范围
    position = Math.max(0, Math.min(100, position))
    
    // 根据位置决定显示哪张图片（50%为分界点）
    let imageData = {}
    if (position < 50) {
      imageData = {
        currentDemoImage: '/images/before.jpg',
        currentImageType: 'before',
        currentImageLabel: '变身前'
      }
    } else {
      imageData = {
        currentDemoImage: '/images/after.jpg',
        currentImageType: 'after',
        currentImageLabel: '变身后'
      }
    }
    
    this.setData({
      sliderPosition: position,
      ...imageData
    })
  },

  // 停止自动滑动
  stopAutoSlideDemo() {
    if (this.data.autoSlideTimer) {
      clearInterval(this.data.autoSlideTimer)
      this.setData({
        autoSlideTimer: null,
        userInteracted: true
      })
    }
  },

  // 滑块触摸开始
  onSliderTouchStart(e) {
    this.stopAutoSlideDemo()
    
    // 记录触摸开始的位置
    this.touchStartX = e.touches[0].clientX
    this.containerWidth = 0
    
    // 获取滑动条宽度
    wx.createSelectorQuery().in(this).select('.slider-track').boundingClientRect((rect) => {
      if (rect) {
        this.containerWidth = rect.width
      }
    }).exec()
    
    // 提供触觉反馈
    wx.vibrateShort()
  },

  // 滑块触摸移动
  onSliderTouchMove(e) {
    if (!this.containerWidth || this.containerWidth === 0) return
    
    const currentX = e.touches[0].clientX
    const deltaX = currentX - this.touchStartX
    const deltaPercent = (deltaX / this.containerWidth) * 100
    
    let newPosition = this.data.sliderPosition + deltaPercent
    
    // 更新位置和图片
    this.updateSliderPosition(newPosition)
    
    // 更新触摸起始点，实现连续滑动
    this.touchStartX = currentX
  },

  // 滑块触摸结束
  onSliderTouchEnd(e) {
    // 可以在这里添加一些结束时的逻辑
    // 比如自动吸附到0%或100%位置
    
    const currentPosition = this.data.sliderPosition
    
    // 如果接近边界，自动吸附
    if (currentPosition < 20) {
      this.updateSliderPosition(0)
    } else if (currentPosition > 80) {
      this.updateSliderPosition(100)
    }
  },

  // 页面卸载时清理定时器
  onUnload() {
    if (this.data.autoSlideTimer) {
      clearInterval(this.data.autoSlideTimer)
    }
    // 清除定时器
    if (this.userInfoTimer) {
      clearInterval(this.userInfoTimer)
    }
    // 清除邀请分享定时器
    if (this.inviteSharingTimer) {
      clearTimeout(this.inviteSharingTimer)
    }
    // 重置邀请分享状态
    this.setInviteSharing(false)
  },

  // 切换模式（自由探索/自动）
  toggleMode() {
    const newMode = !this.data.isAutoMode
    this.setData({
      isAutoMode: newMode,
      // 切换模式时重置相关状态
      selectedGender: null,
      selectedHairLength: null,
      selectedBangsType: null,
      selectedStyleType: null,
      selectedHairColor: null,
      selectedDyeingType: null,
      selectedHairStyle: null,
      hairStyles: [],
      trendyHairStyles: [],
      babyHairStyles: [],
      specialHairStyles: [],
      aiAnalysisStep: 0,
      aiAnalysisContent: '',
      finalFluxPrompt: '',
      aiRecommendation: null,
      showDetailedAnalysis: false,
      formattedAnalysisContent: '',
      // 重置推荐造型数据
      recommendedStyles: [],
      currentStyleIndex: 0,
      specialRecommendationIndex: 0,
      // 重置界面状态
      showPresetGroup: true, // 重置预设发型组状态（默认展开）
      showCustomGroup: false
    })

    wx.vibrateShort()
    wx.showToast({
      title: `已切换到${newMode ? 'AI自动' : '自由探索'}模式`,
      icon: 'success',
      duration: 1500
    })
  },

  // 开始AI分析造型
  startAIAnalysis() {
    if (this.data.isProcessing || this.data.aiAnalysisStep === 1) {
      wx.showToast({
        title: '正在分析中，请稍候',
        icon: 'none'
      })
      return
    }

    if (!this.data.userAvatar) {
      wx.showToast({
        title: '请先上传用户图片',
        icon: 'none'
      })
      return
    }

    // 检查LLM API配置
    if (!API_CONFIG.AIHUBMIX.API_KEY) {
      wx.showToast({
        title: 'AI服务暂不可用',
        icon: 'none',
        duration: 2000
      })
      return
    }

    // 重置分析状态
    this.setData({
      aiAnalysisStep: 1,
      aiAnalysisContent: '',
      finalFluxPrompt: '',
      isProcessing: true,
      scrollTop: 0, // 重置滚动位置
      llmOutputStarted: false // 标记LLM是否已开始输出
    })

    wx.vibrateShort()
    wx.showToast({
      title: '开始AI智能分析',
      icon: 'success',
      duration: 1500
    })

    // 开始显示模拟分析步骤
    this.showSimulatedAnalysisSteps()
    
    // 延迟1秒后开始真正的LLM分析
    setTimeout(() => {
      this.callLLMAnalysis()
    }, 1000)
  },

  // 显示模拟的分析步骤
  showSimulatedAnalysisSteps() {
    const steps = [
      '🔍 正在识别人物特征...',
      '👤 正在分析脸型结构...',
      '🎨 正在检测肤色色调...',
      '⚡ 正在判断年龄特征...',
      '🚻 正在识别性别特征...',
      '💫 正在分析五官比例...',
      '🧠 正在匹配最佳发型...',
      '🎯 正在生成个性化建议...'
    ]
    
    let currentStep = 0
    
    const showNextStep = () => {
      // 检查是否还在分析步骤1，并且LLM还没有开始输出
      if (currentStep < steps.length && 
          this.data.aiAnalysisStep === 1 && 
          !this.data.llmOutputStarted) {
        
        const currentText = steps[currentStep]
        const formattedText = this.formatAnalysisContent(currentText)
        
        // 只有当LLM还没开始输出时才更新模拟内容
        if (!this.data.llmOutputStarted) {
          this.setData({
            aiAnalysisContent: currentText,
            formattedAnalysisContent: formattedText
          })
        }
        
        currentStep++
        
        // 每600ms显示下一步，但要检查是否被LLM输出打断
        setTimeout(() => {
          // 如果LLM已经开始输出，则停止模拟步骤
          if (this.data.llmOutputStarted) {
            API_CONFIG.debugLog('模拟步骤被LLM输出打断，停止模拟')
            return
          }
          showNextStep()
        }, 600)
      }
    }
    
    // 开始显示第一步
    showNextStep()
  },

  // 调用LLM进行发型分析
  async callLLMAnalysis() {
    try {
      // 首先将图片转换为base64
      const imageBase64 = await this.convertImageToBase64(this.data.userAvatar)
      
      // 记录开始时间
      const startTime = Date.now()
      this.setData({
        aiStartTime: startTime
      })

      // 调用LLM API，并处理流式输出
      const response = await API_CONFIG.callLLMForHairstyleAnalysis(
        imageBase64,
        (content, isComplete) => {
          this.handleLLMStreamResponse(content, isComplete)
        }
      )

      if (response.success) {
        API_CONFIG.debugLog('LLM analysis completed successfully')
      } else {
        API_CONFIG.debugError('LLM analysis failed:', response.error)
        this.handleLLMError(response.error)
      }
    } catch (error) {
      API_CONFIG.debugError('LLM analysis error:', error)
      this.handleLLMError(error.message || '分析过程中出现错误')
    }
  },

  // 处理LLM流式响应
  handleLLMStreamResponse(content, isComplete) {
    if (isComplete) {
      // 流式输出完成
      this.setData({
        aiAnalysisStep: 2,
        isProcessing: false // 重要：设置处理完成状态
      })
      
      // 解析最终的FLUX提示词
      this.extractFluxPrompt()
      
      wx.showToast({
        title: '✨ AI分析完成！',
        icon: 'success',
        duration: 2000
      })
    } else {
      // 继续接收流式内容
      let currentContent
      
      if (!this.data.llmOutputStarted) {
        // 第一次接收到LLM真实输出，替换所有模拟内容
        currentContent = content
        this.setData({
          llmOutputStarted: true
        })
        API_CONFIG.debugLog('LLM真实输出开始，替换模拟内容')
      } else {
        // 后续内容，累加
        currentContent = this.data.aiAnalysisContent + content
      }
      
      // 实时格式化内容以便在分析过程中正确显示
      const formattedContent = this.formatAnalysisContent(currentContent)
      
      this.setData({
        aiAnalysisContent: currentContent,
        formattedAnalysisContent: formattedContent
      }, () => {
        // 数据更新完成后，自动滚动到底部
        this.scrollToBottom()
      })
    }
  },

  // 自动滚动到分析内容底部
  scrollToBottom() {
    // 使用nextTick确保DOM已更新
    wx.nextTick(() => {
      // 获取scroll-view的scrollHeight
      wx.createSelectorQuery().in(this)
        .select('.analysis-content-scroll')
        .scrollOffset((res) => {
          if (res && res.scrollHeight) {
            // 获取scroll-view的可视高度
            wx.createSelectorQuery().in(this)
              .select('.analysis-content-scroll')
              .boundingClientRect((rect) => {
                if (rect && rect.height) {
                  // 计算需要滚动的距离
                  const maxScrollTop = res.scrollHeight - rect.height
                  if (maxScrollTop > 0) {
                    // 更新scrollTop，让scroll-view自动滚动到底部
                    this.setData({
                      scrollTop: maxScrollTop
                    })
                  }
                }
              }).exec()
          }
        }).exec()
    })
  },

  // 从分析结果中提取FLUX提示词和用户友好的推荐
  extractFluxPrompt() {
    const content = this.data.aiAnalysisContent
    
    // 从"最终建议"部分提取标准格式的英文指令
    let fluxPrompt = ''
    
    // 尝试多种匹配模式，优先匹配新的标准格式
    const patterns = [
      // 新的标准格式：keep character consistent; only change the haircut:
      /keep character consistent; only change the haircut:\s*([^[\n*]+)/i,
      // 备用格式
      /## 🎯 最终建议[\s\S]*?keep character consistent; only change the haircut:\s*([^[\n*]+)/i,
      /最终建议[\s\S]*?keep character consistent; only change the haircut:\s*([^[\n*]+)/i,
      // 旧格式兼容
      /keep character consistent; only change the hair style:\s*([^[\n*]+)/i,
      /change the hairstyle to ([^[\n*]+)/i,
      /change hair[^[\n*]*/gi
    ]
    
    for (const pattern of patterns) {
      const match = content.match(pattern)
      if (match) {
        if (pattern.global) {
          // 如果是全局模式，取最后一个匹配
          const matches = content.match(pattern)
          fluxPrompt = matches[matches.length - 1].replace(/[`"\[\]]/g, '').trim()
        } else {
          if (pattern.source.includes('only change the haircut')) {
            // 新格式，直接使用完整指令
            fluxPrompt = 'keep character consistent; only change the haircut: ' + match[1].replace(/[`"\[\]*]/g, '').trim()
          } else if (pattern.source.includes('hair style')) {
            // 旧格式，转换为新格式
            fluxPrompt = 'keep character consistent; only change the haircut: ' + match[1].replace(/[`"\[\]*]/g, '').trim()
          } else {
            // 其他格式，转换为新格式
            fluxPrompt = 'keep character consistent; only change the haircut: ' + match[1].replace(/[`"\[\]*]/g, '').trim()
          }
        }
        break
      }
    }

    if (!fluxPrompt) {
      // 提供一个默认的标准格式提示词
      fluxPrompt = 'keep character consistent; only change the haircut: modern layered hairstyle, natural brown color'
    }

    // 只在控制台打印技术性的指令
    API_CONFIG.debugLog('提取的标准格式发型变换指令:', fluxPrompt)

    // 提取用户友好的推荐信息
    const recommendation = this.extractUserFriendlyRecommendation(content)
    
    // 格式化分析内容
    const formattedContent = this.formatAnalysisContent(content)

    // 解析五款推荐造型
    const recommendedStyles = this.parseRecommendedStyles(content)
    const specialIndex = this.findSpecialRecommendationIndex(content, recommendedStyles)
    
    // 将特别推荐移到第一位
    const sortedStyles = this.sortStylesWithSpecialFirst(recommendedStyles, specialIndex)

    this.setData({
      finalFluxPrompt: fluxPrompt,
      aiRecommendation: recommendation,
      formattedAnalysisContent: formattedContent,
      recommendedStyles: sortedStyles,
      currentStyleIndex: 0, // 特别推荐现在总是在第一位
      specialRecommendationIndex: 0
    })
  },

  // 提取用户友好的推荐信息
  extractUserFriendlyRecommendation(content) {
    API_CONFIG.debugLog('=== 开始提取AI推荐信息 ===')
    API_CONFIG.debugLog('原始内容:', content)
    
    const recommendation = {
      faceShape: '',
      recommendedStyle: '',
      recommendedColor: '',
      reason: ''
    }

    // 提取脸型信息 - 支持多种格式和更多关键词
    const faceShapePatterns = [
      // 标准格式
      /脸型特征[:：]\s*([^，。\n*]+)/i,
      /脸型分析[\s\S]*?[:：]\s*([^，。\n*]+)/i,
      // 分析结果格式
      /\*\*脸型\*\*[:：]\s*([^，。\n*]+)/i,
      /脸型[:：]\s*([^，。\n*]+)/i,
      // 直接识别脸型词汇
      /(圆形脸|方形脸|长形脸|心形脸|椭圆形脸|菱形脸|鹅蛋脸|瓜子脸)/i,
      // 英文格式
      /(round|square|oval|heart|diamond|oblong)\s*(face|shaped)/i
    ]
    
    for (const pattern of faceShapePatterns) {
      const match = content.match(pattern)
      if (match) {
        let faceShape = match[1].trim()
        // 英文转中文
        if (faceShape.toLowerCase().includes('round')) faceShape = '圆形脸'
        else if (faceShape.toLowerCase().includes('square')) faceShape = '方形脸'
        else if (faceShape.toLowerCase().includes('oval')) faceShape = '椭圆形脸'
        else if (faceShape.toLowerCase().includes('heart')) faceShape = '心形脸'
        else if (faceShape.toLowerCase().includes('diamond')) faceShape = '菱形脸'
        else if (faceShape.toLowerCase().includes('oblong')) faceShape = '长形脸'
        
        recommendation.faceShape = faceShape
        API_CONFIG.debugLog('提取到脸型:', faceShape)
        break
      }
    }

    // 提取推荐发型 - 支持多种格式
    const stylePatterns = [
      // 标准格式
      /\*\*最适合的发型\*\*[:：]\s*([^，。\n*]+)/i,
      /\*\*推荐发型\*\*[:：]\s*([^，。\n*]+)/i,
      /推荐发型[:：]\s*([^，。\n*]+)/i,
      /建议发型[:：]\s*([^，。\n*]+)/i,
      /适合发型[:：]\s*([^，。\n*]+)/i,
      // 发型分析格式
      /发型[:：]\s*([^，。\n*]+)/i,
      // 直接描述格式
      /推荐\s*([^，。\n]*(?:发型|发|bob|层次|卷发|短发|长发|刘海)[^，。\n]*)/i,
      // 英文格式
      /(layered|bob|pixie|waves|curls|bangs|short|long)\s*(hair|hairstyle|cut)/i
    ]
    
    for (const pattern of stylePatterns) {
      const match = content.match(pattern)
      if (match) {
        let style = match[1].trim()
        // 清理格式标记
        style = style.replace(/[*`"]/g, '').trim()
        recommendation.recommendedStyle = style
        API_CONFIG.debugLog('提取到发型:', style)
        break
      }
    }

    // 提取推荐颜色 - 支持多种格式
    const colorPatterns = [
      // 标准格式
      /\*\*建议发色\*\*[:：]\s*([^，。\n*]+)/i,
      /\*\*推荐颜色\*\*[:：]\s*([^，。\n*]+)/i,
      /推荐颜色[:：]\s*([^，。\n*]+)/i,
      /建议颜色[:：]\s*([^，。\n*]+)/i,
      /发色[:：]\s*([^，。\n*]+)/i,
      /颜色[:：]\s*([^，。\n*]+)/i,
      // 直接描述格式
      /([^，。\n]*(?:棕色|褐色|黑色|金色|蜂蜜色|焦糖色|栗色|咖啡色|亚麻色|银灰色|巧克力色)[^，。\n]*)/i,
      // 英文格式
      /(brown|black|blonde|honey|caramel|chocolate|silver|grey|auburn)\s*(color|hair)/i
    ]
    
    for (const pattern of colorPatterns) {
      const match = content.match(pattern)
      if (match) {
        let color = match[1].trim()
        // 英文转中文
        if (color.toLowerCase().includes('brown')) color = '棕色'
        else if (color.toLowerCase().includes('black')) color = '黑色'
        else if (color.toLowerCase().includes('blonde')) color = '金色'
        else if (color.toLowerCase().includes('honey')) color = '蜂蜜色'
        else if (color.toLowerCase().includes('caramel')) color = '焦糖色'
        else if (color.toLowerCase().includes('chocolate')) color = '巧克力色'
        else if (color.toLowerCase().includes('silver') || color.toLowerCase().includes('grey')) color = '银灰色'
        
        // 清理格式标记
        color = color.replace(/[*`"]/g, '').trim()
        recommendation.recommendedColor = color
        API_CONFIG.debugLog('提取到颜色:', color)
        break
      }
    }

    // 提取推荐理由 - 支持多种格式
    const reasonPatterns = [
      // 标准格式
      /\*\*推荐理由\*\*[:：]\s*([^。\n*]+[。]?)/i,
      /\*\*颜色理由\*\*[:：]\s*([^。\n*]+[。]?)/i,
      /推荐理由[:：]\s*([^。\n*]+[。]?)/i,
      /选择理由[:：]\s*([^。\n*]+[。]?)/i,
      // 修饰相关描述
      /修饰脸型[^。]*([^。\n*]+[。]?)/i,
      /适合.*?因为([^。\n*]+[。]?)/i,
      /能够.*?(修饰|平衡|增加|减少)[^。]*([^。\n*]+[。]?)/i,
      // 通用描述
      /这.*?(发型|颜色|搭配).*?(适合|修饰|平衡)[^。]*([^。\n*]+[。]?)/i
    ]
    
    for (const pattern of reasonPatterns) {
      const match = content.match(pattern)
      if (match) {
        let reason = match[match.length - 1].trim() // 取最后一个捕获组
        // 清理格式标记
        reason = reason.replace(/[*`"]/g, '').trim()
        if (reason.length > 10) { // 确保理由有足够长度
          recommendation.reason = reason
          API_CONFIG.debugLog('提取到理由:', reason)
          break
        }
      }
    }

    // 如果没有提取到具体信息，使用智能分析
    if (!recommendation.faceShape || !recommendation.recommendedStyle || !recommendation.recommendedColor) {
      API_CONFIG.debugLog('部分信息缺失，启用智能推断')
      this.inferRecommendationFromContent(content, recommendation)
    }

    API_CONFIG.debugLog('最终推荐结果:', recommendation)
    API_CONFIG.debugLog('=== AI推荐信息提取完成 ===')
    
    return recommendation
  },

  // 从内容中智能推断推荐信息
  inferRecommendationFromContent(content, recommendation) {
    API_CONFIG.debugLog('=== 开始智能推断 ===')
    
    // 检测脸型关键词 - 扩展关键词库
    if (!recommendation.faceShape) {
      const faceShapeKeywords = {
        '圆形脸': ['圆形', '圆脸', '圆润', 'round', '圆型'],
        '方形脸': ['方形', '方脸', '方正', 'square', '方型', '国字'],
        '长形脸': ['长形', '长脸', '椭圆', 'oval', 'oblong', '鹅蛋'],
        '心形脸': ['心形', '心型', '倒三角', 'heart', '瓜子'],
        '菱形脸': ['菱形', '钻石', 'diamond', '菱型']
      }

      for (const [shape, keywords] of Object.entries(faceShapeKeywords)) {
        if (keywords.some(keyword => content.toLowerCase().includes(keyword.toLowerCase()))) {
          recommendation.faceShape = shape
          API_CONFIG.debugLog('智能推断脸型:', shape)
          break
        }
      }
    }

    // 检测发型推荐关键词 - 扩展关键词库
    if (!recommendation.recommendedStyle) {
      const styleKeywords = {
        '层次长发': ['层次', '长发', 'layered', 'layers', '分层'],
        'BOB头': ['bob', 'BOB', '短发', 'short hair', '波波头'],
        '卷发': ['卷发', '波浪', 'waves', 'curls', '烫发', '大波浪'],
        '刘海发型': ['刘海', 'bangs', '齐刘海', '斜刘海'],
        '短发': ['短发', 'pixie', 'short cut', '短款'],
        '中长发': ['中长发', '中等长度', 'medium length'],
        '直发': ['直发', 'straight', '顺直'],
        '马尾': ['马尾', 'ponytail', '扎发'],
        '盘发': ['盘发', 'updo', '盘起']
      }

      for (const [style, keywords] of Object.entries(styleKeywords)) {
        if (keywords.some(keyword => content.toLowerCase().includes(keyword.toLowerCase()))) {
          recommendation.recommendedStyle = style
          API_CONFIG.debugLog('智能推断发型:', style)
          break
        }
      }
    }

    // 检测颜色推荐 - 扩展颜色词库
    if (!recommendation.recommendedColor) {
      const colorKeywords = {
        '深棕色': ['深棕', '巧克力', 'brown', 'chocolate', '深褐'],
        '蜂蜜色': ['蜂蜜', '焦糖', 'honey', 'caramel', '蜜糖'],
        '栗棕色': ['栗棕', '栗色', 'chestnut', '板栗'],
        '金棕色': ['金棕', '金色', 'blonde', 'golden', '亚麻'],
        '自然黑': ['黑色', '自然', 'black', '乌黑'],
        '咖啡色': ['咖啡', 'coffee', '摩卡'],
        '红棕色': ['红棕', '酒红', 'auburn', '棕红'],
        '银灰色': ['银灰', '灰色', 'silver', 'grey', 'gray'],
        '亚麻色': ['亚麻', 'flax', '浅棕']
      }

      for (const [color, keywords] of Object.entries(colorKeywords)) {
        if (keywords.some(keyword => content.toLowerCase().includes(keyword.toLowerCase()))) {
          recommendation.recommendedColor = color
          API_CONFIG.debugLog('智能推断颜色:', color)
          break
        }
      }
    }

    // 智能推断推荐理由
    if (!recommendation.reason) {
      const reasonKeywords = [
        '修饰脸型', '平衡比例', '增加立体感', '柔化线条',
        '显脸小', '拉长脸型', '增加宽度', '减少宽度',
        '提升气质', '显年轻', '更加时尚', '自然大方',
        '适合年龄', '符合气质', '易于打理', '职场适合'
      ]

      // 查找包含理由关键词的句子
      const sentences = content.split(/[。！？\n]/)
      for (const sentence of sentences) {
        if (reasonKeywords.some(keyword => sentence.includes(keyword))) {
          let reason = sentence.trim()
          if (reason.length > 10 && reason.length < 100) {
            // 清理格式标记
            reason = reason.replace(/[*`"#]/g, '').trim()
            recommendation.reason = reason
            API_CONFIG.debugLog('智能推断理由:', reason)
            break
          }
        }
      }
    }

    // 如果仍然没有推荐理由，生成通用理由
    if (!recommendation.reason) {
      let reasonParts = []
      
      if (recommendation.faceShape) {
        if (recommendation.faceShape.includes('圆形')) {
          reasonParts.push('能够拉长脸型，显得更加立体')
        } else if (recommendation.faceShape.includes('方形')) {
          reasonParts.push('可以柔化脸部线条，增加柔美感')
        } else if (recommendation.faceShape.includes('长形')) {
          reasonParts.push('能够增加脸部宽度，平衡比例')
        } else if (recommendation.faceShape.includes('心形')) {
          reasonParts.push('可以平衡额头宽度，修饰脸型')
        } else {
          reasonParts.push('完美修饰脸型')
        }
      }
      
      if (recommendation.recommendedColor) {
        reasonParts.push('颜色与肤色协调，提升整体气质')
      }
      
      if (reasonParts.length > 0) {
        recommendation.reason = reasonParts.join('，') + '，展现您的独特魅力'
      } else {
        recommendation.reason = '根据您的脸型特征和五官比例，这个搭配能够很好地修饰脸型，展现您的气质'
      }
      
      API_CONFIG.debugLog('生成通用理由:', recommendation.reason)
    }

    // 设置默认值（如果仍然为空）
    if (!recommendation.faceShape) {
      recommendation.faceShape = '椭圆形脸'
      API_CONFIG.debugLog('设置默认脸型:', recommendation.faceShape)
    }
    
    if (!recommendation.recommendedStyle) {
      recommendation.recommendedStyle = '层次发型'
      API_CONFIG.debugLog('设置默认发型:', recommendation.recommendedStyle)
    }
    
    if (!recommendation.recommendedColor) {
      recommendation.recommendedColor = '自然棕色'
      API_CONFIG.debugLog('设置默认颜色:', recommendation.recommendedColor)
    }

    API_CONFIG.debugLog('=== 智能推断完成 ===')
  },

  // 解析五款推荐造型
  parseRecommendedStyles(content) {
    API_CONFIG.debugLog('=== 开始解析五款推荐造型 ===')
    API_CONFIG.debugLog('原始内容:', content)
    
    const styles = []
    
    // 匹配方案格式：**方案一：[风格名称] - [个性标签]**
    // 改进正则表达式，更好地处理各种格式和空白字符
    const solutionPattern = /\*\*方案([一二三四五])[:：]([^*]+?)\*\*\s*\n?([\s\S]*?)(?=\*\*方案[一二三四五]|###\s*💫\s*特别推荐|$)/gi
    let match
    
    API_CONFIG.debugLog('原始内容长度:', content.length)
    API_CONFIG.debugLog('开始匹配方案...')
    
    while ((match = solutionPattern.exec(content)) !== null) {
      const solutionNumber = match[1]
      const titleAndTag = match[2].trim()
      const solutionContent = match[3].trim()
      
      API_CONFIG.debugLog(`=== 解析方案${solutionNumber} ===`)
      API_CONFIG.debugLog('标题和标签:', titleAndTag)
      API_CONFIG.debugLog('方案内容长度:', solutionContent.length)
      API_CONFIG.debugLog('方案内容前200字符:', solutionContent.substring(0, 200))
      
      // 解析标题和标签
      const titleMatch = titleAndTag.match(/(.+?)\s*[-—]\s*(.+)/)
      const styleName = titleMatch ? titleMatch[1].trim() : titleAndTag
      const personalityTag = titleMatch ? titleMatch[2].trim() : ''
      
      API_CONFIG.debugLog('解析后的造型名称:', styleName)
      API_CONFIG.debugLog('解析后的个性标签:', personalityTag)
      
      // 提取各项信息
      const styleInfo = this.extractStyleInfo(solutionContent)
      
      // 提取FLUX指令 - 保留完整的指令格式
      const fluxMatch = solutionContent.match(/keep character consistent; only change the haircut:\s*([^`\n]+)/i)
      const fluxPrompt = fluxMatch ? 'keep character consistent; only change the haircut: ' + fluxMatch[1].trim() : 'keep character consistent; only change the haircut: modern stylish hairstyle'
      
      API_CONFIG.debugLog(`方案${solutionNumber} - 匹配结果:`, fluxMatch ? '成功' : '失败')
      if (fluxMatch) {
        API_CONFIG.debugLog(`方案${solutionNumber} - 匹配到的内容:`, fluxMatch[1].trim())
      }
      API_CONFIG.debugLog(`方案${solutionNumber} - 最终FLUX指令:`, fluxPrompt)
      
      const style = {
        id: solutionNumber,
        name: styleName,
        personalityTag: personalityTag,
        description: styleInfo.description || '时尚个性化造型',
        colorHighlight: styleInfo.colorHighlight || '独特配色方案',
        fashionIndex: styleInfo.fashionIndex || 5,
        suitableOccasion: styleInfo.suitableOccasion || '日常生活',
        fluxPrompt: fluxPrompt,
        isSpecial: false // 稍后会设置特别推荐
      }
      
      styles.push(style)
      API_CONFIG.debugLog(`解析方案${solutionNumber}:`, style)
      API_CONFIG.debugLog(`方案${solutionNumber} FLUX指令:`, fluxPrompt)
    }
    
    API_CONFIG.debugLog('主正则表达式匹配结果:', styles.length, '款造型')
    
    // 如果匹配到的方案少于5个，尝试其他格式
    if (styles.length < 5) {
      API_CONFIG.debugLog('匹配到的方案数量少于5个，尝试补充解析')
      
      // 检查是否有遗漏的方案
      const chineseNumbers = ['一', '二', '三', '四', '五']
      const foundNumbers = styles.map(s => s.id)
      const missingNumbers = chineseNumbers.filter(num => !foundNumbers.includes(num))
      
      API_CONFIG.debugLog('已找到的方案:', foundNumbers)
      API_CONFIG.debugLog('遗漏的方案:', missingNumbers)
      
      // 尝试更宽松的匹配
      for (const num of missingNumbers) {
        const loosePattern = new RegExp(`方案${num}[：:]([^\\n]+)`, 'gi')
        const looseMatch = content.match(loosePattern)
        
        if (looseMatch) {
          API_CONFIG.debugLog(`找到遗漏的方案${num}:`, looseMatch[0])
          
          // 创建默认的方案信息
          const defaultStyle = {
            id: num,
            name: `时尚造型${num}`,
            personalityTag: '个性时尚',
            description: '根据您的特色量身定制的时尚造型',
            colorHighlight: '独特配色方案',
            fashionIndex: 5,
            suitableOccasion: '多种场合',
            fluxPrompt: 'keep character consistent; only change the haircut: modern stylish hairstyle with trendy colors',
            isSpecial: false
          }
          
          styles.push(defaultStyle)
          API_CONFIG.debugLog(`补充添加方案${num}`)
        }
      }
    }
    
    // 确保至少有5个方案
    if (styles.length < 5) {
      API_CONFIG.debugLog('仍然少于5个方案，使用备用解析方式补充')
      const alternativeStyles = this.parseStylesAlternative(content)
      
      // 只添加缺失的方案
      const neededCount = 5 - styles.length
      const additionalStyles = alternativeStyles.slice(0, neededCount)
      
      styles.push(...additionalStyles)
      API_CONFIG.debugLog('添加备用方案', additionalStyles.length, '个')
    }
    
    // 按照中文数字顺序排序
    const orderMap = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5 }
    styles.sort((a, b) => (orderMap[a.id] || 0) - (orderMap[b.id] || 0))
    
    API_CONFIG.debugLog('最终解析完成，共', styles.length, '款造型')
    styles.forEach((style, index) => {
      API_CONFIG.debugLog(`方案${index + 1}:`, style.name, '|', style.personalityTag, '| FLUX:', style.fluxPrompt.substring(0, 100) + '...')
    })
    
    return styles
  },

  // 提取造型详细信息
  extractStyleInfo(content) {
    const info = {}
    
    // 提取造型描述
    const descMatch = content.match(/造型描述[:：]\s*([^\n]+)/i)
    if (descMatch) {
      info.description = descMatch[1].trim()
    }
    
    // 提取颜色亮点
    const colorMatch = content.match(/颜色亮点[:：]\s*([^\n]+)/i)
    if (colorMatch) {
      info.colorHighlight = colorMatch[1].trim()
    }
    
    // 提取时尚指数
    const fashionMatch = content.match(/时尚指数[:：]\s*(⭐+|\d+)/i)
    if (fashionMatch) {
      const stars = fashionMatch[1]
      info.fashionIndex = stars.includes('⭐') ? stars.length : parseInt(stars) || 5
    }
    
    // 提取适合场合
    const occasionMatch = content.match(/适合场合[:：]\s*([^\n]+)/i)
    if (occasionMatch) {
      info.suitableOccasion = occasionMatch[1].trim()
    }
    
    return info
  },

  // 备用解析方式
  parseStylesAlternative(content) {
    API_CONFIG.debugLog('使用备用解析方式')
    
    // 生成默认的五款造型
    const defaultStyles = [
      {
        id: '一',
        name: '时尚经典',
        personalityTag: '优雅知性',
        description: '经典优雅的发型设计，适合各种场合',
        colorHighlight: '自然深棕色，提升气质',
        fashionIndex: 5,
        suitableOccasion: '职场商务',
        fluxPrompt: 'keep character consistent; only change the haircut: elegant layered hairstyle, natural dark brown color',
        isSpecial: false
      },
      {
        id: '二',
        name: '街头潮流',
        personalityTag: '个性前卫',
        description: '前卫时尚的街头风格，展现个性魅力',
        colorHighlight: '渐变挑染，时尚炫酷',
        fashionIndex: 5,
        suitableOccasion: '休闲聚会',
        fluxPrompt: 'keep character consistent; only change the haircut: trendy street style hair, gradient color highlights',
        isSpecial: false
      },
      {
        id: '三',
        name: '甜美可爱',
        personalityTag: '青春活力',
        description: '甜美可爱的造型，减龄效果显著',
        colorHighlight: '温暖蜂蜜色，甜美自然',
        fashionIndex: 5,
        suitableOccasion: '日常生活',
        fluxPrompt: 'keep character consistent; only change the haircut: sweet cute hairstyle, warm honey blonde color',
        isSpecial: false
      },
      {
        id: '四',
        name: '复古文艺',
        personalityTag: '文艺复古',
        description: '复古文艺风格，独特有品味',
        colorHighlight: '复古棕红色，优雅迷人',
        fashionIndex: 5,
        suitableOccasion: '文艺活动',
        fluxPrompt: 'keep character consistent; only change the haircut: vintage artistic style, retro auburn color',
        isSpecial: false
      },
      {
        id: '五',
        name: '自然清新',
        personalityTag: '清新自然',
        description: '自然清新的造型，轻松打理',
        colorHighlight: '自然黑色，清新脱俗',
        fashionIndex: 5,
        suitableOccasion: '户外运动',
        fluxPrompt: 'keep character consistent; only change the haircut: natural fresh hairstyle, natural black color',
        isSpecial: false
      }
    ]
    
    return defaultStyles
  },

  // 找到特别推荐的造型索引
  findSpecialRecommendationIndex(content, styles) {
    API_CONFIG.debugLog('=== 查找特别推荐造型 ===')
    
    // 查找"今日最佳选择"或"特别推荐"
    const specialPatterns = [
      /\*\*今日最佳选择\*\*[:：]\s*([^[\n*]+)/i,
      /\*\*特别推荐\*\*[:：]\s*([^[\n*]+)/i,
      /今日最佳[:：]\s*([^[\n*]+)/i,
      /特别推荐[:：]\s*([^[\n*]+)/i,
      /最推荐的.*?方案([一二三四五])/i,
      /推荐.*?选择.*?方案([一二三四五])/i
    ]
    
    for (const pattern of specialPatterns) {
      const match = content.match(pattern)
      if (match) {
        const recommendation = match[1].toLowerCase()
        
        // 查找对应的方案
        const numberMap = { '一': 0, '二': 1, '三': 2, '四': 3, '五': 4 }
        
        for (const [chinese, index] of Object.entries(numberMap)) {
          if (recommendation.includes(chinese) || recommendation.includes(`方案${chinese}`)) {
            API_CONFIG.debugLog('找到特别推荐:', `方案${chinese}`, '索引:', index)
            if (styles[index]) {
              styles[index].isSpecial = true
            }
            return index
          }
        }
        
        // 查找方案名称匹配
        for (let i = 0; i < styles.length; i++) {
          if (styles[i].name && recommendation.includes(styles[i].name.toLowerCase())) {
            API_CONFIG.debugLog('通过名称匹配找到特别推荐:', styles[i].name, '索引:', i)
            styles[i].isSpecial = true
            return i
          }
        }
      }
    }
    
    // 如果没有找到特别推荐，默认第一个为特别推荐
    if (styles.length > 0) {
      styles[0].isSpecial = true
      API_CONFIG.debugLog('使用默认特别推荐: 方案一')
      return 0
    }
    
    return 0
  },

  // 将特别推荐排到第一位
  sortStylesWithSpecialFirst(styles, specialIndex) {
    if (styles.length === 0 || specialIndex < 0 || specialIndex >= styles.length) {
      return styles
    }

    API_CONFIG.debugLog('=== 排序推荐造型，特别推荐优先 ===')
    API_CONFIG.debugLog('原始特别推荐索引:', specialIndex)
    
    // 创建新数组，将特别推荐放在第一位
    const sortedStyles = [...styles]
    const specialStyle = sortedStyles[specialIndex]
    
    // 移除原位置的特别推荐
    sortedStyles.splice(specialIndex, 1)
    
    // 将特别推荐插入到第一位
    sortedStyles.unshift(specialStyle)
    
    // 更新所有项的isSpecial标记
    sortedStyles.forEach((style, index) => {
      style.isSpecial = (index === 0) // 只有第一个是特别推荐
    })
    
    API_CONFIG.debugLog('排序后的造型列表:', sortedStyles.map(s => s.name))
    API_CONFIG.debugLog('特别推荐:', sortedStyles[0].name)
    
    return sortedStyles
  },

  // 切换造型方案
  switchStyleRecommendation(e) {
    const index = parseInt(e.currentTarget.dataset.index)
    if (index !== this.data.currentStyleIndex) {
      this.setData({
        currentStyleIndex: index
      })
      wx.vibrateShort()
    }
  },

  // 使用选中的推荐造型生成发型
  generateWithSelectedStyle() {
    if (this.data.isProcessing) {
      wx.showToast({
        title: '正在处理中，请稍候',
        icon: 'none'
      })
      return
    }

    // 检查用户是否登录以及积分是否足够（需要10积分）
    if (!this.data.userInfo) {
      // 用户未登录，提示登录获取免费积分
      wx.showModal({
        title: '需要登录体验',
        content: '🎁 登录即可获得免费积分！\n\n• 登录获得50免费积分\n• 生成AI推荐造型需消耗10积分\n• 每次生成都是独特的AI魔法✨',
        confirmText: '立即登录',
        cancelText: '稍后再说',
        success: (res) => {
          if (res.confirm) {
            this.handleLogin()
          }
        }
      })
      return
    }

    if (this.data.points < 10) {
      // 用户已登录但积分不足
      wx.showModal({
        title: '积分不足',
        content: '🎭 生成AI推荐造型需要10积分\n\n当前积分：' + this.data.points + '\n需要积分：10\n\n💡 你可以通过以下方式获得积分：\n• 邀请好友注册\n• 分享作品到朋友圈',
        confirmText: '知道了',
        showCancel: false
      })
      return
    }

    const selectedStyle = this.data.recommendedStyles[this.data.currentStyleIndex]
    if (!selectedStyle || !selectedStyle.fluxPrompt) {
      wx.showToast({
        title: '选中的造型数据异常',
        icon: 'none'
      })
      return
    }

    // 更新最终提示词为选中的造型
    API_CONFIG.debugLog('=== 生成选中的推荐造型 ===')
    API_CONFIG.debugLog('选中造型:', selectedStyle.name)
    API_CONFIG.debugLog('完整FLUX指令:', selectedStyle.fluxPrompt)
    
    this.setData({
      finalFluxPrompt: selectedStyle.fluxPrompt,
      step: 1.5, // 进入变化动画阶段
      isProcessing: true,
      progressWidth: 0,
      progressText: `正在生成${selectedStyle.name}造型...`,
      // 重置之前的结果
      resultImage: '',
      aiCompleted: false,
      aiProcessing: false,
      transformStartTime: null
    })

    wx.vibrateShort()
    wx.showToast({
      title: `开始生成${selectedStyle.name}`,
      icon: 'success',
      duration: 1500
    })

    // 开始变化动画
    this.startTransformationAnimation()
  },

  // 格式化分析内容为富文本
  formatAnalysisContent(content) {
    if (!content) return '<div style="color: #9ca3af; font-style: italic;">思考中...</div>'
    
    let formatted = content
    
    // 记录原始内容长度（用于调试）
    const originalLength = formatted.length
    
    // 首先移除FLUX提示词相关内容（前端隐藏，但后台仍然可以获取）
    // 移除所有包含FLUX指令的行
    formatted = formatted.replace(/keep character consistent; only change the haircut:[^\n]*/gi, '')
    formatted = formatted.replace(/keep character consistent; only change the hair style:[^\n]*/gi, '')
    formatted = formatted.replace(/change the hairstyle to[^\n]*/gi, '')
    formatted = formatted.replace(/change hair[^\n]*/gi, '')
    
    // 移除包含FLUX指令的整个段落或代码块
    formatted = formatted.replace(/```[^`]*keep character consistent[^`]*```/gi, '')
    formatted = formatted.replace(/`[^`]*keep character consistent[^`]*`/gi, '')
    
    // 移除可能包含技术指令的行（但保留用户友好的描述）
    formatted = formatted.replace(/^.*?keep character consistent.*$/gmi, '')
    formatted = formatted.replace(/^.*?change the haircut.*$/gmi, '')
    formatted = formatted.replace(/^.*?change hair.*$/gmi, '')
    
    // 记录过滤后的内容长度（用于调试）
    const filteredLength = formatted.length
    if (originalLength !== filteredLength) {
      API_CONFIG.debugLog('FLUX提示词过滤:', `原始长度${originalLength} -> 过滤后长度${filteredLength}`)
    }
    
    // 处理代码块（避免被其他规则影响）
    const codeBlocks = []
    formatted = formatted.replace(/```[\s\S]*?```/g, (match, index) => {
      codeBlocks.push(match)
      return `__CODE_BLOCK_${codeBlocks.length - 1}__`
    })
    
    // 处理Markdown标题 - 改进样式
    formatted = formatted.replace(/## (.*?)$/gm, '<div style="color: #8b5cf6; margin: 15px 0 10px 0; font-size: 1.2em; font-weight: 600; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">$1</div>')
    formatted = formatted.replace(/### (.*?)$/gm, '<div style="color: #059669; margin: 12px 0 8px 0; font-size: 1.1em; font-weight: 600;">$1</div>')
    
    // 处理粗体文本
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<span style="color: #6b21a8; font-weight: 600;">$1</span>')
    
    // 处理关键信息高亮
    formatted = formatted.replace(/(脸型[:：]\s*[^，。\n]+)/g, '<span style="background: linear-gradient(135deg, #fef3c7, #fcd34d); padding: 2px 6px; border-radius: 4px; font-weight: 500;">$1</span>')
    formatted = formatted.replace(/(推荐发型[:：]\s*[^，。\n]+)/g, '<span style="background: linear-gradient(135deg, #ddd6fe, #c4b5fd); padding: 2px 6px; border-radius: 4px; font-weight: 500;">$1</span>')
    formatted = formatted.replace(/(建议发色[:：]\s*[^，。\n]+)/g, '<span style="background: linear-gradient(135deg, #fed7d7, #fbb6ce); padding: 2px 6px; border-radius: 4px; font-weight: 500;">$1</span>')
    
    // 处理列表项
    formatted = formatted.replace(/^[-•]\s*(.*?)$/gm, '<div style="margin: 8px 0; padding-left: 15px; position: relative;"><span style="position: absolute; left: 0; color: #8b5cf6;">•</span>$1</div>')
    
    // 处理emoji标题
    formatted = formatted.replace(/^(📸|💇‍♀️|✨|🎯|🎨|💡)\s*(.*?)$/gm, '<div style="margin: 15px 0 10px 0; font-size: 1.1em; font-weight: 600; color: #374151;"><span style="font-size: 1.3em; margin-right: 8px;">$1</span>$2</div>')
    
    // 处理普通段落
    formatted = formatted.replace(/^([^<\n].+)$/gm, '<div style="margin: 8px 0; line-height: 1.6;">$1</div>')
    
    // 恢复代码块（但过滤掉包含FLUX指令的代码块）
    codeBlocks.forEach((block, index) => {
      // 检查代码块是否包含FLUX指令，如果包含则不显示
      if (block.toLowerCase().includes('keep character consistent') || 
          block.toLowerCase().includes('change the haircut') ||
          block.toLowerCase().includes('change hair')) {
        // 如果包含FLUX指令，用空字符串替换
        formatted = formatted.replace(`__CODE_BLOCK_${index}__`, '')
      } else {
        // 正常处理不包含FLUX指令的代码块
        const codeContent = block.replace(/```[\s\S]*?```/, (match) => {
          const content = match.replace(/^```.*?\n/, '').replace(/\n```$/, '')
          return `<div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; margin: 10px 0; font-family: monospace; font-size: 0.9em; color: #475569; overflow-x: auto;">${content}</div>`
        })
        formatted = formatted.replace(`__CODE_BLOCK_${index}__`, codeContent)
      }
    })
    
    // 清理多余的空行和格式
    formatted = formatted.replace(/\n+/g, '')
    formatted = formatted.replace(/<\/div>\s*<div/g, '</div><div')
    
    // 清理因移除FLUX指令而产生的多余空白div
    formatted = formatted.replace(/<div[^>]*>\s*<\/div>/g, '')
    formatted = formatted.replace(/<div[^>]*style="[^"]*">\s*<\/div>/g, '')
    
    // 清理连续的空白内容
    formatted = formatted.replace(/(<\/div>)\s*(<div[^>]*>\s*<\/div>)/g, '$1')
    
    // 包装在容器中，确保良好的显示效果
    formatted = `<div style="color: #374151; font-size: 13px; line-height: 1.6; word-break: break-word; overflow-wrap: break-word;">${formatted}</div>`
    
    return formatted
  },

  // 切换详细分析报告显示
  toggleDetailedAnalysis() {
    this.setData({
      showDetailedAnalysis: !this.data.showDetailedAnalysis
    })
    wx.vibrateShort()
  },

  // 处理LLM错误
  handleLLMError(error) {
    this.setData({
      aiAnalysisStep: 0,
      aiAnalysisContent: `分析失败：${error}\n\n请稍后重试，或切换到自由探索模式进行发型选择。`,
      isProcessing: false,
      finalFluxPrompt: '',
      aiRecommendation: null
    })

    wx.showToast({
      title: 'AI分析失败',
      icon: 'none',
      duration: 2000
    })
  },

  // 使用AI分析结果生成发型
  generateWithAIResult() {
    API_CONFIG.debugLog('=== 开始AI发型生成 ===')
    API_CONFIG.debugLog('finalFluxPrompt:', this.data.finalFluxPrompt)
    API_CONFIG.debugLog('isProcessing:', this.data.isProcessing)
    API_CONFIG.debugLog('aiAnalysisStep:', this.data.aiAnalysisStep)
    
    if (!this.data.finalFluxPrompt) {
      wx.showToast({
        title: '没有可用的AI分析结果',
        icon: 'none'
      })
      return
    }

    if (this.data.isProcessing) {
      wx.showToast({
        title: '正在处理中，请稍候',
        icon: 'none'
      })
      return
    }

    // 检查用户是否登录以及积分是否足够（需要10积分）
    if (!this.data.userInfo) {
      // 用户未登录，提示登录获取免费积分
      wx.showModal({
        title: '需要登录体验',
        content: '🎁 登录即可获得免费积分！\n\n• 登录获得50免费积分\n• 生成AI分析造型需消耗10积分\n• 每次生成都是独特的AI魔法✨',
        confirmText: '立即登录',
        cancelText: '稍后再说',
        success: (res) => {
          if (res.confirm) {
            this.handleLogin()
          }
        }
      })
      return
    }

    if (this.data.points < 10) {
      // 用户已登录但积分不足
      wx.showModal({
        title: '积分不足',
        content: '🎭 生成AI分析造型需要10积分\n\n当前积分：' + this.data.points + '\n需要积分：10\n\n💡 你可以通过以下方式获得积分：\n• 邀请好友注册\n• 分享作品到朋友圈',
        confirmText: '知道了',
        showCancel: false
      })
      return
    }

    // 设置处理状态
    this.setData({
      step: 1.5, // 进入变化动画阶段
      isProcessing: true,
      progressWidth: 0,
      progressText: '正在使用AI分析结果生成发型...',
      // 重置之前的结果
      resultImage: '',
      aiCompleted: false,
      aiProcessing: false,
      transformStartTime: null
    })

    wx.vibrateShort()
    wx.showToast({
      title: '开始生成新发型',
      icon: 'success',
      duration: 1500
    })

    API_CONFIG.debugLog('状态设置完成，开始变化动画')
    
    // 开始变化动画
    this.startTransformationAnimation()
  },

  // 重新进行AI分析
  retryAIAnalysis() {
    this.setData({
      aiAnalysisStep: 0,
      aiAnalysisContent: '',
      finalFluxPrompt: '',
      isProcessing: false,
      // 重置推荐造型数据
      recommendedStyles: [],
      currentStyleIndex: 0,
      specialRecommendationIndex: 0,
      aiRecommendation: null,
      showDetailedAnalysis: false,
      formattedAnalysisContent: '',
      scrollTop: 0, // 重置滚动位置
      llmOutputStarted: false // 重置LLM输出标记
    })

    // 稍微延迟后重新开始分析
    setTimeout(() => {
      this.startAIAnalysis()
    }, 500)
  },

  // 处理邀请逻辑
  handleInvitation: function() {
    if (this.data.inviterCode) {
      // 这里可以添加奖励逻辑
      console.log('通过邀请码进入：', this.data.inviterCode)
      // 可以调用服务器API记录邀请关系
    }
  },

  // 生成并显示邀请二维码
  generateQrCode: function() {
    getInviteQrCode()
      .then(qrCodeData => {
        // 处理二维码数据，可以展示或保存
        console.log('生成邀请二维码成功')
      })
      .catch(error => {
        console.error('生成邀请二维码失败：', error)
      })
  },

  // 生成分享二维码
  generateShareQrCode() {
    const app = getApp()
    if (!app.globalData.userInviteCode) {
      wx.showToast({
        title: '邀请码获取失败',
        icon: 'none'
      })
      return
    }

    getInviteQrCode()
      .then(qrCodeData => {
        // 处理二维码数据
        console.log('生成邀请二维码成功')
        // 这里可以显示或保存二维码
      })
      .catch(error => {
        console.error('生成邀请二维码失败：', error)
        wx.showToast({
          title: '生成二维码失败',
          icon: 'none'
        })
      })
  },

  // 处理用户点击登录
  handleLogin() {
    // 如果正在登录中，防止重复点击
    if (this.data.isLoggingIn) {
      return
    }

    this.setData({
      isLoggingIn: true
    })

    // 显示登录Loading
    wx.showLoading({
      title: '登录中...',
      mask: true
    })

    const app = getApp()
    app.login()
      .then(() => {
        wx.hideLoading()
        
        // 更新页面显示
        this.setData({
          userInfo: app.globalData.userInfo,
          points: app.globalData.points,
          generateCount: app.globalData.generateCount,
          isLoggingIn: false
        })
        
        // 登录成功提示
        wx.showToast({
          title: '🎉 登录成功！获得50积分',
          icon: 'success',
          duration: 2000
        })

        // 登录成功后，检查是否可以开始生成
        setTimeout(() => {
          if (app.globalData.points >= 10) {
            wx.showModal({
              title: '登录成功',
              content: '🎁 恭喜获得50免费积分！\n\n现在可以开始生成专属人物造型了，每次生成消耗10积分。',
              confirmText: '开始造型',
              cancelText: '稍后生成',
              success: (modalRes) => {
                if (modalRes.confirm) {
                  // 如果已经有头像，可以直接开始生成
                  if (this.data.userAvatar && this.data.selectedGender) {
                    this.startGeneration()
                  } else {
                    // 否则提示用户上传头像或选择造型
                    wx.showToast({
                      title: '请先上传照片并选择造型类型',
                      icon: 'none',
                      duration: 2000
                    })
                  }
                }
              }
            })
          }
        }, 1000)
      })
      .catch(err => {
        wx.hideLoading()
        console.error('登录失败：', err)
        this.setData({
          isLoggingIn: false
        })
        
        // 如果是用户取消授权，不显示错误提示
        if (err.errMsg && err.errMsg.includes('cancel')) {
          wx.showToast({
            title: '您取消了授权',
            icon: 'none',
            duration: 1500
          })
        } else {
          wx.showToast({
            title: '登录失败，请重试',
            icon: 'none',
            duration: 2000
          })
        }
      })
  },



  // 手动刷新用户信息
  refreshUserInfo() {
    if (app.globalData.openId) {
      app.getUserInfo().then((data) => {
        this.setData({
          userInfo: app.globalData.userInfo,
          points: app.globalData.points,
          generateCount: app.globalData.generateCount,
          userInviteCode: app.globalData.userInviteCode,
          inviteQRCodeUrl: app.globalData.inviteQRCodeUrl,
        })
        wx.showToast({
          title: '用户信息已更新',
          icon: 'success',
          duration: 1500
        })
      }).catch((err) => {
        console.error('刷新用户信息失败：', err)
        wx.showToast({
          title: '刷新失败，请重试',
          icon: 'none',
          duration: 2000
        })
      })
    } else {
      wx.showToast({
        title: '请先登录',
        icon: 'none',
        duration: 2000
      })
    }
  },

  // 显示邀请分享弹窗
  showInviteModal() {
    wx.showModal({
      title: '积分不足',
      content: `您的积分不足10分，无法生成发型。邀请好友可获得积分奖励！\n\n当前积分：${this.data.points}分\n需要积分：10分`,
      confirmText: '邀请好友',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          // 设置邀请分享状态
          this.setInviteSharing(true)
          
          // 直接触发微信自带的分享弹窗
          wx.showShareMenu({
            withShareTicket: true,
            menus: ['shareAppMessage', 'shareTimeline']
          })
          
          // 给用户一个视觉提示
          wx.showToast({
            title: '请点击右上角【···】分享',
            icon: 'none',
            duration: 3000
          })
        }
      }
    })
  },

  // 显示邀请分享详细界面
  showInviteShareModal() {
    // 确保有邀请码
    if (!this.data.userInviteCode) {
      wx.showToast({
        title: '邀请码生成中，请稍候',
        icon: 'none',
        duration: 2000
      })
      return
    }

    // 显示邀请分享的详细信息
    wx.showModal({
      title: '邀请好友获得积分',
      content: `邀请1位好友注册可获得20积分奖励！\n\n您的邀请码：${this.data.userInviteCode}\n\n分享给好友，让他们使用您的邀请码注册即可获得积分。`,
      confirmText: '分享给好友',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          // 设置邀请分享状态
          this.setInviteSharing(true)
          
          // 直接触发微信自带的分享弹窗
          wx.showShareMenu({
            withShareTicket: true,
            menus: ['shareAppMessage', 'shareTimeline']
          })
          
          // 给用户一个视觉提示
          wx.showToast({
            title: '请点击右上角【···】分享',
            icon: 'none',
            duration: 3000
          })
        }
      }
    })
  },

  // 触发分享功能
  triggerShare() {
    // 显示分享操作菜单
    wx.showActionSheet({
      itemList: ['分享给微信好友', '生成分享图片'],
      success: (res) => {
        if (res.tapIndex === 0) {
          // 分享给微信好友
          this.shareInviteToFriend()
        } else if (res.tapIndex === 1) {
          // 生成分享图片
          this.generateInviteShareImage()
        }
      },
      fail: () => {
        // 用户取消了操作
      }
    })
  },

  // 分享邀请给微信好友
  shareInviteToFriend() {
    // 设置邀请分享状态
    this.setInviteSharing(true)
    
    wx.showModal({
      title: '分享邀请码',
      content: `点击右上角的【···】按钮，选择【发送给朋友】即可分享您的邀请码给好友！\n\n您的邀请码：${this.data.userInviteCode}`,
      showCancel: true,
      cancelText: '取消',
      confirmText: '知道了',
      success: (res) => {
        if (res.confirm) {
          // 确保分享菜单开启，并设置分享内容
          wx.showShareMenu({
            withShareTicket: true,
            menus: ['shareAppMessage', 'shareTimeline']
          })
          
          // 给用户一个视觉提示，指向右上角
          wx.showToast({
            title: '请点击右上角【···】分享',
            icon: 'none',
            duration: 3000
          })
        } else {
          // 用户取消时重置分享状态
          this.setInviteSharing(false)
        }
      },
      fail: () => {
        // 失败时重置分享状态
        this.setInviteSharing(false)
      }
    })
  },

  // 生成邀请分享图片
  generateInviteShareImage() {
    if (!this.data.inviteQRCodeUrl) {
      wx.showToast({
        title: '邀请码图片生成中，请稍候',
        icon: 'none',
        duration: 2000
      })
      return
    }

    wx.showLoading({
      title: '正在生成分享图...',
      mask: true
    })

    // 下载邀请码图片
    wx.downloadFile({
      url: this.data.inviteQRCodeUrl,
      success: (res) => {
        if (res.statusCode === 200) {
          // 创建邀请分享画布
          this.createInviteShareCanvas(res.tempFilePath)
        } else {
          wx.hideLoading()
          wx.showToast({
            title: '下载邀请码图片失败',
          icon: 'none'
        })
        }
      },
      fail: () => {
        wx.hideLoading()
        wx.showToast({
          title: '下载邀请码图片失败',
          icon: 'none'
        })
      }
    })
  },

  // 创建邀请分享画布
  createInviteShareCanvas(qrCodePath) {
    const ctx = wx.createCanvasContext('shareCanvas')
    const canvasWidth = 750
    const canvasHeight = 1334

    // 设置背景
    ctx.setFillStyle('#ffffff')
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)

    // 绘制渐变背景
    const gradient = ctx.createLinearGradient(0, 0, 0, canvasHeight)
    gradient.addColorStop(0, '#667eea')
    gradient.addColorStop(1, '#764ba2')
    ctx.setFillStyle(gradient)
    ctx.fillRect(0, 0, canvasWidth, 400)

    // 绘制标题
    ctx.setFillStyle('#ffffff')
    ctx.setFontSize(48)
    ctx.setTextAlign('center')
    ctx.fillText('紫色AI造型师', canvasWidth / 2, 120)
    
    ctx.setFontSize(32)
    ctx.fillText('邀请好友获得积分', canvasWidth / 2, 180)

    // 绘制邀请码区域
    ctx.setFillStyle('#ffffff')
    ctx.fillRect(50, 250, canvasWidth - 100, 200)
    
    ctx.setFillStyle('#333333')
    ctx.setFontSize(36)
    ctx.setTextAlign('center')
    ctx.fillText('您的邀请码', canvasWidth / 2, 320)
    
    ctx.setFillStyle('#667eea')
    ctx.setFontSize(48)
    ctx.setFontWeight('bold')
    ctx.fillText(this.data.userInviteCode, canvasWidth / 2, 380)

    // 绘制二维码
    const qrSize = 300
    const qrX = (canvasWidth - qrSize) / 2
    const qrY = 500
    
    // 绘制二维码背景
    ctx.setFillStyle('#f8f9fa')
    ctx.fillRect(qrX - 20, qrY - 20, qrSize + 40, qrSize + 40)
    
    // 绘制二维码图片
    ctx.drawImage(qrCodePath, qrX, qrY, qrSize, qrSize)

    // 绘制说明文字
    ctx.setFillStyle('#666666')
    ctx.setFontSize(28)
    ctx.setTextAlign('center')
    ctx.fillText('扫描二维码或使用邀请码注册', canvasWidth / 2, qrY + qrSize + 60)
    
    ctx.setFontSize(24)
    ctx.fillText('邀请1位好友可获得5积分奖励', canvasWidth / 2, qrY + qrSize + 100)

    // 绘制底部装饰
    ctx.setFillStyle('#e8eaf6')
    ctx.fillRect(0, canvasHeight - 100, canvasWidth, 100)

    ctx.setFillStyle('#999999')
    ctx.setFontSize(20)
    ctx.fillText('紫色AI造型师 - 让AI帮你找到最适合的发型', canvasWidth / 2, canvasHeight - 50)

    // 绘制画布
    ctx.draw(false, () => {
      wx.hideLoading()
      
      // 保存图片到相册
      wx.canvasToTempFilePath({
        canvasId: 'shareCanvas',
        success: (res) => {
          this.saveInviteImageToAlbum(res.tempFilePath)
        },
        fail: (err) => {
          console.error('生成邀请分享图片失败：', err)
          wx.showToast({
            title: '生成分享图片失败',
            icon: 'none'
          })
        }
      })
    })
  },

  // 保存邀请图片到相册
  saveInviteImageToAlbum(filePath) {
    wx.saveImageToPhotosAlbum({
      filePath: filePath,
      success: () => {
        wx.showModal({
          title: '保存成功',
          content: '邀请分享图片已保存到相册，您可以分享给好友了！',
          showCancel: false,
          confirmText: '知道了'
        })
      },
      fail: (err) => {
        console.error('保存邀请图片失败：', err)
        if (err.errMsg.includes('auth deny')) {
          wx.showModal({
            title: '保存失败',
            content: '需要您授权保存图片到相册，请在设置中开启相册权限。',
            showCancel: false,
            confirmText: '知道了'
          })
        } else {
          wx.showToast({
            title: '保存失败，请重试',
            icon: 'none'
          })
        }
      }
    })
  },

  // 设置邀请分享状态
  setInviteSharing(isInviteSharing) {
    this.setData({
      isInviteSharing: isInviteSharing
    })
    
    // 如果是邀请分享，设置定时器在30秒后自动重置状态
    if (isInviteSharing) {
      if (this.inviteSharingTimer) {
        clearTimeout(this.inviteSharingTimer)
      }
      this.inviteSharingTimer = setTimeout(() => {
        this.setData({
          isInviteSharing: false
        })
      }, 30000) // 30秒后自动重置
    } else {
      // 如果取消邀请分享，清除定时器
      if (this.inviteSharingTimer) {
        clearTimeout(this.inviteSharingTimer)
        this.inviteSharingTimer = null
      }
    }
  },




})
