// 获取应用实例和配置
const app = getApp();
const { getInviteQrCode } = require('../../utils/invite.js');
const basePage = require('../../behaviors/base-page');

Page({
  behaviors: [basePage],

  data: {
    // 用户统计数据
    shareCount: 0, // 分享次数
    
    // 登录相关
    showLoginMask: false, // 是否显示登录遮罩
  },

  async onLoad() {
    // 如果检查到已经注册了的那么直接帮助他登入
    await app.userExists();
    if (app.globalData.isExistingUser) {
      await app.userLogin();
    }
    await this.onBaseLoad();
    
    // 加载用户信息
    this.loadUserProfile();
  },

  onShow() {
    this.onBaseShow();
    // 重新加载用户信息（可能从其他页面返回时有更新）
    this.loadUserProfile();
  },

  onHide() {
    this.onBaseHide();
  },

  onUnload() {
    this.onBaseUnload();
  },

  // 加载用户个人信息
  async loadUserProfile() {
    if (!this.data.userInfo) {
      return;
    }
    
    try {
      // 这里可以添加加载用户统计数据的逻辑
      // 例如获取分享次数、生成历史等
      this.setData({
        shareCount: this.data.shareCount || 0
      });
    } catch (error) {
      console.error('加载用户信息失败：', error);
    }
  },

  // 显示登录弹窗
  showLoginModal() {
    this.setData({ showLoginMask: true });
  },

  // 登录成功回调
  onLoginSuccess(e) {
    const { userInfo } = e.detail;
    this.setData({
      userInfo,
      showLoginMask: false,
    });

    // 重新加载用户信息
    this.loadUserProfile();
  },

  // 分享页面
  onShareAppMessage() {
    const { userInviteCode } = this.data;
    return {
      title: '紫色AI造型师 - 发现最适合你的造型',
      path: `/pages/index/index${userInviteCode ? `?invite=${userInviteCode}` : ''}`,
      imageUrl: '/images/share-cover.jpg'
    };
  },

  // 分享朋友圈
  onShareTimeline() {
    const { userInviteCode } = this.data;
    return {
      title: '紫色AI造型师 - 让AI帮你找到最适合的发型',
      query: userInviteCode ? `invite=${userInviteCode}` : '',
      imageUrl: '/images/share-cover.jpg'
    };
  },

  // 复制邀请码
  copyInviteCode() {
    if (!this.data.userInviteCode) {
      wx.showToast({
        title: '邀请码不存在',
        icon: 'none'
      });
      return;
    }

    wx.setClipboardData({
      data: this.data.userInviteCode,
      success: () => {
        wx.showToast({
          title: '邀请码已复制',
          icon: 'success'
        });
      },
      fail: () => {
        wx.showToast({
          title: '复制失败',
          icon: 'none'
        });
      }
    });
  },

  // 查看积分详情（可扩展）
  viewPointsDetail() {
    wx.showModal({
      title: '积分说明',
      content: '积分可用于生成AI造型，邀请好友注册可获得额外积分奖励。',
      showCancel: false,
      confirmText: '知道了'
    });
  },

  // 联系客服（可扩展）
  contactService() {
    wx.showModal({
      title: '联系客服',
      content: '如有问题，请通过小程序内反馈功能联系我们。',
      showCancel: false,
      confirmText: '知道了'
    });
  },

  // 查看使用帮助（可扩展）
  viewHelp() {
    wx.showModal({
      title: '使用帮助',
      content: '1. 上传照片\n2. 选择造型风格\n3. AI生成结果\n4. 分享给好友',
      showCancel: false,
      confirmText: '知道了'
    });
  }
}); 