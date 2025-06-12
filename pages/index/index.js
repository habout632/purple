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
  },

  onLoad() {
    // 页面加载时的初始化
    wx.showLoading({
      title: '正在加载...',
      mask: true
    })
    
    // 检查API配置
    if (!API_CONFIG.FAL_AI.API_KEY) {
      console.warn('fal.ai API Key not configured, will use fallback mode')
    }
    
    setTimeout(() => {
      wx.hideLoading()
    }, 1000)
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
    const progressSteps = [
      { width: 15, text: '正在分析用户图片...', delay: 800 },
      { width: 35, text: 'AI正在理解发型需求...', delay: 1200 },
      { width: 55, text: '生成新发型方案...', delay: 1500 },
      { width: 75, text: '精细调整发型细节...', delay: 1000 },
      { width: 90, text: '最后优化处理...', delay: 800 },
      { width: 100, text: '完成！', delay: 500 }
    ]

    let currentStep = 0

    const updateProgress = () => {
      if (currentStep < progressSteps.length) {
        const step = progressSteps[currentStep]
        this.setData({
          progressWidth: step.width,
          progressText: step.text
        })

        setTimeout(() => {
          currentStep++
          if (currentStep < progressSteps.length) {
            updateProgress()
          } else {
            // 动画完成，开始实际的AI处理
            this.generateResultWithAI()
          }
        }, step.delay)
      }
    }

    // 开始进度动画
    updateProgress()
  },

  // 使用 fal.ai API 生成结果图
  async generateResultWithAI() {
    // 检查API配置
    if (!API_CONFIG.FAL_AI.API_KEY) {
      wx.showToast({
        title: '请先配置API密钥',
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
      
      // 构建 fal.ai API 请求数据
      const requestData = {
        ...API_CONFIG.FAL_AI.DEFAULT_PARAMS,
        image_url: imageBase64,
        prompt: dynamicPrompt
      }

      // 调用 fal.ai API
      this.setData({
        progressText: '🤖 AI正在施展魔法...'
      })
      
      const response = await this.callFalAI(requestData)
      
      if (response.success) {
        if (response.data.images && response.data.images.length > 0) {
          // AI生成成功
          this.setData({
            resultImage: response.data.images[0].url,
            isProcessing: false,
      step: 2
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
        console.error('fal.ai API failed:', response.error)
        wx.showToast({
          title: 'AI服务暂不可用，使用预览模式',
          icon: 'none',
          duration: 2000
        })
        this.generateResultWithCanvas()
      }
    } catch (error) {
      console.error('AI generation error:', error)
      wx.showToast({
        title: '网络连接异常，使用预览模式',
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
          console.log('fal.ai API response:', res)
          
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
          console.error('fal.ai API request failed:', err)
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
    this.setData({
      progressText: '生成预览效果...'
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
          this.setData({
              resultImage: res.tempFilePath,
              isProcessing: false,
              step: 2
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
              isProcessing: false,
              step: 2
            })
            wx.showToast({
              title: '使用原图预览',
              icon: 'none'
          })
        }
        }, this)
      }, 1500)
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
            progressText: '准备中...'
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
    // 由于微信小程序的限制，不能主动调用分享
    // 需要引导用户使用右上角的分享按钮
    wx.showModal({
      title: '分享提示',
      content: '请点击右上角【···】菜单，选择【发送给朋友】来分享您的AI造型效果',
      showCancel: false,
      confirmText: '知道了',
      success: () => {
        // 确保分享菜单开启
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    })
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
    const ctx = wx.createCanvasContext('shareCanvas', this)
    
    // 设置画布背景渐变
    const gradient = ctx.createLinearGradient(0, 0, 0, 600)
    gradient.addColorStop(0, '#667eea')
    gradient.addColorStop(1, '#764ba2')
    ctx.setFillStyle(gradient)
    ctx.fillRect(0, 0, 400, 600)
    
    // 绘制结果图片
    ctx.drawImage(imagePath, 50, 100, 300, 300)
    
    // 添加文字
    ctx.setFillStyle('#ffffff')
    ctx.setFontSize(28)
    ctx.setTextAlign('center')
    ctx.fillText('✨ 紫色 AI造型师', 200, 60)
    
    ctx.setFontSize(20)
    ctx.fillText(`我的新发型：${this.data.selectedHairStyle.name}`, 200, 450)
    ctx.fillText(`发型颜色：${this.data.selectedHairColor.name}`, 200, 480)
    
    ctx.setFontSize(16)
    ctx.fillText('扫码体验AI魔法造型', 200, 550)
    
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
      }, 1000)
    })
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
})
