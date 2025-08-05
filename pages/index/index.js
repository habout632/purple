// 获取应用实例和配置
const app = getApp();
const API_CONFIG = require('../../config/api.js');
const { getInviteQrCode } = require('../../utils/invite.js');
const basePage = require('../../behaviors/base-page');

Page({
  behaviors: [basePage],

  data: {
    // Tab 相关
    currentTab: 'human', // 当前选中的tab: human, pet
    
    // 演示相关（主要用于人物造型tab）
    currentDemoImage: '/images/before.jpg',
    currentImageType: 'before',
    currentImageLabel: '变身前',
    sliderPosition: 0,
    userInteracted: false, // 用户是否已交互
    autoSlideTimer: null, // 自动滑动定时器

    // 登录相关
    showLoginMask: false, // 是否显示登录遮罩
    pendingNavigation: '', // 待跳转的页面
  },

  async onLoad() {
    // 如果检查到已经注册了的那么直接帮助他登入
    await app.userExists();
    if (app.globalData.isExistingUser) {
      await app.userLogin();
    }
    await this.onBaseLoad();
    // 预加载demo图片
    this.preloadDemoImages();
    // 启动自动滑动演示
    this.startAutoSlideDemo();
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

  // Tab 切换方法
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    if (tab && tab !== this.data.currentTab) {
      this.setData({ currentTab: tab });
      
      // 切换到人物造型tab时，启动演示
      if (tab === 'human' && !this.data.userInteracted) {
        this.startAutoSlideDemo();
      } else if (tab !== 'human') {
        // 切换到其他tab时，停止演示
        this.stopAutoSlideDemo();
      }
    }
  },

  // 导航到我的页面
  navigateToMe() {
    wx.navigateTo({
      url: '/pages/me/me',
      fail: err => {
        console.error('导航到我的页面失败：', err);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none',
        });
      },
    });
  },

  // 检查登录状态并导航
  checkLoginAndNavigate(e) {
    const target = e.currentTarget.dataset.target;
    this.navigateToTarget(target);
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

  // 登录成功回调
  onLoginSuccess(e) {
    const { userInfo } = e.detail;
    this.setData({
      userInfo,
      showLoginMask: false,
    });

    // 如果有待跳转的页面，进行跳转
    if (this.data.pendingNavigation) {
      this.navigateToTarget(this.data.pendingNavigation);
      this.setData({ pendingNavigation: '' });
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
});
