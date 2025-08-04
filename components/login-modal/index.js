const app = getApp();

Component({
  properties: {
    show: {
      type: Boolean,
      value: false,
    },
  },

  data: {
    tempNickname: '', // 临时昵称
    tempAvatarUrl: '', // 临时头像URL
    isLoggingIn: false,
    isExistingUser: false,
  },

  lifetimes: {
    attached() {
      this.checkUserExists();
    },
  },

  methods: {
    async checkUserExists() {
      try {
        await app.userExists();
        this.setData({
          isExistingUser: app.globalData.isExistingUser,
        });
      } catch (error) {
        console.error('检查用户状态失败：', error);
        this.setData({
          isExistingUser: false,
        });
      }
    },

    // 头像选择
    async onChooseAvatar(e) {
      const { avatarUrl } = e.detail;

      try {
        wx.showLoading({
          title: '头像上传中...',
          mask: true,
        });

        const uploadResult = await app.uploadAvatar(avatarUrl);

        this.setData({
          tempAvatarUrl: uploadResult,
        });

        wx.hideLoading();
      } catch (error) {
        console.error('处理头像失败：', error);
        wx.hideLoading();
        wx.showToast({
          title: '头像上传失败，请重试',
          icon: 'none',
        });
      }
    },

    // 昵称输入
    onNicknameInput(e) {
      this.setData({
        tempNickname: e.detail.value,
      });
    },

    // 处理登录
    async handleLogin() {
      if (this.data.isLoggingIn) return;

      try {
        this.setData({ isLoggingIn: true });

        // 准备用户信息
        const userInfo = {
          nickname: this.data.tempNickname,
          avatarUrl: this.data.tempAvatarUrl,
        };

        // 调用登录接口
        const data = await app.userLogin(userInfo);

        this.setData({
          isLoggingIn: false,
        });

        // 触发登录成功事件
        this.triggerEvent('loginsuccess', {
          userInfo: app.globalData.userInfo,
        });

        // 显示登录成功提示
        wx.showToast({
          title: '登录成功',
          icon: 'success',
          duration: 1500,
        });
      } catch (error) {
        console.error('登录失败:', error);
        this.setData({
          isLoggingIn: false,
        });
        wx.showToast({
          title: '登录失败，请重试',
          icon: 'none',
        });
      }
    },
  },
});
