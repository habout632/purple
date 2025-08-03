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
        duration: '5-10秒',
        quality: '高质量',
        speed: '快速'
      },
      {
        key: 'veo3',
        name: 'VEO3',
        icon: '🎥',
        description: '顶级质量，支持音频生成',
        duration: '5-8秒',  
        quality: '顶级质量',
        speed: '较慢'
      }
    ],
    
    // 生成参数
    videoPrompt: '',
    
    // 生成状态
    isGenerating: false,
    progress: 0,
    progressText: '准备中...',
    
    // 结果
    videoUrl: '',
    
    // 用户信息
    userInfo: null,
    points: 0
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

  // 生成默认提示词
  generateDefaultPrompt(petStyle) {
    if (!petStyle) return 'The pet moves naturally with gentle animations'
    
    const styleBasedPrompts = {
      'chef': 'The pet chef waves its paws, kitchen utensils move around, steam rises from cooking',
      'doctor': 'The pet doctor examines with stethoscope, medical tools glow softly',
      'halloween': 'Spooky Halloween atmosphere, mysterious fog swirls, pumpkins glow',
      'dragon': 'Majestic dragon pet breathes colorful mist, scales shimmer with magic',
      'ninja': 'Ninja pet performs swift movements, throwing stars sparkle in moonlight',
      'panda': 'Cute panda pet munches bamboo, rolls playfully with gentle movements',
      'angel': 'Angelic pet with glowing wings, divine light radiates peacefully'
    }
    
    return styleBasedPrompts[petStyle.style] || `The ${petStyle.name} pet moves gracefully with magical sparkles and gentle animations`
  },

  // 选择模型
  selectModel(e) {
    const modelKey = e.currentTarget.dataset.model
    this.setData({
      selectedModel: modelKey
    })
    console.log('选择模型:', modelKey)
  },

  // 输入提示词
  onPromptInput(e) {
    this.setData({
      videoPrompt: e.detail.value
    })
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
    
    const requestBody = VIDEO_CONFIG.buildRequestBody('wan_2_2_5b', {
      image_url: this.data.styledImage,
      prompt: this.data.videoPrompt || VIDEO_CONFIG.generateStylePrompt(this.data.petStyle)
    })

    console.log('WAN 2.2 请求参数:', {
      url: config.api_url,
      body: requestBody
    })

    return this.callVideoAPI(config.api_url, requestBody)
  },

  // 使用VEO3生成视频
  async generateWithVEO3() {
    const config = VIDEO_CONFIG.getModelConfig('veo3')
    
    this.updateProgress(10, '准备VEO3模型...')
    
    const requestBody = VIDEO_CONFIG.buildRequestBody('veo3', {
      image_url: this.data.styledImage,
      prompt: this.data.videoPrompt || VIDEO_CONFIG.generateStylePrompt(this.data.petStyle)
    })

    console.log('VEO3 请求参数:', {
      url: config.api_url,
      body: requestBody
    })

    return this.callVideoAPI(config.api_url, requestBody)
  },

  // 调用视频API
  async callVideoAPI(apiUrl, requestBody) {
    return new Promise((resolve, reject) => {
      this.updateProgress(20, '发送请求...')
      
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
        header: {
          'Authorization': `Key ${VIDEO_CONFIG.API_KEY}`,
          'Content-Type': 'application/json'
        },
        data: requestBody,
        success: (response) => {
          console.log('API响应:', response)
          console.log('API响应数据:', response.data)
          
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
          console.error('API请求失败:', error)
          reject(new Error('网络请求失败'))
        }
      })
    })
  },

  // 轮询结果
  pollForResult(requestId, resolve, reject) {
    const pollInterval = 3000 // 3秒轮询一次
    let attempts = 0
    const maxAttempts = 60 // 最多轮询3分钟
    
    const poll = () => {
      attempts++
      this.updateProgress(20 + Math.min(70, attempts * 2), `生成中... (${attempts}/${maxAttempts})`)
      
                    wx.request({
        url: `https://fal.run/fal-ai/queue/requests/${requestId}`,
        method: 'GET',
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
                reject(new Error('生成超时，请重试'))
              } else {
                setTimeout(poll, pollInterval)
              }
            } else {
              // 未知状态，继续轮询或超时
              if (attempts >= maxAttempts) {
                reject(new Error('生成超时，请重试'))
              } else {
                setTimeout(poll, pollInterval)
              }
            }
          } else {
            console.error('轮询请求失败:', response)
            if (attempts >= maxAttempts) {
              reject(new Error('轮询失败'))
            } else {
              setTimeout(poll, pollInterval)
            }
          }
        },
        fail: (error) => {
          console.error('轮询失败:', error)
          if (attempts >= maxAttempts) {
            reject(new Error('轮询失败'))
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
    if (!this.data.videoUrl) return
    
    wx.showLoading({
      title: '保存中...'
    })
    
    wx.downloadFile({
      url: this.data.videoUrl,
      success: (res) => {
        if (res.statusCode === 200) {
          wx.saveVideoToPhotosAlbum({
            filePath: res.tempFilePath,
            success: () => {
              wx.hideLoading()
              wx.showToast({
                title: '保存成功',
                icon: 'success'
              })
            },
            fail: () => {
              wx.hideLoading()
              wx.showToast({
                title: '保存失败',
                icon: 'none'
              })
            }
          })
        }
      },
      fail: () => {
        wx.hideLoading()
        wx.showToast({
          title: '下载失败',
          icon: 'none'
        })
      }
    })
  },

  // 分享视频
  shareVideo() {
    if (!this.data.videoUrl) return
    
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    })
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