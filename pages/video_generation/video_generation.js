// 视频生成页面
const app = getApp()
const API_CONFIG = require('../../config/api.js')
const VIDEO_CONFIG = require('../../config/video.js')

Page({
  data: {
    // 传入的数据
    originalImage: '',
    styledImage: '',
    petStyle: null,
    
    // 当前步骤
    step: 0, // 0: 选择模型, 1: 生成中, 2: 结果展示
    
    // 模型选择
    selectedModel: 'wan_2_2_5b', // 默认选择WAN 2.2
    models: [
      {
        key: 'wan_2_2_5b',
        name: 'WAN 2.2 5B',
        icon: '🎬',
        description: '支持提示词，快速生成高质量视频',
        duration: '视频时长3-5秒',
        quality: '高质量',
        speed: '生成速度快，大约1分钟'
      },
      {
        key: 'veo3',
        name: 'VEO3',
        icon: '🎥',
        description: '顶级质量，支持音频生成',
        duration: '视频时长8秒',  
        quality: '顶级质量',
        speed: '生成速度较慢，3-5分钟'
      },
      {
        key: 'hailuo_v2',
        name: 'Hailuo-V2',
        icon: '🌊',
        description: 'MiniMax最新模型，智能提示词优化',
        duration: '视频时长6秒/10秒',
        quality: '高质量',
        speed: '生成速度中等，大约4分钟'
      },
      {
        key: 'seedance_v1_pro',
        name: 'SeedanceV1 Pro',
        icon: '💫',
        description: '字节跳动专业级，支持长时长生成',
        duration: '视频时长3-12秒',
        quality: '专业级质量',
        speed: '生成速度中等，大约4分钟'
      }
    ],
    
    // 生成参数
    videoPrompt: '',
    videoDuration: 5, // 默认5秒
    maxDuration: 10, // 最大时长，会在onLoad时根据模型动态设置
    generateAudio: false, // VEO3音效开关
    promptOptimizer: true, // Hailuo-V2提示词优化开关
    
    // 生成状态
    isGenerating: false,
    progress: 0,
    progressText: '准备中...',
    
    // 结果
    videoUrl: '',
    
    // 用户信息
    userInfo: null,
    points: 0,

    // 分享数据
    shareData: null
  },

  onLoad(options) {
    console.log('video_generation onLoad', options)
    
    // 解析传入的数据
    if (options.data) {
      try {
        const videoData = JSON.parse(decodeURIComponent(options.data))
        console.log('接收到的视频数据:', videoData)
        
        this.setData({
          originalImage: videoData.originalImage,
          styledImage: videoData.styledImage,
          petStyle: videoData.petStyle,
          videoPrompt: this.generateDefaultPrompt(videoData.petStyle)
        })
      } catch (e) {
        console.error('解析视频数据失败:', e)
        wx.showToast({
          title: '数据解析失败',
          icon: 'none'
        })
      }
    }

    // 加载用户信息
    this.loadUserInfo()

    // 设置默认模型的最大时长
    const defaultModelConfig = VIDEO_CONFIG.getModelConfig(this.data.selectedModel)
    const maxDuration = typeof defaultModelConfig.max_duration === 'string' 
      ? parseInt(defaultModelConfig.max_duration.replace('s', '')) 
      : defaultModelConfig.max_duration
    
    this.setData({
      maxDuration: maxDuration
    })
  },

  // 加载用户信息
  loadUserInfo() {
    if (app.globalData.userInfo) {
      this.setData({
        userInfo: app.globalData.userInfo,
        points: app.globalData.points
      })
    }
  },

  // 生成默认提示词 (显示中文)
  generateDefaultPrompt(petStyle) {
    if (!petStyle) return '宠物自然摆动，带有轻柔动画效果'
    
    const promptData = VIDEO_CONFIG.generateStylePrompt(petStyle)
    return promptData.chinese || '宠物优雅地移动，带有魔法火花和轻柔动画效果'
  },

  // 获取英文提示词用于API调用
  getEnglishPrompt(petStyle, userPrompt) {
    if (userPrompt && userPrompt.trim()) {
      // 检测是否包含中文字符
      const chineseRegex = /[\u4e00-\u9fa5]/
      if (chineseRegex.test(userPrompt)) {
        // 如果包含中文，使用基于风格的英文模板，并添加用户描述的基本含义
        const promptData = VIDEO_CONFIG.generateStylePrompt(petStyle)
        const baseEnglish = promptData.english || 'The pet moves naturally with gentle animations'
        
        // 简单的中文关键词映射到英文
        let englishElements = []
        if (userPrompt.includes('摇尾巴') || userPrompt.includes('尾巴')) englishElements.push('tail wagging')
        if (userPrompt.includes('眨眼') || userPrompt.includes('眼睛')) englishElements.push('eyes blinking')
        if (userPrompt.includes('走路') || userPrompt.includes('移动')) englishElements.push('walking naturally')
        if (userPrompt.includes('跳跃') || userPrompt.includes('跳')) englishElements.push('jumping playfully')
        if (userPrompt.includes('转头') || userPrompt.includes('看')) englishElements.push('looking around curiously')
        if (userPrompt.includes('睡觉') || userPrompt.includes('休息')) englishElements.push('resting peacefully')
        
        if (englishElements.length > 0) {
          return `${baseEnglish}, ${englishElements.join(', ')}`
        } else {
          return baseEnglish
        }
      } else {
        // 如果是英文输入，直接使用
        return userPrompt
      }
    }
    
    // 没有用户输入，使用基于风格的英文模板
    const promptData = VIDEO_CONFIG.generateStylePrompt(petStyle)
    return promptData.english || 'The pet moves naturally with gentle animations'
  },

  // 选择模型
  selectModel(e) {
    const modelKey = e.currentTarget.dataset.model
    const modelConfig = VIDEO_CONFIG.getModelConfig(modelKey)
    
    // 处理max_duration，可能是数字或字符串格式(如"8s")
    const maxDuration = typeof modelConfig.max_duration === 'string' 
      ? parseInt(modelConfig.max_duration.replace('s', '')) 
      : modelConfig.max_duration
    
    // 为Hailuo-V2设置默认时长
    let defaultDuration = this.data.videoDuration
    if (modelKey === 'hailuo_v2') {
      defaultDuration = 6 // Hailuo-V2默认6秒
    } else {
      defaultDuration = Math.min(this.data.videoDuration, maxDuration)
    }

    this.setData({
      selectedModel: modelKey,
      maxDuration: maxDuration,
      videoDuration: defaultDuration,
      generateAudio: modelKey === 'veo3' ? this.data.generateAudio : false // 只有VEO3支持音效
    })
    console.log('选择模型:', modelKey, '最大时长:', maxDuration)
  },

  // 输入提示词
  onPromptInput(e) {
    this.setData({
      videoPrompt: e.detail.value
    })
  },

  // 调整视频时长
  onDurationChange(e) {
    this.setData({
      videoDuration: e.detail.value
    })
  },

  // 切换音效开关
  onAudioToggle(e) {
    this.setData({
      generateAudio: e.detail.value
    })
    console.log('音效开关:', e.detail.value)
  },

  // 切换提示词优化开关
  onPromptOptimizerToggle(e) {
    this.setData({
      promptOptimizer: e.detail.value
    })
    console.log('提示词优化开关:', e.detail.value)
  },

  // 选择Hailuo-V2时长
  selectHailuoDuration(e) {
    const duration = parseInt(e.currentTarget.dataset.duration)
    this.setData({
      videoDuration: duration
    })
    console.log('Hailuo-V2时长选择:', duration + '秒')
  },



  // 开始生成视频
  async startGeneration() {
    console.log('开始生成视频')
    
    // 检查积分
    const modelConfig = VIDEO_CONFIG.getModelConfig(this.data.selectedModel)
    const requiredCredits = modelConfig.cost_credits || 20
    
    if (this.data.points < requiredCredits) {
      wx.showModal({
        title: '积分不足',
        content: `生成视频需要${requiredCredits}积分，您当前积分不足`,
        showCancel: false
      })
      return
    }

    if (!this.data.styledImage) {
      wx.showToast({
        title: '缺少必要图片',
        icon: 'none'
      })
      return
    }

    // 验证图片URL格式
    if (!this.data.styledImage.startsWith('http://') && !this.data.styledImage.startsWith('https://')) {
      wx.showToast({
        title: '图片URL格式无效',
        icon: 'none'
      })
      return
    }

    console.log('验证通过，开始生成:', {
      model: this.data.selectedModel,
      imageUrl: this.data.styledImage,
      prompt: this.data.videoPrompt
    })

    this.setData({
      step: 1,
      isGenerating: true,
      progress: 0,
      progressText: '正在上传图片...'
    })

    try {
      let result
      if (this.data.selectedModel === 'veo3') {
        result = await this.generateWithVEO3()
      } else if (this.data.selectedModel === 'hailuo_v2') {
        result = await this.generateWithHailuoV2()
      } else if (this.data.selectedModel === 'seedance_v1_pro') {
        result = await this.generateWithSeedanceV1Pro()
      } else {
        result = await this.generateWithWAN22()
      }
      
      // 生成成功
      console.log('视频生成成功，结果:', result)
      this.setData({
        videoUrl: result.video_url,
        step: 2,
        isGenerating: false
      })

      // 扣除积分
      this.deductPoints(requiredCredits)
      
      wx.showToast({
        title: '视频生成成功！',
        icon: 'success'
      })
      
    } catch (error) {
      console.error('视频生成失败:', error)
      this.setData({
        isGenerating: false,
        step: 0
      })
      
      wx.showModal({
        title: '生成失败',
        content: error.message || '视频生成失败，请重试',
        showCancel: false
      })
    }
  },

  // 使用WAN 2.2生成视频
  async generateWithWAN22() {
    const config = VIDEO_CONFIG.getModelConfig('wan_2_2_5b')
    
    this.updateProgress(10, '准备WAN 2.2模型...')
    
    const englishPrompt = this.getEnglishPrompt(this.data.petStyle, this.data.videoPrompt)
    const requestBody = VIDEO_CONFIG.buildRequestBody('wan_2_2_5b', {
      image_url: this.data.styledImage,
      prompt: englishPrompt,
      num_frames: Math.round(this.data.videoDuration * 24) // 24 FPS
    })

    console.log('WAN 2.2 请求参数:', {
      url: config.api_url,
      body: requestBody
    })
    console.log('发送的英文提示词:', englishPrompt)
    console.log('用户输入的中文提示词:', this.data.videoPrompt)

    return this.callVideoAPI(config.api_url, requestBody)
  },

  // 使用VEO3生成视频
  async generateWithVEO3() {
    const config = VIDEO_CONFIG.getModelConfig('veo3')
    
    this.updateProgress(10, '准备VEO3模型...')
    
    const englishPrompt = this.getEnglishPrompt(this.data.petStyle, this.data.videoPrompt)
    const requestBody = VIDEO_CONFIG.buildRequestBody('veo3', {
      image_url: this.data.styledImage,
      prompt: englishPrompt,
      duration: "8s", // VEO3固定8秒
      generate_audio: this.data.generateAudio
    })

    console.log('VEO3 请求参数:', {
      url: config.api_url,
      body: requestBody
    })
    console.log('发送的英文提示词:', englishPrompt)
    console.log('用户输入的中文提示词:', this.data.videoPrompt)

    return this.callVideoAPI(config.api_url, requestBody)
  },

  // 使用Hailuo-V2生成视频
  async generateWithHailuoV2() {
    const config = VIDEO_CONFIG.getModelConfig('hailuo_v2')
    
    this.updateProgress(10, '准备Hailuo-V2模型...')
    
    const englishPrompt = this.getEnglishPrompt(this.data.petStyle, this.data.videoPrompt)
    // 确保duration为字符串格式，且只能是"6"或"10"
    const duration = this.data.videoDuration === 10 ? "10" : "6"
    
    const requestBody = VIDEO_CONFIG.buildRequestBody('hailuo_v2', {
      image_url: this.data.styledImage,
      prompt: englishPrompt,
      duration: duration,
      prompt_optimizer: this.data.promptOptimizer
    })

    console.log('Hailuo-V2 请求参数:', {
      url: config.api_url,
      body: requestBody
    })
    console.log('发送的英文提示词:', englishPrompt)
    console.log('用户输入的中文提示词:', this.data.videoPrompt)

    return this.callVideoAPI(config.api_url, requestBody)
  },

  // 使用SeedanceV1 Pro生成视频
  async generateWithSeedanceV1Pro() {
    const config = VIDEO_CONFIG.getModelConfig('seedance_v1_pro')
    
    this.updateProgress(10, '准备SeedanceV1 Pro模型...')
    
    const englishPrompt = this.getEnglishPrompt(this.data.petStyle, this.data.videoPrompt)
    const requestBody = VIDEO_CONFIG.buildRequestBody('seedance_v1_pro', {
      image_url: this.data.styledImage,
      prompt: englishPrompt,
      duration: this.data.videoDuration.toString()
    })

    console.log('SeedanceV1 Pro 请求参数:', {
      url: config.api_url,
      body: requestBody
    })
    console.log('发送的英文提示词:', englishPrompt)
    console.log('用户输入的中文提示词:', this.data.videoPrompt)

    return this.callVideoAPI(config.api_url, requestBody)
  },

  // 调用视频API
  async callVideoAPI(apiUrl, requestBody) {
    return new Promise((resolve, reject) => {
      this.updateProgress(20, '发送请求...')
      
      const startTime = Date.now()
      console.log('准备发送API请求:', {
        url: apiUrl,
        method: 'POST',
        headers: {
          'Authorization': `Key ${VIDEO_CONFIG.API_KEY}`,
          'Content-Type': 'application/json'
        },
        data: requestBody
      })
      
      wx.request({
        url: apiUrl,
        method: 'POST',
        timeout: 600000, // 10分钟超时 (600秒 * 1000毫秒)
        header: {
          'Authorization': `Key ${VIDEO_CONFIG.API_KEY}`,
          'Content-Type': 'application/json'
        },
        data: requestBody,
        success: (response) => {
          const elapsed = Date.now() - startTime
          console.log('API响应:', response)
          console.log('API响应数据:', response.data)
          console.log(`API请求耗时: ${elapsed}ms (${Math.round(elapsed/1000)}秒)`)
          
          if (response.statusCode === 200) {
            // 检查是否直接返回了视频结果
            if (response.data.video_url || response.data.video?.url) {
              // 标准化响应格式
              const videoUrl = response.data.video_url || response.data.video.url
              console.log('检测到视频URL:', videoUrl)
              resolve({
                ...response.data,
                video_url: videoUrl
              })
            } else if (response.data.request_id) {
              // 异步任务，需要轮询
              this.pollForResult(response.data.request_id, resolve, reject)
            } else {
              reject(new Error('API响应格式异常'))
            }
          } else {
            console.error('API请求失败详情:', {
              statusCode: response.statusCode,
              data: response.data,
              header: response.header
            })
            const errorMsg = response.data?.detail || response.data?.error || `API请求失败: ${response.statusCode}`
            reject(new Error(errorMsg))
          }
        },
        fail: (error) => {
          const elapsed = Date.now() - startTime
          console.error('API请求失败:', error)
          console.error('错误详情:', {
            errMsg: error.errMsg,
            errno: error.errno,
            timeout: '600000ms (10分钟)',
            apiUrl: apiUrl,
            elapsed: `${elapsed}ms (${Math.round(elapsed/1000)}秒)`
          })
          
          if (error.errMsg && error.errMsg.includes('time out')) {
            reject(new Error('API请求超时（10分钟），AI模型生成时间较长，请稍后重试'))
          } else {
            reject(new Error('网络请求失败'))
          }
        }
      })
    })
  },

  // 轮询结果
  pollForResult(requestId, resolve, reject) {
    const pollInterval = 3000 // 3秒轮询一次
    let attempts = 0
    const maxAttempts = 200 // 最多轮询10分钟 (200次 * 3秒 = 600秒)
    
    const poll = () => {
      attempts++
      this.updateProgress(20 + Math.min(70, attempts * 2), `生成中... (${attempts}/${maxAttempts}) 最长等待10分钟`)
      
                    wx.request({
        url: `https://fal.run/fal-ai/queue/requests/${requestId}`,
        method: 'GET',
        timeout: 600000, // 10分钟超时 (600秒 * 1000毫秒)
        header: {
          'Authorization': `Key ${VIDEO_CONFIG.API_KEY}`
        },
        success: (response) => {
          console.log('轮询响应:', response)
          console.log('轮询响应数据:', response.data)
          
          if (response.statusCode === 200) {
            if (response.data.status === 'completed') {
              this.updateProgress(100, '生成完成！')
              // 标准化响应格式
              const videoUrl = response.data.video_url || response.data.video?.url
              resolve({
                ...response.data,
                video_url: videoUrl
              })
            } else if (response.data.status === 'failed') {
              const errorMsg = response.data.error || '视频生成失败'
              reject(new Error(errorMsg))
            } else if (response.data.status === 'in_progress' || response.data.status === 'processing') {
              // 继续轮询
              if (attempts >= maxAttempts) {
                reject(new Error('生成超时（10分钟），请重试'))
              } else {
                setTimeout(poll, pollInterval)
              }
            } else {
              // 未知状态，继续轮询或超时
              if (attempts >= maxAttempts) {
                reject(new Error('生成超时（10分钟），请重试'))
              } else {
                setTimeout(poll, pollInterval)
              }
            }
          } else {
            console.error('轮询请求失败:', response)
            if (attempts >= maxAttempts) {
              reject(new Error('轮询失败（10分钟超时）'))
            } else {
              setTimeout(poll, pollInterval)
            }
          }
        },
        fail: (error) => {
          console.error('轮询失败:', error)
          if (attempts >= maxAttempts) {
            reject(new Error('轮询失败（10分钟超时）'))
          } else {
            setTimeout(poll, pollInterval)
          }
        }
      })
    }
    
    poll()
  },

  // 更新进度
  updateProgress(progress, text) {
    this.setData({
      progress: progress,
      progressText: text
    })
  },

  // 扣除积分
  deductPoints(amount) {
    const newPoints = Math.max(0, this.data.points - amount)
    this.setData({
      points: newPoints
    })
    // 同步到全局数据
    app.globalData.points = newPoints
  },

  // 预览视频
  previewVideo() {
    if (this.data.videoUrl) {
      wx.previewMedia({
        sources: [{
          url: this.data.videoUrl,
          type: 'video',
          poster: this.data.styledImage
        }],
        current: 0
      })
    }
  },

  // 保存视频
  saveVideo() {
    if (!this.data.videoUrl) {
      wx.showToast({
        title: '没有可保存的视频',
        icon: 'none'
      })
      return
    }
    
    wx.showLoading({
      title: '保存中...'
    })
    
    // 先获取用户授权
    wx.getSetting({
      success: (res) => {
        if (res.authSetting['scope.writePhotosAlbum']) {
          // 已授权，直接保存
          this.downloadAndSave()
        } else {
          // 未授权，申请授权
          wx.authorize({
            scope: 'scope.writePhotosAlbum',
            success: () => {
              this.downloadAndSave()
            },
            fail: () => {
              wx.hideLoading()
              wx.showModal({
                title: '授权提示',
                content: '需要您授权保存到相册',
                showCancel: false,
                confirmText: '去设置',
                success: (res) => {
                  if (res.confirm) {
                    wx.openSetting()
                  }
                }
              })
            }
          })
        }
      }
    })
  },

  // 下载并保存视频
  downloadAndSave() {
    // 生成带.mp4扩展名的临时文件路径
    const fileName = `video_${Date.now()}.mp4`
    
    wx.downloadFile({
      url: this.data.videoUrl,
      filePath: `${wx.env.USER_DATA_PATH}/${fileName}`,
      success: (res) => {
        console.log('下载结果:', res)
        if (res.statusCode === 200) {
          wx.saveVideoToPhotosAlbum({
            filePath: res.filePath || res.tempFilePath,
            success: () => {
              wx.hideLoading()
              wx.showToast({
                title: '保存成功',
                icon: 'success'
              })
            },
            fail: (err) => {
              console.error('保存到相册失败:', err)
              wx.hideLoading()
              
              // 如果是文件类型错误，尝试复制文件
              if (err.errMsg && err.errMsg.includes('invalid file type')) {
                this.copyAndSaveVideo(res.filePath || res.tempFilePath)
              } else {
                wx.showToast({
                  title: '保存失败，请重试',
                  icon: 'none'
                })
              }
            }
          })
        } else {
          wx.hideLoading()
          wx.showToast({
            title: '视频下载失败',
            icon: 'none'
          })
        }
      },
      fail: (err) => {
        console.error('下载失败:', err)
        wx.hideLoading()
        wx.showToast({
          title: '网络错误，下载失败',
          icon: 'none'
        })
      }
    })
  },

  // 复制并保存视频（兼容处理）
  copyAndSaveVideo(originalPath) {
    const fileManager = wx.getFileSystemManager()
    const newPath = `${wx.env.USER_DATA_PATH}/video_${Date.now()}.mp4`
    
    try {
      fileManager.copyFileSync(originalPath, newPath)
      wx.saveVideoToPhotosAlbum({
        filePath: newPath,
        success: () => {
          wx.hideLoading()
          wx.showToast({
            title: '保存成功',
            icon: 'success'
          })
        },
        fail: (err) => {
          console.error('最终保存失败:', err)
          wx.hideLoading()
          wx.showToast({
            title: '保存失败，请联系客服',
            icon: 'none'
          })
        }
      })
    } catch (e) {
      console.error('文件复制失败:', e)
      wx.hideLoading()
      wx.showToast({
        title: '文件处理失败',
        icon: 'none'
      })
    }
  },

  // 分享视频
  shareVideo() {
    if (!this.data.videoUrl) {
      wx.showToast({
        title: '没有可分享的视频',
        icon: 'none'
      })
      return
    }
    
    wx.showActionSheet({
      itemList: ['分享给微信好友', '保存视频链接到剪贴板'],
      success: (res) => {
        if (res.tapIndex === 0) {
          // 分享给好友 - 设置分享数据
          this.setData({
            shareData: {
              title: '看看我的AI宠物视频！',
              path: `/pages/video_generation/video_generation?videoUrl=${encodeURIComponent(this.data.videoUrl)}`,
              imageUrl: this.data.styledImage
            }
          })
          
          wx.showModal({
            title: '分享提示',
            content: '请点击右上角菜单选择"转发"来分享给好友',
            showCancel: false,
            confirmText: '知道了'
          })
        } else if (res.tapIndex === 1) {
          // 复制视频链接
          wx.setClipboardData({
            data: this.data.videoUrl,
            success: () => {
              wx.showToast({
                title: '视频链接已复制',
                icon: 'success'
              })
            },
            fail: () => {
              wx.showToast({
                title: '复制失败',
                icon: 'none'
              })
            }
          })
        }
      },
      fail: (err) => {
        console.log('分享取消:', err)
      }
    })
  },

  // 页面分享配置
  onShareAppMessage() {
    if (this.data.shareData) {
      return this.data.shareData
    }
    
    return {
      title: '我的AI宠物视频生成器',
      path: '/pages/index/index',
      imageUrl: this.data.styledImage || '/images/pet-chef.jpg'
    }
  },

  // 重新生成
  regenerate() {
    this.setData({
      step: 0,
      videoUrl: '',
      progress: 0
    })
  },

  // 返回上一页
  goBack() {
    wx.navigateBack()
  }
}) 