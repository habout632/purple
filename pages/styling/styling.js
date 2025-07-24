// 获取应用实例和配置
const app = getApp();
const API_CONFIG = require('../../config/api.js');
const PET_CONFIG = require('../../config/pet.js');
const basePage = require('../../behaviors/base-page');

Page({
  behaviors: [basePage],

  data: {
    // 页面特有的数据
    petAvatar: '',
    designTitle: '',
    designCount: 0,
    selectedPetStyle: null,
    petStyles: [],
  },

  onLoad() {
    this.onBaseLoad();
    // 页面特有的初始化逻辑
  },

  onShow() {
    this.onBaseShow();
  },

  onHide() {
    this.onBaseHide();
  },

  onUnload() {
    this.onBaseUnload();
  },

  // 选择宠物造型
  selectPetStyle(e) {
    const { id } = e.currentTarget.dataset;
    const selectedStyle = this.data.petStyles.find(style => style.id === id);
    this.setData({
      selectedPetStyle: selectedStyle,
    });
  },

  // 开始生成
  startGeneration() {
    if (!this.data.selectedPetStyle) {
      wx.showToast({
        title: '请先选择一个造型',
        icon: 'none',
      });
      return;
    }

    // 开始生成进度
    this.startProgress();

    // 这里添加实际的生成逻辑
  },

  // 重新设计
  reDesign() {
    this.setData({
      step: 1,
    });
  },

  // 预览结果
  previewResult() {
    if (this.data.resultImage) {
      wx.previewImage({
        urls: [this.data.resultImage],
      });
    }
  },
});
