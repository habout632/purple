// 获取应用实例和配置
const app = getApp()
const API_CONFIG = require('../../config/api.js')
const PET_CONFIG = require('../../config/pet.js')

Page({
  data: {
    step: 0, // 当前步骤：0-欢迎页面，1-选择造型，1.5-变化动画，2-展示结果
    petAvatar: '', // 宠物上传的头像
    
    // 宠物造型选择相关
    selectedPetStyle: null, // 选中的宠物造型
    
    // 萌宠造型选项
    petStyles: PET_CONFIG.PET_STYLES,
    chineseStyles: [], // 中国特色造型
    internationalStyles: [], // 国外经典造型
    currentTab: 'chinese', // 当前选中的标签：'chinese' 或 'international'
    
    resultImage: '', // 造型结果图
    isProcessing: false, // 是否正在处理
    progressWidth: 0, // 进度条宽度
    progressText: '准备中...', // 进度文本
    elapsedTime: '0.0', // 已用时间
    aiStartTime: null, // 用于记录AI处理开始时间
    transformStartTime: null, // 用于记录整个过程的开始时间
    aiProcessing: false, // AI是否正在处理
    aiCompleted: false, // AI是否已完成
    
    userInfo: null,
    points: 0,
    designCount: 0
  },

  onLoad() {
    // 页面加载时的初始化
    wx.showLoading({
      title: '正在加载...',
      mask: true
    })
    
    // 检查宠物配置
    if (!PET_CONFIG.validateConfig()) {
      PET_CONFIG.debugWarn('宠物配置验证失败')
    }
    
    // 加载宠物造型数据
    this.loadPetStyles()
    
    setTimeout(() => {
      wx.hideLoading()
    }, 1000)

    // 监听用户信息变化
    const updateUserInfo = () => {
      if (app.globalData.userInfo) {
        this.setData({
          userInfo: app.globalData.userInfo,
          points: app.globalData.points,
          designCount: app.globalData.designCount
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

  onUnload() {
    // 清理定时器
    if (this.userInfoTimer) {
      clearInterval(this.userInfoTimer)
    }
    if (this.progressTimer) {
      clearInterval(this.progressTimer)
    }
  },

  // 加载宠物造型数据
  loadPetStyles() {
    // 按模型分组造型
    const chineseStyles = PET_CONFIG.PET_STYLES.filter(style => style.model === 'seededit')
    const internationalStyles = PET_CONFIG.PET_STYLES.filter(style => style.model === 'flux_kontext_pro')
    
    this.setData({
      chineseStyles: chineseStyles,
      internationalStyles: internationalStyles
    })
    
    // 验证宠物造型数据已加载
    PET_CONFIG.debugLog('宠物造型数据加载完成', {
      totalStyles: this.data.petStyles.length,
      chineseStyles: chineseStyles.length,
      internationalStyles: internationalStyles.length
    })
  },

  // 上传宠物头像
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
                petAvatar: res.tempFilePaths[0],
                step: 1
              })
              wx.hideLoading()
              wx.showToast({
                title: '宠物图片上传成功',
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

  // 切换造型标签
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({
      currentTab: tab
    })
    
    // 提供触觉反馈
    wx.vibrateShort()
  },

  // 选择宠物造型
  selectPetStyle(e) {
    const styleId = parseInt(e.currentTarget.dataset.id)
    
    // 从配置中根据ID查找造型
    const selectedStyle = PET_CONFIG.getPetStyleById(styleId)
    
    if (selectedStyle) {
      this.setData({
        selectedPetStyle: selectedStyle
      })

      // 提供触觉反馈
      wx.vibrateShort()
      
      wx.showToast({
        title: `已选择${selectedStyle.name}`,
        icon: 'success',
        duration: 1000
      })
    }
  },

  // 开始造型生成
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
        content: '🎁 登录即可获得免费积分！\n\n• 登录获得50免费积分\n• 生成宠物造型需消耗10积分\n• 每次生成都是独特的AI魔法✨',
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
        content: '🐕 生成宠物造型需要10积分\n\n当前积分：' + this.data.points + '\n需要积分：10\n\n💡 你可以通过以下方式获得积分：\n• 邀请好友注册\n• 分享作品到朋友圈',
        confirmText: '知道了',
        showCancel: false
      })
      return
    }

    // 检查是否选择了宠物造型
    if (!this.data.selectedPetStyle) {
      wx.showToast({
        title: '请先选择一个萌宠造型',
        icon: 'none',
        duration: 2000
      })
      return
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
      title: '开始AI宠物造型设计',
      icon: 'success',
      duration: 1500
    })

    // 延迟一下再进入变化动画步骤
    setTimeout(() => {
      this.startTransformationAnimation()
    }, 500)
  },

  // 开始变化动画和进度模拟
  startTransformationAnimation() {
    // 重新设计进度步骤，前端动画和后台AI处理并行进行
    const progressSteps = [
      { width: 10, text: '🔍 正在分析宠物图片特征...', delay: 600 },
      { width: 20, text: '🐕 识别宠物品种和体型...', delay: 700 },
      { width: 30, text: '🎨 解析选定的造型风格...', delay: 600 },
      { width: 40, text: '🧸 加载造型模板数据...', delay: 500 },
      { width: 50, text: '🤖 启动AI智能引擎...', delay: 800 },
      { width: 60, text: '⚡ AI正在理解宠物造型需求...', delay: 900 },
      { width: 70, text: '🎭 生成个性化宠物造型方案...', delay: 1000 },
      { width: 80, text: '✨ 调整造型与宠物特征匹配度...', delay: 800 },
      { width: 90, text: '🔧 精细优化造型细节...', delay: 700 }
    ]

    let currentStep = 0
    let startTime = Date.now()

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

  // 处理用户登录
  handleLogin() {
    wx.showLoading({
      title: '登录中...',
      mask: true
    })

    // 调用全局app的登录方法
    app.login()
      .then(data => {
        wx.hideLoading()
        
        // 更新页面数据，从app.globalData获取最新信息
        this.setData({
          userInfo: app.globalData.userInfo,
          points: app.globalData.points,
          designCount: app.globalData.designCount || 0
        })

        wx.showToast({
          title: '🎉 登录成功！获得50积分',
          icon: 'success',
          duration: 2000
        })

        // 登录成功后，检查是否可以开始生成
        setTimeout(() => {
          if (this.data.points >= 10) {
            wx.showModal({
              title: '登录成功',
              content: '🎁 恭喜获得50免费积分！\n\n现在可以开始生成专属宠物造型了，每次生成消耗10积分。',
              confirmText: '开始生成',
              cancelText: '稍后生成',
              success: (modalRes) => {
                if (modalRes.confirm) {
                  // 自动开始生成流程
                  this.startGeneration()
                }
              }
            })
          }
        }, 1000)
      })
      .catch(err => {
        wx.hideLoading()
        console.error('登录失败：', err)
        
        // 更友好的错误处理
        if (err.message && err.message.includes('getUserProfile')) {
          wx.showModal({
            title: '登录方式说明',
            content: '由于微信政策更新，请通过首页的登录按钮进行登录，或者在个人中心页面登录。\n\n登录后即可获得50免费积分！',
            confirmText: '去首页登录',
            cancelText: '稍后再说',
            success: (res) => {
              if (res.confirm) {
                wx.switchTab({
                  url: '/pages/index/index'
                })
              }
            }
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
          progressText: '🎉 宠物造型魔法大功告成！'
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
            progressText: '🔮 AI造型师正在施展终极宠物魔法...'
          })
        }
      } else {
        // AI还未开始或出错，继续等待
        this.setData({
          progressText: '⏳ 等待AI造型师准备就绪...'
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
    if (!PET_CONFIG.API_KEY) {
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
      const imageBase64 = await this.convertImageToBase64(this.data.petAvatar)
      
      // 使用宠物配置生成提示词
      const dynamicPrompt = PET_CONFIG.generatePetPrompt(this.data.selectedPetStyle)
      
      // 打印调试信息
      API_CONFIG.debugLog('=== 宠物造型 AI 请求调试信息 ===')
      API_CONFIG.debugLog('选择的宠物造型:', this.data.selectedPetStyle?.name || '未选择')
      API_CONFIG.debugLog('动态生成的提示词:', dynamicPrompt)
      API_CONFIG.debugLog('图片Base64长度:', imageBase64.length)
      API_CONFIG.debugLog('==================================')
      
      // 根据宠物造型的模型配置选择正确的API配置
      const selectedModel = this.data.selectedPetStyle.model || PET_CONFIG.DEFAULT_MODEL
      const modelConfig = PET_CONFIG.MODELS[selectedModel]
      
      if (!modelConfig) {
        throw new Error(`未找到模型配置: ${selectedModel}`)
      }

      // 构建API配置
      const apiConfig = {
        baseUrl: modelConfig.api_url,
        modelType: selectedModel,
        useLora: false
      }

      // 构建请求数据，根据模型类型使用不同的参数
      let requestData = {
        prompt: dynamicPrompt,
        image_url: imageBase64,
        ...modelConfig.parameters
      }

      // 如果是SeedEdit模型，使用不同的参数结构
      if (selectedModel === 'seededit') {
        requestData = {
          prompt: dynamicPrompt,
          image_url: imageBase64,
          ...modelConfig.parameters
        }
      } else {
        // Flux Kontext Pro 或其他模型
        requestData = {
          prompt: dynamicPrompt,
          image_url: imageBase64,
          ...modelConfig.parameters
        }
      }
      
      // 调试日志：确认模型配置应用
      API_CONFIG.debugLog('🐾 === 宠物造型模型配置 ===')
      API_CONFIG.debugLog('选中的模型:', selectedModel)
      API_CONFIG.debugLog('模型配置:', modelConfig)
      API_CONFIG.debugLog('API端点:', apiConfig.baseUrl)
      API_CONFIG.debugLog('请求参数:', requestData)
      API_CONFIG.debugLog('===================================')

      // 添加随机种子
      requestData.seed = Math.floor(Math.random() * 2147483647)

      // 最终API调用前的汇总日志
      API_CONFIG.debugLog('🚀 === 即将发起宠物造型 API 调用 ===')
      API_CONFIG.debugLog('最终确认 - 使用模型:', apiConfig.modelType)
      API_CONFIG.debugLog('最终确认 - API端点:', apiConfig.baseUrl)
      API_CONFIG.debugLog('最终确认 - 提示词:', requestData.prompt)
      API_CONFIG.debugLog('最终确认 - 随机种子:', requestData.seed)
      API_CONFIG.debugLog('========================================')

      const response = await this.callFalAI(requestData, apiConfig)
      
      if (response.success) {
        let imageUrl = null;
        
        // 根据不同模型的返回格式获取图片URL
        if (selectedModel === 'seededit') {
          // SeedEdit模型返回单个image对象
          if (response.data.image && response.data.image.url) {
            imageUrl = response.data.image.url;
            API_CONFIG.debugLog('✅ SeedEdit模型返回格式正确，图片URL:', imageUrl);
          } else {
            API_CONFIG.debugWarn('❌ SeedEdit模型返回格式异常:', response.data);
          }
        } else {
          // Flux Kontext Pro模型返回images数组
          if (response.data.images && response.data.images.length > 0) {
            imageUrl = response.data.images[0].url;
            API_CONFIG.debugLog('✅ Flux Kontext Pro模型返回格式正确，图片URL:', imageUrl);
          } else {
            API_CONFIG.debugWarn('❌ Flux Kontext Pro模型返回格式异常:', response.data);
          }
        }
        
        if (imageUrl) {
          // 调用消耗积分接口
          app.consumePoints(10, '生成AI宠物造型')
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
            resultImage: imageUrl,
            aiCompleted: true,
            aiProcessing: false
          })
          
          wx.showToast({
            title: '✨ 宠物造型魔法完成！',
            icon: 'success',
            duration: 2000
          })
        } else {
          // 返回格式异常，使用Canvas fallback
          API_CONFIG.debugWarn('❌ 未找到图片URL，使用Canvas fallback。完整响应:', response.data)
          this.generateResultWithCanvas()
        }
      } else {
        // API调用失败，显示错误信息并使用Canvas fallback
        API_CONFIG.debugError('❌ 宠物造型 AI API failed:', response.error)
        
        wx.showToast({
          title: 'AI服务繁忙，使用预览模式',
          icon: 'none',
          duration: 2000
        })
        
        this.generateResultWithCanvas()
      }
    } catch (error) {
      API_CONFIG.debugError('❌ 宠物造型 AI generation error:', error)
      
      wx.showToast({
        title: '网络不稳定，使用预览模式',
        icon: 'none',
        duration: 2000
      })
      
      this.generateResultWithCanvas()
    }
  },

  // 生成结果（Canvas fallback）
  generateResultWithCanvas() {
    // 模拟生成结果图片
    this.setData({
      resultImage: this.data.petAvatar, // 实际项目中这里应该是AI生成的结果图片
      aiCompleted: true,
      aiProcessing: false
    })

    // 更新用户设计次数（模拟）
    if (app.globalData.designCount !== undefined) {
      app.globalData.designCount += 1
      this.setData({
        designCount: app.globalData.designCount
      })
    }

    // 扣除积分（模拟）
    if (app.globalData.points !== undefined) {
      app.globalData.points = Math.max(0, app.globalData.points - 10)
      this.setData({
        points: app.globalData.points
      })
    }

    wx.showToast({
      title: '宠物造型设计完成！',
      icon: 'success',
      duration: 2000
    })
  },

  // 调用 fal.ai API（复制自index.js）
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
    API_CONFIG.debugLog('🌐 === 开始宠物造型 API 调用 ===')
    API_CONFIG.debugLog('调用时间:', new Date().toLocaleString())
    API_CONFIG.debugLog('模型类型:', apiConfig.modelType)
    API_CONFIG.debugLog('API端点:', apiConfig.baseUrl)
    API_CONFIG.debugLog('================================')

    return new Promise((resolve) => {
      wx.request({
        url: apiConfig.baseUrl,
        method: 'POST',
        header: {
          'Content-Type': 'application/json',
          'Authorization': `Key ${PET_CONFIG.API_KEY}`
        },
        data: requestData,
        timeout: 120000, // 2分钟超时
        success: (res) => {
          const endTime = Date.now()
          const duration = endTime - startTime
          
          API_CONFIG.debugLog('✅ 宠物造型 API 调用成功')
          API_CONFIG.debugLog('响应时间:', duration + 'ms')
          API_CONFIG.debugLog('响应状态:', res.statusCode)
          
          if (res.statusCode === 200) {
            resolve({
              success: true,
              data: res.data
            })
          } else {
            API_CONFIG.debugError('❌ 宠物造型 API 返回错误状态:', res.statusCode)
            resolve({
              success: false,
              error: `HTTP ${res.statusCode}: ${res.data?.message || '未知错误'}`
            })
          }
        },
        fail: (err) => {
          const endTime = Date.now()
          const duration = endTime - startTime
          
          API_CONFIG.debugError('❌ 宠物造型 API 调用失败')
          API_CONFIG.debugError('失败时间:', duration + 'ms')
          API_CONFIG.debugError('错误信息:', err.errMsg)
          
          resolve({
            success: false,
            error: err.errMsg || '网络请求失败'
          })
        }
      })
    })
  },

  // 图片转base64（复制自index.js）
  convertImageToBase64(imagePath) {
    return new Promise((resolve, reject) => {
      wx.getFileSystemManager().readFile({
        filePath: imagePath,
        encoding: 'base64',
        success: (res) => {
          resolve(`data:image/jpeg;base64,${res.data}`)
        },
        fail: (err) => {
          API_CONFIG.debugError('图片转base64失败:', err)
          reject(err)
        }
      })
    })
  },

  // 重新设计
  reDesign() {
    if (this.data.isProcessing) {
      wx.showToast({
        title: '请等待当前处理完成',
        icon: 'none'
      })
      return
    }

    wx.showModal({
      title: '重新设计',
      content: '确定要重新设计宠物造型吗？',
      confirmText: '确定',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          this.setData({
            step: 1,
            selectedPetStyle: null,
            resultImage: '',
            isProcessing: false,
            progressWidth: 0,
            progressText: '准备中...',
            elapsedTime: '0.0',
            transformStartTime: null,
            aiProcessing: false,
            aiCompleted: false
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
      title: '分享你的AI萌宠造型',
      content: '点击右上角的【···】按钮，选择【发送给朋友】即可分享你的AI萌宠造型效果给好友！',
      showCancel: true,
      cancelText: '取消',
      confirmText: '知道了',
      success: (res) => {
        if (res.confirm) {
          wx.showShareMenu({
            withShareTicket: true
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

    console.log(`🖼️ 开始生成萌宠分享图片，原图URL: ${this.data.resultImage}`)
    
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
                // 重新生成宠物造型
                this.startGeneration()
              }
            }
          })
        } else {
          // 显示错误详情和备用方案
          wx.showModal({
            title: '图片处理失败',
            content: `处理图片时出错: ${error.message || '未知错误'}\n\n您可以选择：\n1. 重试处理\n2. 重新生成造型`,
            confirmText: '重试',
            cancelText: '重新生成',
            success: (res) => {
              if (res.confirm) {
                // 重试处理
                this.generateShareImage()
              } else if (res.cancel) {
                // 重新生成造型
                this.startGeneration()
              }
            }
          })
        }
      })
  },

  // 分享给朋友
  onShareAppMessage() {
    return {
      title: '🐕 我给宠物设计了超萌造型，效果太可爱了！快来体验AI萌宠造型师吧！',
      path: '/pages/styling/styling',
      imageUrl: this.data.resultImage || '/images/applet_qrcode_12cm.jpg'
    }
  },

  // 预览大图
  previewResult() {
    if (!this.data.resultImage) {
      wx.showToast({
        title: '暂无图片可预览',
        icon: 'none'
      })
      return
    }

    wx.previewImage({
      current: this.data.resultImage,
      urls: [this.data.resultImage]
    })
  },

  // 不满意重新生成
  regenerateResult() {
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
        content: '🎁 登录即可获得免费积分！\n\n• 登录获得50免费积分\n• 重新生成宠物造型需消耗10积分\n• 每次生成都是独特的AI魔法✨',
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
        content: '🐕 重新生成宠物造型需要10积分\n\n当前积分：' + this.data.points + '\n需要积分：10\n\n💡 你可以通过以下方式获得积分：\n• 邀请好友注册\n• 分享作品到朋友圈',
        confirmText: '知道了',
        showCancel: false
      })
      return
    }

    // 检查是否有选择的造型
    if (!this.data.selectedPetStyle) {
      wx.showToast({
        title: '请先选择一个萌宠造型',
        icon: 'none',
        duration: 2000
      })
      return
    }

    wx.showModal({
      title: '重新生成造型',
      content: `确定要重新生成${this.data.selectedPetStyle.name}吗？将消耗10积分。`,
      confirmText: '确定',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          // 重新开始生成流程
          this.setData({
            step: 1.5,
            isProcessing: true,
            progressWidth: 0,
            progressText: '正在连接AI服务...',
            aiProcessing: false,
            aiCompleted: false,
            resultImage: ''
          })

          wx.showToast({
            title: '开始重新生成宠物造型',
            icon: 'success',
            duration: 1500
          })

          // 延迟一下再进入变化动画步骤
                     setTimeout(() => {
             this.startTransformationAnimation()
           }, 500)
         }
       }
     })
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

   // 创建分享画布
   createShareCanvas(imagePath) {
     // 首先获取图片信息以计算宽高比
     wx.getImageInfo({
       src: imagePath,
       success: (imageInfo) => {
         // 直接使用带小程序二维码的分享画布
         this.drawShareCanvasWithQRCode(imagePath, imageInfo)
       },
       fail: () => {
         // 如果获取图片信息失败，使用默认尺寸
         const defaultImageInfo = { width: 500, height: 500 }
         this.drawShareCanvasWithQRCode(imagePath, defaultImageInfo)
       }
     })
   },

   // 绘制萌宠造型分享画布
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
     
     // 原始照片标签
     ctx.fillText('原始照片', leftImageX + singleImageWidth / 2, imageY - 30)
     
     // 宠物造型标签
     ctx.fillText('宠物造型', rightImageX + singleImageWidth / 2, imageY - 30)
     
     ctx.setGlobalAlpha(1)
     
     // 为图片添加发光边框效果
     ctx.shadowColor = '#ffffff'
     ctx.shadowBlur = 25
     ctx.shadowOffsetX = 0
     ctx.shadowOffsetY = 0
     
     const cornerRadius = 25
     const padding = 15
     
     // 绘制左侧图片背景（原始照片）
     ctx.setFillStyle('#ffffff')
     ctx.setGlobalAlpha(0.25)
     this.drawRoundRect(ctx, leftImageX - padding, imageY - padding, singleImageWidth + padding * 2, singleImageHeight + padding * 2, cornerRadius)
     ctx.fill()
     
     // 绘制右侧图片背景（宠物造型）
     this.drawRoundRect(ctx, rightImageX - padding, imageY - padding, singleImageWidth + padding * 2, singleImageHeight + padding * 2, cornerRadius)
     ctx.fill()
     ctx.setGlobalAlpha(1)
     
     // 绘制原始照片（宠物上传的头像）- 等比例缩放到容器内
     if (this.data.petAvatar) {
       // 获取原始图片信息并等比例缩放
       wx.getImageInfo({
         src: this.data.petAvatar,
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
           
           ctx.drawImage(this.data.petAvatar, leftImageDrawX, leftImageDrawY, leftImageWidth, leftImageHeight)
           
           // 绘制宠物造型图片（AI生成的结果）- 等比例缩放到容器内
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
           ctx.drawImage(this.data.petAvatar, leftImageX, imageY, singleImageWidth, singleImageHeight)
           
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
     ctx.fillText('🐕 你也想要同款萌宠造型吗？', canvasWidth / 2, bottomTextY)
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

   // 生成视频
   generateVideo() {
     console.log('点击生成视频')
     
     // 检查是否有结果图像
     if (!this.data.resultImage) {
       wx.showToast({
         title: '请先生成宠物造型',
         icon: 'none'
       })
       return
     }

     // 传递数据到视频生成页面
     const videoData = {
       originalImage: this.data.petAvatar,
       styledImage: this.data.resultImage,
       petStyle: this.data.selectedPetStyle
     }

     // 跳转到视频生成页面
     wx.navigateTo({
       url: `/pages/video_generation/video_generation?data=${encodeURIComponent(JSON.stringify(videoData))}`,
       success: () => {
         console.log('成功跳转到视频生成页面')
       },
       fail: (err) => {
         console.error('跳转失败:', err)
         wx.showToast({
           title: '页面跳转失败',
           icon: 'none'
         })
       }
     })
   }
})  