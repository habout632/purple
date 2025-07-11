// app.js
App({
  globalData: {
    userInviteCode: null,
    inviteCode: null,
    userInfo: null,
    points: 0,
    openId: null
  },

  onLaunch: function (options) {
    // 获取启动参数中的场景值
    console.log('启动场景：', options.scene)
    
    // 获取启动参数中的邀请码
    if (options.query && options.query.inviteCode) {
      this.globalData.inviteCode = options.query.inviteCode
      console.log('获取到邀请码：', options.query.inviteCode)
    }
  },

  // 获取code并登录
  getUserProfile() {
    return new Promise((resolve, reject) => {
      // 先获取用户信息
      wx.getUserProfile({
        desc: '用于完善用户资料',
        success: (res) => {
          console.log('微信获取userInfo:', JSON.stringify(res.userInfo))
          const userInfo = res.userInfo
          this.globalData.userInfo = userInfo
          
          // 获取code并登录
          wx.login({
            success: (loginRes) => {
              if (loginRes.code) {
                console.log('获取code成功:', loginRes.code)
                // 调用登录接口，将code传给后端
                this.loginUser(userInfo, loginRes.code)
                  .then(resolve)
                  .catch(reject)
              } else {
                reject(new Error('获取code失败'))
              }
            },
            fail: (err) => {
              console.error('wx.login失败：', err)
              reject(err)
            }
          })
        },
        fail: (err) => {
          console.error('获取用户信息失败：', err)
          reject(err)
        }
      })
    })
  },

  loginUser(userInfo, code) {
    return new Promise((resolve, reject) => {
      wx.request({
        url: 'https://purplestyle.cn/api/login',
        method: 'POST',
        data: {
          code: code, // 将code传给后端
          nickname: userInfo.nickName,
          avatarUrl: userInfo.avatarUrl,
          inviteCode: this.globalData.inviteCode || '' // 如果有邀请码就传入
        },
        success: (res) => {
          console.log(`接口登入后的响应: ${JSON.stringify(res.data.data)}`)

          if (res.data.data && res.data.data.openId) {
            this.globalData.openId = res.data.data.openId
          }
          if (res.data.data && res.data.data.inviteCode) {
            this.globalData.userInviteCode = res.data.data.inviteCode
          }
          if (res.data.data && res.data.data.points) {
            this.globalData.points = res.data.data.points
          }

          // 检查是否需要获取邀请码图片
          if (res.data.data && res.data.data.inviteQRCodeUrl === null) {
            // 调用生成邀请码接口
            wx.request({
              url: 'https://purplestyle.cn/api/invite/qrcode',
              method: 'POST',
              header: {
                'X-WX-OpenID': this.globalData.openId
              },
              success: (qrRes) => {
                if (qrRes.data.code === 200 && qrRes.data.data) {
                  // 保存邀请码图片URL
                  this.globalData.inviteQRCodeUrl = qrRes.data.data.qrcodeUrl
                  // 返回完整的数据
                  resolve({
                    ...res.data.data,
                    inviteQRCodeUrl: qrRes.data.data.qrcodeUrl
                  })
                } else {
                  resolve(res.data.data)
                }
              },
              fail: (err) => {
                console.error('获取邀请码图片失败：', err)
                resolve(res.data.data)
              }
            })
          } else {
            // 如果已有邀请码图片，直接保存并返回
            if (res.data.data && res.data.data.inviteQRCodeUrl) {
              this.globalData.inviteQRCodeUrl = res.data.data.inviteQRCodeUrl
            }
            resolve(res.data.data)
          }
        },
        fail: (err) => {
          console.error('登录失败：', err)
          reject(err)
        }
      })
    })
  },

  getPoints() {
    return new Promise((resolve, reject) => {
      if (!this.globalData.openId) {
        reject(new Error('openId不存在'))
        return
      }

      wx.request({
        url: 'https://purplestyle.cn/api/points',
        method: 'GET',
        header: {
          'X-WX-OpenID': this.globalData.openId
        },
        success: (res) => {
          if (res.data.data && res.data.data.points) {
            this.globalData.points = res.data.data.points
          }
          resolve(res.data.data)
        },
        fail: reject
      })
    })
  },

  // 消耗积分方法 data.remainingPoints
  consumePoints(points, description) {
    return new Promise((resolve, reject) => {
      if (!this.globalData.openId) {
        reject(new Error('openId不存在'))
        return
      }

      wx.request({
        url: 'https://purplestyle.cn/api/points/consume',
        method: 'POST',
        header: {
          'Content-Type': 'application/json',
          'X-WX-OpenID': this.globalData.openId
        },
        data: {
          points: points,
          description: description
        },
        success: (res) => {
          if (res.data.code === 200) {
            // 更新全局积分数据
            this.globalData.points = res.data.data.remainingPoints
            resolve(res.data.data)
          } else {
            reject(new Error(res.data.message || '消耗积分失败'))
          }
        },
        fail: (err) => {
          reject(err)
        }
      })
    })
  }
})
