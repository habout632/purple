// app.js
App({
  globalData: {
    userInfo: null,
    inviteQRCodeUrl: null,
    userInviteCode: null, // 自己的邀请码
    inviteCode: null, // 邀请自己的邀请码
    points: 0,
    generateCount: 0,
    openId: null,
    isExistingUser: false, // 添加用户是否已存在的标识
  },

  // API 基础配置
  apiConfig: {
    baseUrl: 'https://purplestyle.cn/api',
    endpoints: {
      checkUser: '/check-user',
      login: '/login',
      uploadAvatar: '/upload/avatar',
      points: '/points',
      consumePoints: '/points/consume',
      userInfo: '/user/info',
      inviteQrcode: '/invite/qrcode',
    },
  },

  onLaunch: function (options) {
    // 获取启动参数中的场景值
    console.log('启动场景：', options.scene);

    console.log('获取到邀请码：', options.query.inviteCode);

    // 获取启动参数中的邀请码
    if (options.query && options.query.inviteCode) {
      this.globalData.inviteCode = options.query.inviteCode;
      console.log('获取到邀请码：', options.query.inviteCode);
    }
  },

  // 上传头像
  uploadAvatar(tempFilePath) {
    return new Promise((resolve, reject) => {
      wx.uploadFile({
        url: `${this.apiConfig.baseUrl}${this.apiConfig.endpoints.uploadAvatar}`,
        filePath: tempFilePath,
        name: 'avatar',
        success: res => {
          try {
            const data = JSON.parse(res.data);
            if (data.code === 200 && data.data && data.data.url) {
              resolve(data.data.url);
            } else {
              reject(new Error(data.message || '上传失败'));
            }
          } catch (error) {
            reject(new Error('解析响应失败'));
          }
        },
        fail: err => {
          console.error('上传文件失败：', err);
          reject(err);
        },
      });
    });
  },

  // 检查是否用户已经存在
  userExists() {
    return new Promise((resolve, reject) => {
      // 获取登录凭证
      wx.login({
        success: loginRes => {
          console.log('微信login:', JSON.stringify(loginRes));
          if (loginRes.code) {
            console.log('获取code成功:', loginRes.code);
            // 调用检查用户接口
            wx.request({
              url: `${this.apiConfig.baseUrl}${this.apiConfig.endpoints.checkUser}`,
              method: 'POST',
              data: {
                code: loginRes.code,
              },
              success: async res => {
                console.log('检查用户接口返回:', res.data);
                if (res.statusCode === 200) {
                  if (res.data.code === 200) {
                    // 用户存在
                    this.globalData.isExistingUser = res.data.data.exists;
                    resolve();
                  } else if (res.data.code === 404) {
                    // 用户不存在
                    this.globalData.isExistingUser = false;
                    resolve();
                  } else {
                    // 其他错误情况
                    reject(new Error(res.data.message || '检查用户状态失败'));
                  }
                } else {
                  reject(new Error('服务器响应异常'));
                }
              },
              fail: err => {
                console.error('检查用户请求失败:', err);
                reject(err);
              },
            });
          } else {
            reject(new Error('获取code失败'));
          }
        },
        fail: err => {
          console.error('wx.login失败：', err);
          reject(err);
        },
      });
    });
  },

  // 获取code并登录
  userLogin(userInfo = null) {
    return new Promise((resolve, reject) => {
      // 获取登录凭证
      wx.login({
        success: loginRes => {
          console.log('微信login:', JSON.stringify(loginRes));
          if (loginRes.code) {
            console.log('获取code成功:', loginRes.code);
            // 调用登录接口
            wx.request({
              url: `${this.apiConfig.baseUrl}${this.apiConfig.endpoints.login}`,
              method: 'POST',
              data: {
                code: loginRes.code,
                nickname: userInfo?.nickname || '',
                avatarUrl: userInfo?.avatarUrl || '',
                inviteCode: this.globalData.inviteCode || '', // 如果有邀请码就传入
              },
              success: res => {
                console.log('登录接口返回:', res.data);
                if (res.statusCode === 200 && res.data.code === 200) {
                  const data = res.data.data;
                  // 保存用户信息到全局数据
                  this.globalData.openId = data.openId;
                  this.globalData.userInviteCode = data.inviteCode;
                  this.globalData.points = data.points;
                  this.globalData.generateCount = data.generateCount || 0;

                  this.globalData.userInfo = {
                    nickName: data.nickname,
                    avatarUrl: data.avatarUrl,
                  };

                  console.log('登录成功，用户信息已保存');
                  resolve(data);
                } else {
                  console.error('登录失败:', res.data.message || '未知错误');
                  reject(new Error(res.data.message || '登录失败'));
                }
              },
              fail: err => {
                console.error('登录请求失败:', err);
                reject(err);
              },
            });
          } else {
            reject(new Error('获取code失败'));
          }
        },
        fail: err => {
          console.error('wx.login失败：', err);
          reject(err);
        },
      });
    });
  },

  getPoints() {
    return new Promise((resolve, reject) => {
      if (!this.globalData.openId) {
        reject(new Error('openId不存在'));
        return;
      }

      wx.request({
        url: `${this.apiConfig.baseUrl}${this.apiConfig.endpoints.points}`,
        method: 'GET',
        header: {
          'X-WX-OpenID': this.globalData.openId,
        },
        success: res => {
          if (res.data.data && res.data.data.points) {
            this.globalData.points = res.data.data.points;
          }
          resolve(res.data.data);
        },
        fail: reject,
      });
    });
  },

  // 消耗积分方法 data.remainingPoints
  consumePoints(points, description) {
    return new Promise((resolve, reject) => {
      if (!this.globalData.openId) {
        reject(new Error('openId不存在'));
        return;
      }

      wx.request({
        url: `${this.apiConfig.baseUrl}${this.apiConfig.endpoints.consumePoints}`,
        method: 'POST',
        header: {
          'Content-Type': 'application/json',
          'X-WX-OpenID': this.globalData.openId,
        },
        data: {
          points: points,
          description: description,
        },
        success: res => {
          if (res.data.code === 200) {
            // 更新全局积分数据
            this.globalData.points = res.data.data.remainingPoints;
            this.globalData.generateCount += 1;
            resolve(res.data.data);
          } else {
            reject(new Error(res.data.message || '消耗积分失败'));
          }
        },
        fail: err => {
          reject(err);
        },
      });
    });
  },

  // 获取用户信息接口 - 只需要传入X-WX-OpenID头部
  getUserInfo() {
    return new Promise((resolve, reject) => {
      if (!this.globalData.openId) {
        reject(new Error('openId不存在'));
        return;
      }

      wx.request({
        url: `${this.apiConfig.baseUrl}${this.apiConfig.endpoints.userInfo}`,
        method: 'GET',
        header: {
          'X-WX-OpenID': this.globalData.openId,
        },
        success: res => {
          console.log(`获取用户信息接口的响应: ${JSON.stringify(res.data.data)}`);
          const data = res.data.data;
          if (data) {
            this.globalData.openId = data.openId;
            this.globalData.userInviteCode = data.inviteCode;
            this.globalData.points = data.points;
            this.globalData.generateCount = data.generateCount;

            this.globalData.userInfo = {
              nickName: data.nickname,
              avatarUrl: data.avatarUrl,
            };
          }

          // 检查是否需要获取邀请码图片
          if (data && data.inviteQRCodeUrl === '') {
            // 调用生成邀请码接口
            wx.request({
              url: `${this.apiConfig.baseUrl}${this.apiConfig.endpoints.inviteQrcode}`,
              method: 'POST',
              header: {
                'X-WX-OpenID': this.globalData.openId,
              },
              success: qrRes => {
                if (qrRes.data.code === 200 && qrRes.data.data) {
                  // 保存邀请码图片URL
                  this.globalData.inviteQRCodeUrl = qrRes.data.data.qrcodeUrl;
                  // 返回完整的数据
                  resolve({
                    ...res.data.data,
                    inviteQRCodeUrl: qrRes.data.data.qrcodeUrl,
                  });
                } else {
                  resolve(res.data.data);
                }
              },
              fail: err => {
                console.error('获取邀请码图片失败：', err);
                resolve(res.data.data);
              },
            });
          } else {
            // 如果已有邀请码图片，直接保存并返回
            this.globalData.inviteQRCodeUrl = res.data.data.inviteQRCodeUrl;
            resolve(res.data.data);
          }
        },
        fail: err => {
          console.error('获取用户信息请求失败：', err);
          reject(err);
        },
      });
    });
  },
});
