
const getInviteQrCode = () => {
  return new Promise((resolve, reject) => {
    const app = getApp()
    // 使用用户实际的邀请码
    const userInviteCode = app.globalData.userInviteCode

    wx.request({
      url: 'https://api.weixin.qq.com/wxa/getwxacodeunlimit',
      method: 'POST',
      data: {
        scene: userInviteCode,  // 使用用户的邀请码作为场景值
        page: 'pages/index/index',
        check_path: true,
        env_version: 'release' // 正式版
      },
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data)
        } else {
          reject(new Error('获取小程序码失败'))
        }
      },
      fail: reject
    })
  })
}

module.exports = {
  getInviteQrCode
} 