// 获取应用实例和配置
const app = getApp()
const API_CONFIG = require('../../config/api.js')

Page({
  data: {
    step: 0, // 当前步骤：0-欢迎页面，1-选择发型，1.5-变化动画，2-展示结果
    userAvatar: '', // 用户上传的头像
    selectedGender: null, // 选中的性别
    selectedHairColor: null, // 选中的发型颜色
    selectedHairStyle: null, // 选中的发型
    genderOptions: API_CONFIG.GENDER_OPTIONS, // 性别选项
    hairColors: API_CONFIG.HAIR_COLORS, // 从配置文件获取颜色列表
    hairStyles: [], // 发型列表，根据性别动态加载
    resultImage: '', // 更换发型后的结果图
    isProcessing: false, // 是否正在处理
    progressWidth: 0, // 进度条宽度
    progressText: '准备中...', // 进度文本
    elapsedTime: '0.0', // 已用时间
    aiStartTime: null, // 用于记录AI处理开始时间
    transformStartTime: null, // 用于记录整个过程的开始时间
    aiProcessing: false, // AI是否正在处理
    aiCompleted: false, // AI是否已完成
    // 单图滑动切换相关数据
    sliderPosition: 0, // 滑块位置 (0-100)，0为before，100为after
    userInteracted: false, // 用户是否已交互
    autoSlideTimer: null, // 自动滑动定时器
    currentDemoImage: '/images/before.jpg', // 当前显示的图片
    currentImageType: 'before', // 当前图片类型：before/after
    currentImageLabel: '变身前', // 当前图片标签
  },

  onLoad() {
    // 页面加载时的初始化
    wx.showLoading({
      title: '正在加载...',
      mask: true
    })
    
    // 检查API配置
    if (!API_CONFIG.FAL_AI.API_KEY) {
              console.warn('AI API Key not configured, will use fallback mode')
    }
    
    // 预加载demo图片，提升用户体验
    this.preloadDemoImages()
    
    // 启动自动滑动演示
    this.startAutoSlideDemo()
    
    setTimeout(() => {
      wx.hideLoading()
    }, 1000)
  },

  // 预加载demo展示图片
  preloadDemoImages() {
    const demoImages = ['/images/before.jpg', '/images/after.jpg']
    
    demoImages.forEach(imagePath => {
      wx.getImageInfo({
        src: imagePath,
        success: (res) => {
          console.log(`Demo image loaded: ${imagePath}, size: ${res.width}x${res.height}`)
        },
        fail: (err) => {
          console.warn(`Failed to load demo image: ${imagePath}`, err)
        }
      })
    })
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
    
    this.setData({
      selectedGender: selectedGender,
      hairStyles: hairStylesList,
      selectedHairColor: null, // 重置颜色选择
      selectedHairStyle: null  // 重置发型选择
    })

    // 提供触觉反馈
    wx.vibrateShort()
    
    wx.showToast({
      title: `已选择${selectedGender.name}发型`,
      icon: 'success',
      duration: 1200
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

  // 选择发型
  selectHairStyle(e) {
    if (this.data.isProcessing) {
      wx.showToast({
        title: '正在处理中，请稍候',
        icon: 'none'
      })
      return
    }

    const styleId = parseInt(e.currentTarget.dataset.id)
    const selectedStyle = this.data.hairStyles.find(style => style.id === styleId)
    
    // 添加选中状态
    this.setData({
      selectedHairStyle: selectedStyle,
      isProcessing: true
    })

    // 提供触觉反馈
    wx.vibrateShort()
    
    // 延迟一下再进入变化动画步骤
    setTimeout(() => {
      this.setData({
        step: 1.5, // 进入变化动画阶段
        progressWidth: 0,
        progressText: '正在连接AI服务...'
      })
      
      this.startTransformationAnimation()
    }, 500)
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
      
      // 使用动态生成的提示词
      const dynamicPrompt = API_CONFIG.generatePrompt(this.data.selectedHairStyle, this.data.selectedHairColor)
      
      // 打印调试信息
      console.log('=== AI 请求调试信息 ===')
      console.log('选择的发型:', this.data.selectedHairStyle.name)
      console.log('选择的颜色:', this.data.selectedHairColor.name)
      console.log('动态生成的提示词:', dynamicPrompt)
      console.log('图片Base64长度:', imageBase64.length)
      console.log('========================')
      
      // 构建 fal.ai API 请求数据
      const requestData = {
        ...API_CONFIG.FAL_AI.DEFAULT_PARAMS,
        image_url: imageBase64,
        prompt: dynamicPrompt
      }

      const response = await this.callFalAI(requestData)
      
      if (response.success) {
        if (response.data.images && response.data.images.length > 0) {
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
          console.warn('Unexpected API response format:', response.data)
          this.generateResultWithCanvas()
        }
      } else {
        // API调用失败，显示错误信息并使用Canvas fallback
        console.error('AI API failed:', response.error)
        wx.showToast({
          title: 'AI服务繁忙，使用预览模式',
          icon: 'none',
          duration: 2000
        })
        this.generateResultWithCanvas()
      }
    } catch (error) {
      console.error('AI generation error:', error)
      wx.showToast({
        title: '网络不稳定，使用预览模式',
        icon: 'none',
        duration: 2000
      })
      this.generateResultWithCanvas()
    }
  },

  // 调用 fal.ai API
  callFalAI(requestData) {
    return new Promise((resolve) => {
      wx.request({
        url: API_CONFIG.FAL_AI.BASE_URL,
        method: 'POST',
        header: {
          'Authorization': `Key ${API_CONFIG.FAL_AI.API_KEY}`,
          'Content-Type': 'application/json',
          'User-Agent': 'WeChatMiniProgram/1.0'
        },
        data: requestData,
        timeout: API_CONFIG.FAL_AI.TIMEOUT,
        success: (res) => {
          console.log('AI API response:', res)
          
          if (res.statusCode === 200) {
            resolve({
              success: true,
              data: res.data
            })
          } else {
            resolve({
              success: false,
              error: `HTTP ${res.statusCode}: ${res.data?.detail || res.data?.message || 'Unknown error'}`
            })
          }
        },
        fail: (err) => {
          console.error('AI API request failed:', err)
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
          console.error('Failed to convert image to base64:', err)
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
            selectedHairColor: null,
            selectedHairStyle: null,
            hairStyles: [],
            resultImage: '',
            isProcessing: false,
            progressWidth: 0,
            progressText: '准备中...',
            elapsedTime: '0.0',
            transformStartTime: null, // 重置时间记录
            aiStartTime: null, // 重置AI时间记录
            aiProcessing: false, // 重置AI处理状态
            aiCompleted: false // 重置AI完成状态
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

    // 如果是网络图片，先下载到本地
    if (this.data.resultImage.startsWith('http')) {
      wx.downloadFile({
        url: this.data.resultImage,
        success: (res) => {
          if (res.statusCode === 200) {
            this.createShareCanvas(res.tempFilePath)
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
      this.createShareCanvas(this.data.resultImage)
    }
  },

  // 创建分享画布
  createShareCanvas(imagePath) {
    // 首先获取图片信息以计算宽高比
    wx.getImageInfo({
      src: imagePath,
      success: (imageInfo) => {
        this.drawShareCanvasWithImageInfo(imagePath, imageInfo)
      },
      fail: () => {
        // 如果获取图片信息失败，使用默认尺寸
        this.drawShareCanvasWithImageInfo(imagePath, { width: 500, height: 500 })
      }
    })
  },

  // 根据图片信息绘制分享画布
  drawShareCanvasWithImageInfo(imagePath, imageInfo) {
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
    
    // 智能计算主图片区域尺寸，保持宽高比（撑满中间区域）
    const availableWidth = 720 // 继续增大可用宽度
    const maxImageHeight = 850 // 继续增大最大图片高度
    const imageAspectRatio = imageInfo.width / imageInfo.height
    
    let finalImageWidth, finalImageHeight
    
    // 根据图片宽高比智能调整尺寸
    if (imageAspectRatio >= 1) {
      // 横图或正方形：以宽度为基准
      finalImageWidth = availableWidth
      finalImageHeight = availableWidth / imageAspectRatio
      
      // 如果高度超出限制，以高度为基准重新计算
      if (finalImageHeight > maxImageHeight) {
        finalImageHeight = maxImageHeight
        finalImageWidth = maxImageHeight * imageAspectRatio
      }
    } else {
      // 竖图：以高度为基准
      finalImageHeight = Math.min(maxImageHeight, availableWidth / imageAspectRatio)
      finalImageWidth = finalImageHeight * imageAspectRatio
      
      // 确保宽度不会太小，但提高最小宽度
      if (finalImageWidth < 480) {
        finalImageWidth = 480
        finalImageHeight = 480 / imageAspectRatio
      }
    }
    
    // 计算图片居中位置，与顶部文字留出更多空白
    const imageX = (canvasWidth - finalImageWidth) / 2
    const imageY = 180 // 与顶部文字留出适当空白间距
    
    // 为主图片添加发光边框效果
    ctx.shadowColor = '#ffffff'
    ctx.shadowBlur = 35 // 继续增强发光效果
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 0
    
    // 绘制主图片背景圆角矩形
    const cornerRadius = 45 // 继续增大圆角
    const padding = 30 // 继续增大内边距
    ctx.setFillStyle('#ffffff')
    ctx.setGlobalAlpha(0.25) // 继续增加背景透明度
    this.drawRoundRect(ctx, imageX - padding, imageY - padding, finalImageWidth + padding * 2, finalImageHeight + padding * 2, cornerRadius)
    ctx.fill()
    ctx.setGlobalAlpha(1)
    
    // 绘制结果图片 - 保持原始宽高比
    ctx.drawImage(imagePath, imageX, imageY, finalImageWidth, finalImageHeight)
    
    // 重置阴影
    ctx.shadowColor = 'transparent'
    ctx.shadowBlur = 0
    
    // 底部装饰文字（向下移动更多）
    const bottomTextY = imageY + finalImageHeight + 120 // 增大图片与文字间距
    ctx.setFillStyle('#ffffff')
    ctx.setFontSize(40) // 增大字体，更醒目
    ctx.setTextAlign('center')
    ctx.setGlobalAlpha(0.95)
    ctx.fillText('🎭 你也想要同款造型吗？', canvasWidth / 2, bottomTextY)
    ctx.setFontSize(32) // 增大字体
    ctx.setGlobalAlpha(0.9)
    ctx.fillText('扫码立即体验AI魔法变身', canvasWidth / 2, bottomTextY + 60) // 继续增大行间距
    ctx.setGlobalAlpha(1)
    
    // 绘制小程序二维码在右下角
    const qrSize = 120
    const qrX = canvasWidth - qrSize - 30
    const qrY = canvasHeight - qrSize - 30
    
    // 二维码背景圆角矩形
    ctx.setFillStyle('rgba(255, 255, 255, 0.95)')
    this.drawRoundRect(ctx, qrX - 10, qrY - 10, qrSize + 20, qrSize + 20, 15)
    ctx.fill()
    
    // 绘制二维码
    ctx.drawImage('/images/applet_qrcode_12cm.jpg', qrX, qrY, qrSize, qrSize)
    
    // 二维码说明文字
    ctx.setFillStyle('#000000')
    ctx.setFontSize(20)
    ctx.setTextAlign('center')
    ctx.fillText('扫码体验', qrX + qrSize/2, qrY + qrSize + 25)
    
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
    return {
      title: '我用AI魔法造型师换了新发型，超好看的！',
      path: '/pages/index/index',
      imageUrl: this.data.resultImage || '/images/share-default.png'
    }
  },

  // 分享到朋友圈
  onShareTimeline() {
    return {
      title: '我的AI新造型，你觉得怎么样？',
      imageUrl: this.data.resultImage || '/images/share-default.png'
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
  },
})
