// 获取应用实例
const app = getApp()
Page({
  data: {
    step: 0, // 当前步骤：0-上传头像，1-选择发型，2-展示结果
    userAvatar: '', // 用户上传的头像
    selectedHairStyle: null, // 选中的发型
    hairStyles: [
      { id: 1, name: '短发', image: '/images/hair1.png' },
      { id: 2, name: '中长发', image: '/images/hair2.png' },
      { id: 3, name: '长发', image: '/images/hair3.png' },
    ], // 预设的发型列表
    resultImage: '', // 更换发型后的结果图
  },
  // 上传头像
  uploadAvatar() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        this.setData({
          userAvatar: res.tempFilePaths[0],
          step: 1
        })
      }
    })
  },
  // 选择发型
  selectHairStyle(e) {
    const styleId = e.currentTarget.dataset.id
    const selectedStyle = this.data.hairStyles.find(style => style.id === styleId)
    this.setData({
      selectedHairStyle: selectedStyle,
      step: 2
    })
    this.generateResult()
  },
  // 生成结果图
  generateResult() {
    // 这里使用简单的图像叠加方法，实际应用中可能需要更复杂的处理
    const ctx = wx.createCanvasContext('resultCanvas')
    ctx.drawImage(this.data.userAvatar, 0, 0, 300, 300)
    ctx.drawImage(this.data.selectedHairStyle.image, 0, 0, 300, 300)
    ctx.draw(false, () => {
      wx.canvasToTempFilePath({
        canvasId: 'resultCanvas',
        success: (res) => {
          this.setData({
            resultImage: res.tempFilePath
          })
        }
      })
    })
  },
  // 重新选择发型
  reSelect() {
    this.setData({
      step: 1,
      selectedHairStyle: null,
      resultImage: ''
    })
  },
  // 分享结果
  shareResult() {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    })
  }
})
