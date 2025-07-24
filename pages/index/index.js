// 获取应用实例和配置
const app = getApp();
const API_CONFIG = require('../../config/api.js');
const { getInviteQrCode } = require('../../utils/invite.js');
const basePage = require('../../behaviors/base-page');

Page({
  behaviors: [basePage],

  data: {
    // 页面特有的数据
    inviteQRCodeUrl: '',
    userInviteCode: '',
    currentDemoImage: '/images/before.jpg',
    currentImageType: 'before',
    currentImageLabel: '变身前',
    sliderPosition: 0,
    inviterCode: '', // 邀请人的邀请码
    tempNickname: '', // 临时昵称
    userInteracted: false, // 用户是否已交互
    autoSlideTimer: null, // 自动滑动定时器
    showLoginMask: false, // 是否显示登录遮罩
    pendingNavigation: '', // 待跳转的页面
    isExistingUser: false, // 是否是已存在的用户
  },

  async onLoad() {
    this.onBaseLoad();
    // 页面特有的初始化逻辑
    if (getApp().globalData.inviteCode) {
      this.setData({
        inviterCode: getApp().globalData.inviteCode,
      });
      this.handleInvitation();
    }

    // 预加载demo图片
    this.preloadDemoImages();
    // 启动自动滑动演示
    this.startAutoSlideDemo();

    // 检查用户是否存在
    try {
      await app.userExists();
      this.setData({
        isExistingUser: app.globalData.isExistingUser,
      });
    } catch (error) {
      console.error('检查用户状态失败：', error);
      // 如果检查失败，默认当作新用户处理
      this.setData({
        isExistingUser: false,
      });
    }
  },

  onShow() {
    this.onBaseShow();
    // 如果用户未交互，继续自动滑动
    if (!this.data.userInteracted) {
      this.startAutoSlideDemo();
    }
  },

  onHide() {
    this.onBaseHide();
    // 停止自动滑动
    this.stopAutoSlideDemo();
  },

  onUnload() {
    this.onBaseUnload();
    // 停止自动滑动
    this.stopAutoSlideDemo();
  },

  // 检查登录状态并导航
  checkLoginAndNavigate(e) {
    const target = e.currentTarget.dataset.target;

    if (this.data.userInfo) {
      // 已登录，直接导航
      this.navigateToTarget(target);
    } else {
      // 未登录，显示登录遮罩
      this.setData({
        showLoginMask: true,
        pendingNavigation: target,
        isExistingUser: app.globalData.isExistingUser, // 确保使用最新的状态
      });
    }
  },

  // 导航到目标页面
  navigateToTarget(target) {
    const url = target === 'hairstyle' ? '/pages/hairstyle/hairstyle' : '/pages/styling/styling';
    wx.navigateTo({
      url,
      fail: err => {
        console.error('导航失败：', err);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none',
        });
      },
    });
  },

  // 重写基类的登录成功回调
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
        userInfo: app.globalData.userInfo,
        isLoggingIn: false,
        showLoginMask: false, // 隐藏登录遮罩
      });

      // 获取用户积分等信息
      await this.getUserStats();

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
        showLoginMask: true, // 保持登录遮罩显示
      });
      wx.showToast({
        title: '登录失败，请重试',
        icon: 'none',
      });
    }
  },

  // 预加载demo图片
  preloadDemoImages() {
    const demoImages = ['/images/before.jpg', '/images/after.jpg'];
    demoImages.forEach(imagePath => {
      wx.getImageInfo({
        src: imagePath,
        success: res => {
          console.log(`Demo image loaded: ${imagePath}`);
        },
        fail: err => {
          console.error(`Failed to load demo image: ${imagePath}`, err);
        },
      });
    });
  },

  // 启动自动滑动演示
  startAutoSlideDemo() {
    if (this.data.autoSlideTimer) {
      clearInterval(this.data.autoSlideTimer);
    }

    const autoSlideTimer = setInterval(() => {
      if (!this.data.userInteracted) {
        let newPosition = this.data.sliderPosition;
        if (newPosition < 100) {
          newPosition += 1;
        } else {
          newPosition = 0;
        }
        this.updateSliderPosition(newPosition);
      }
    }, 50);

    this.setData({ autoSlideTimer });
  },

  // 停止自动滑动演示
  stopAutoSlideDemo() {
    if (this.data.autoSlideTimer) {
      clearInterval(this.data.autoSlideTimer);
      this.setData({ autoSlideTimer: null });
    }
  },

  // 更新滑块位置和相关状态
  updateSliderPosition(position) {
    const isAfter = position > 50;
    this.setData({
      sliderPosition: position,
      currentDemoImage: isAfter ? '/images/after.jpg' : '/images/before.jpg',
      currentImageType: isAfter ? 'after' : 'before',
      currentImageLabel: isAfter ? '变身后' : '变身前',
    });
  },

  // 滑块相关方法
  onSliderTouchStart(e) {
    // 停止自动滑动
    this.stopAutoSlideDemo();
    this.setData({ userInteracted: true });

    // 获取滑块位置
    const touch = e.touches[0];
    const rect = e.currentTarget.getBoundingClientRect();
    const position = ((touch.clientX - rect.left) / rect.width) * 100;
    this.updateSliderPosition(Math.max(0, Math.min(100, position)));
  },

  onSliderTouchMove(e) {
    const touch = e.touches[0];
    const rect = e.currentTarget.getBoundingClientRect();
    const position = ((touch.clientX - rect.left) / rect.width) * 100;
    this.updateSliderPosition(Math.max(0, Math.min(100, position)));
  },

  onSliderTouchEnd(e) {
    // 可以添加一些结束时的动画效果
  },

  // 头像选择
  async onChooseAvatar(e) {
    const { avatarUrl } = e.detail;

    try {
      // 显示上传中的提示
      wx.showLoading({
        title: '头像上传中...',
        mask: true,
      });

      // 调用app.js中的上传方法
      const uploadResult = await app.uploadAvatar(avatarUrl);

      // 更新头像URL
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

  // 处理邀请逻辑
  handleInvitation() {
    if (this.data.inviterCode) {
      // 这里可以添加奖励逻辑
      console.log('通过邀请码进入：', this.data.inviterCode);
      // 可以调用服务器API记录邀请关系
    }
  },
});
