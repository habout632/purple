const app = getApp();

module.exports = Behavior({
  data: {
    userInfo: null,
    inviteQRCodeUrl: null,
    userInviteCode: null, // 自己的邀请码
    inviteCode: null, // 邀请自己的邀请码
    points: 0,
    generateCount: 0,

    step: 0,
    isLoggingIn: false,
    progressWidth: 0,
    progressText: '',
    elapsedTime: 0,
    resultImage: '',
    tempAvatarUrl: '',
  },

  methods: {
    // 页面生命周期方法
    async onBaseLoad() {
      try {
        // 获取用户信息
        if (app.globalData.userInfo) {
          await this.getUserInfo();
        }
        // 设置定时器定期更新用户信息
        this.userInfoTimer = setInterval(async () => {
          if (app.globalData.userInfo) {
            await this.getUserInfo();
          }
        }, 5000);
      } catch (error) {
        console.error('检查用户状态失败:', error);
      }
    },

    onBaseShow() {
      // 页面显示时更新用户信息
      if (app.globalData.userInfo) {
        this.getUserInfo();
      }
    },

    onBaseHide() {
      // 可以在这里添加页面隐藏时的通用逻辑
      if (this.progressTimer) {
        clearInterval(this.progressTimer);
        this.progressTimer = null;
      }
    },

    onBaseUnload() {
      // 清理定时器
      if (this.progressTimer) {
        clearInterval(this.progressTimer);
        this.progressTimer = null;
      }
      if (this.userInfoTimer) {
        clearInterval(this.userInfoTimer);
        this.userInfoTimer = null;
      }
    },

    // 获取用户统计信息
    async getUserInfo() {
      try {
        const data = await app.getUserInfo();
        this.setData({
          userInfo: app.globalData.userInfo,
          inviteQRCodeUrl: app.globalData.inviteQRCodeUrl,
          userInviteCode: app.globalData.userInviteCode,
          inviteCode: app.globalData.inviteCode,
          points: app.globalData.points,
          generateCount: app.globalData.generateCount,
        });
      } catch (error) {
        console.error('获取用户统计信息失败:', error);
      }
    },

    // 图片上传相关
    async handleImageUpload() {
      try {
        const { tempFilePath } = await wx.chooseImage({
          count: 1,
          sizeType: ['compressed'],
          sourceType: ['album', 'camera'],
        });

        // 预处理图片
        await this.preprocessImage(tempFilePath);

        this.setData({
          tempAvatarUrl: tempFilePath,
          step: 1,
        });
      } catch (error) {
        console.error('图片上传失败:', error);
        wx.showToast({
          title: '图片上传失败，请重试',
          icon: 'none',
        });
      }
    },

    // 图片预处理
    async preprocessImage(filePath) {
      // 可以在这里添加图片预处理逻辑
      // 例如压缩、裁剪等
    },

    // 生成进度相关
    startProgress() {
      this.setData({
        progressWidth: 0,
        progressText: '准备中...',
        elapsedTime: 0,
        step: 1.5,
      });

      this.progressTimer = setInterval(() => {
        let { progressWidth, elapsedTime } = this.data;
        if (progressWidth < 90) {
          progressWidth += 2;
          elapsedTime += 0.1;

          let progressText = '处理中...';
          if (progressWidth < 30) {
            progressText = '分析图片中...';
          } else if (progressWidth < 60) {
            progressText = '生成造型中...';
          } else if (progressWidth < 90) {
            progressText = '优化结果中...';
          }

          this.setData({
            progressWidth,
            progressText,
            elapsedTime: parseFloat(elapsedTime.toFixed(1)),
          });
        }
      }, 100);
    },

    stopProgress(success = true) {
      if (this.progressTimer) {
        clearInterval(this.progressTimer);
        this.progressTimer = null;
      }

      if (success) {
        this.setData({
          progressWidth: 100,
          progressText: '生成完成！',
          step: 2,
        });
      }
    },

    // 结果处理相关
    handleGenerateSuccess(resultImage) {
      this.stopProgress(true);
      this.setData({
        resultImage,
        step: 2,
      });
    },

    handleGenerateError(error) {
      this.stopProgress(false);
      console.error('生成失败:', error);
      wx.showToast({
        title: '生成失败，请重试',
        icon: 'none',
      });
      this.setData({ step: 1 });
    },

    // 保存和分享
    async saveResult() {
      try {
        await wx.saveImageToPhotosAlbum({
          filePath: this.data.resultImage,
        });
        wx.showToast({
          title: '保存成功',
          icon: 'success',
        });
      } catch (error) {
        console.error('保存失败:', error);
        wx.showToast({
          title: '保存失败，请重试',
          icon: 'none',
        });
      }
    },

    // 重置状态
    resetState() {
      this.setData({
        step: 0,
        progressWidth: 0,
        progressText: '',
        elapsedTime: 0,
        resultImage: '',
        tempAvatarUrl: '',
      });
    },
  },
});
