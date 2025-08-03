// 获取应用实例和配置
const app = getApp();
const API_CONFIG = require('../../config/api.js');
const { getInviteQrCode } = require('../../utils/invite.js');
const basePage = require('../../behaviors/base-page');

Page({
  behaviors: [basePage],

  data: {
    step: 0, // 当前步骤：0-欢迎页面，1-选择发型，1.5-变化动画，2-展示结果
    userAvatar: '', // 用户上传的头像
    statusBarHeight: 0, // 状态栏高度

    // 模式相关
    isAutoMode: false, // 是否启用自动模式

    // 界面控制
    showPresetGroup: true, // 是否显示预设发型组（默认展开）
    showCustomGroup: false, // 是否显示自定义发型组

    selectedGender: null, // 选中的性别
    selectedHairLength: null, // 选中的发型长度
    selectedBangsType: null, // 选中的刘海类型
    selectedStyleType: null, // 选中的发型样式
    selectedHairColor: null, // 选中的发型颜色
    selectedDyeingType: null, // 选中的染发类型
    selectedHairStyle: null, // 选中的发型
    genderOptions: API_CONFIG.GENDER_OPTIONS, // 性别选项
    hairLengths: API_CONFIG.HAIR_LENGTHS, // 发型长度选项
    bangsTypes: API_CONFIG.BANGS_TYPES, // 刘海类型选项
    styleTypes: API_CONFIG.HAIR_STYLES_TYPES, // 发型样式选项
    hairColors: API_CONFIG.HAIR_COLORS, // 从配置文件获取颜色列表
    dyeingTypes: API_CONFIG.DYEING_TYPES, // 染发类型选项
    hairStyles: [], // 发型列表，根据性别动态加载
    trendyHairStyles: [], // 潮流时尚发型列表
    babyHairStyles: [], // 宝宝发型列表
    specialHairStyles: [], // 特殊发型列表
    resultImage: '', // 更换发型后的结果图
    isProcessing: false, // 是否正在处理
    progressWidth: 0, // 进度条宽度
    progressText: '准备中...', // 进度文本
    elapsedTime: '0.0', // 已用时间
    aiStartTime: null, // 用于记录AI处理开始时间
    transformStartTime: null, // 用于记录整个过程的开始时间
    aiProcessing: false, // AI是否正在处理
    aiCompleted: false, // AI是否已完成

    // AI分析相关
    aiAnalysisStep: 0, // AI分析步骤：0-未开始，1-正在分析，2-分析完成
    aiAnalysisContent: '', // AI分析的流式输出内容
    finalFluxPrompt: '', // 最终生成的 FLUX 提示词
    aiRecommendation: null, // AI推荐结果（用户友好的显示）
    showDetailedAnalysis: false, // 是否显示详细分析报告
    formattedAnalysisContent: '', // 格式化的分析内容

    // 五款推荐造型
    recommendedStyles: [], // 解析出的五款推荐造型
    currentStyleIndex: 0, // 当前选中的造型索引
    specialRecommendationIndex: 0, // 特别推荐的造型索引

    // 单图滑动切换相关数据
    sliderPosition: 0, // 滑块位置 (0-100)，0为before，100为after
    userInteracted: false, // 用户是否已交互
    autoSlideTimer: null, // 自动滑动定时器
    currentDemoImage: '/images/before.jpg', // 当前显示的图片
    currentImageType: 'before', // 当前图片类型：before/after
    currentImageLabel: '变身前', // 当前图片标签

    // 滚动相关
    scrollTop: 0, // AI分析内容滚动位置

    // LLM输出控制
    llmOutputStarted: false, // 标记LLM是否已开始输出

    userInviteCode: '', // 用户的邀请码
    inviteQRCodeUrl: '', // 用户邀请二维码
    inviterCode: '', // 邀请人的邀请码

    // 登录相关
    hasShownLoginModal: false, // 是否已经显示过登录弹窗
    isLoggingIn: false, // 是否正在登录中
    isInviteSharing: false, // 是否是邀请分享
  },

  async onLoad() {
    this.onBaseLoad();
    // 页面加载时的初始化 - 直接进入人物造型设计
    wx.showLoading({
      title: '正在加载人物造型...',
      mask: true,
    });

    // 检查API配置
    if (!API_CONFIG.FAL_AI.API_KEY) {
      API_CONFIG.debugWarn('AI API Key not configured, will use fallback mode');
    }

    // 获取系统信息，设置状态栏高度
    const systemInfo = wx.getSystemInfoSync();
    this.setData({
      statusBarHeight: systemInfo.statusBarHeight || 20,
    });

    setTimeout(() => {
      wx.hideLoading();
    }, 1000);
  },

  onShow() {
    this.onBaseShow();
  },

  onHide() {
    this.onBaseHide();
  },

  onUnload() {
    this.onBaseUnload();
    if (this.data.autoSlideTimer) {
      clearInterval(this.data.autoSlideTimer);
    }
    // 清除定时器
    if (this.userInfoTimer) {
      clearInterval(this.userInfoTimer);
    }
    // 清除邀请分享定时器
    if (this.inviteSharingTimer) {
      clearTimeout(this.inviteSharingTimer);
    }
    // 重置邀请分享状态
    this.setInviteSharing(false);
  },

  // 预加载demo展示图片
  preloadDemoImages() {
    const demoImages = ['/images/before.jpg', '/images/after.jpg'];

    demoImages.forEach(imagePath => {
      wx.getImageInfo({
        src: imagePath,
        success: res => {
          API_CONFIG.debugLog(`Demo image loaded: ${imagePath}, size: ${res.width}x${res.height}`);
        },
        fail: err => {
          API_CONFIG.debugWarn(`Failed to load demo image: ${imagePath}`, err);
        },
      });
    });
  },

  // 处理导航栏返回按钮点击
  handleBackPress() {
    wx.navigateBack({
      delta: 1,
    });
  },

  // 开始人物造型设计
  startHairstyleDesign() {
    // 检查用户是否已登录
    if (!this.data.userInfo) {
      wx.showToast({
        title: '请先登录使用功能',
        icon: 'none',
        duration: 2000,
      });
      return;
    }

    // 直接弹出照片选择
    this.uploadAvatar();
  },

  // 上传头像
  uploadAvatar() {
    wx.showActionSheet({
      itemList: ['从相册选择', '拍照'],
      success: res => {
        let sourceType = res.tapIndex === 0 ? ['album'] : ['camera'];

        wx.chooseImage({
          count: 1,
          sizeType: ['compressed'],
          sourceType: sourceType,
          success: res => {
            wx.showLoading({
              title: '正在处理...',
              mask: true,
            });

            setTimeout(() => {
              this.setData({
                userAvatar: res.tempFilePaths[0],
                step: 1,
              });
              wx.hideLoading();
              wx.showToast({
                title: '图片上传成功',
                icon: 'success',
                duration: 1500,
              });
            }, 800);
          },
          fail: () => {
            wx.showToast({
              title: '取消上传',
              icon: 'none',
            });
          },
        });
      },
    });
  },

  // 选择性别
  selectGender(e) {
    const { id } = e.currentTarget.dataset;
    // 实现性别选择逻辑
  },

  // 选择发型长度
  selectHairLength(e) {
    const { id } = e.currentTarget.dataset;
    // 实现长度选择逻辑
  },

  // 选择刘海类型
  selectBangsType(e) {
    const { id } = e.currentTarget.dataset;
    // 实现刘海选择逻辑
  },

  // 选择发型样式
  selectStyleType(e) {
    const { id } = e.currentTarget.dataset;
    // 实现样式选择逻辑
  },

  // 选择发型颜色
  selectHairColor(e) {
    const { id } = e.currentTarget.dataset;
    // 实现颜色选择逻辑
  },

  // 选择染发类型
  selectDyeingType(e) {
    const { id } = e.currentTarget.dataset;
    // 实现染发类型选择逻辑
  },

  // 切换预设发型组的展开/折叠状态
  togglePresetGroup() {
    this.setData({
      showPresetGroup: !this.data.showPresetGroup,
    });
  },

  // 切换自定义发型组的展开/折叠状态
  toggleCustomGroup() {
    this.setData({
      showCustomGroup: !this.data.showCustomGroup,
    });
  },

  // 开始生成发型（新的入口方法）
  startGeneration() {
    if (this.data.isProcessing) {
      wx.showToast({
        title: '正在处理中，请稍候',
        icon: 'none',
      });
      return;
    }

    // 检查用户是否登录以及积分是否足够（需要10积分）
    if (!this.data.userInfo) {
      // 用户未登录，提示登录获取免费积分
      wx.showModal({
        title: '需要登录体验',
        content: '🎁 登录即可获得免费积分！\n\n• 登录获得50免费积分\n• 生成人物造型需消耗10积分\n• 每次生成都是独特的AI魔法✨',
        confirmText: '立即登录',
        cancelText: '稍后再说',
        success: (res) => {
          if (res.confirm) {
            this.handleLogin()
          }
        }
      })
      return
    }

    if (this.data.points < 10) {
      this.showInviteModal();
      return;
    }

    // 检查是否至少选择了性别
    if (!this.data.selectedGender) {
      wx.showToast({
        title: '请先选择发型类型',
        icon: 'none',
      });
      return;
    }

    // 检查是否需要选择具体发型
    const hasSpecificStyle = this.data.selectedHairStyle;
    const hasAnyCustomization =
      this.data.selectedHairLength ||
      this.data.selectedBangsType ||
      this.data.selectedStyleType ||
      this.data.selectedHairColor ||
      this.data.selectedDyeingType;

    // 如果用户没有选择具体发型也没有任何定制选项，提示至少选择一个选项
    if (!hasSpecificStyle && !hasAnyCustomization) {
      wx.showToast({
        title: '请至少选择一个发型选项，或选择具体发型',
        icon: 'none',
        duration: 3000,
      });
      return;
    }

    // 确保有发型数据可用（即使用户没有选择具体发型）
    if (!this.data.hairStyles || this.data.hairStyles.length === 0) {
      const hairStylesList = API_CONFIG.getHairStylesByGender(this.data.selectedGender.id);
      this.setData({
        hairStyles: hairStylesList,
      });
    }

    // 设置处理状态并开始生成
    this.setData({
      isProcessing: true,
      step: 1.5, // 进入变化动画阶段
      progressWidth: 0,
      progressText: '正在连接AI服务...',
    });

    // 提供触觉反馈
    wx.vibrateShort();

    wx.showToast({
      title: '开始AI魔法变身',
      icon: 'success',
      duration: 1500,
    });

    // 延迟一下再进入变化动画步骤
    setTimeout(() => {
      this.startTransformationAnimation();
    }, 500);
  },

  // 选择发型
  selectHairStyle(e) {
    const { id } = e.currentTarget.dataset;
    // 实现发型选择逻辑
  },

  // 开始变化动画和进度模拟
  startTransformationAnimation() {
    // 重新设计进度步骤，前端动画和后台AI处理并行进行
    const progressSteps = [
      { width: 10, text: '🔍 正在分析用户图片特征...', delay: 600 },
      { width: 20, text: '👤 识别面部轮廓和比例...', delay: 700 },
      { width: 30, text: '🎨 解析选定的发型颜色...', delay: 600 },
      { width: 40, text: '💇‍♀️ 加载发型模板数据...', delay: 500 },
      { width: 50, text: '🤖 启动AI智能引擎...', delay: 800 },
      { width: 60, text: '⚡ AI正在理解发型需求...', delay: 900 },
      { width: 70, text: '🎭 生成个性化发型方案...', delay: 1000 },
      { width: 80, text: '✨ 调整发型与脸型匹配度...', delay: 800 },
      { width: 90, text: '🔧 精细优化发型细节...', delay: 700 },
    ];

    let currentStep = 0;
    let startTime = Date.now();
    let aiProcessing = false; // 标记AI是否正在处理
    let aiCompleted = false; // 标记AI是否已完成

    // 记录整个过程的开始时间
    this.setData({
      transformStartTime: startTime,
      aiProcessing: false,
      aiCompleted: false,
    });

    // 同时启动AI处理（并行处理）
    setTimeout(() => {
      this.generateResultWithAI();
    }, 1000); // 延迟1秒后开始AI处理，让动画先开始

    const updateProgress = () => {
      if (currentStep < progressSteps.length) {
        const step = progressSteps[currentStep];
        const elapsedTime = ((Date.now() - startTime) / 1000).toFixed(1);

        this.setData({
          progressWidth: step.width,
          progressText: step.text,
          elapsedTime: elapsedTime,
        });

        currentStep++;

        // 继续下一步动画
        setTimeout(() => {
          updateProgress();
        }, step.delay);
      } else {
        // 前端动画完成（90%），检查AI是否完成
        this.checkAICompletion();
      }
    };

    // 开始进度动画
    updateProgress();
  },

  // 检查AI完成状态
  checkAICompletion() {
    const checkInterval = setInterval(() => {
      const elapsedTime = ((Date.now() - this.data.transformStartTime) / 1000).toFixed(1);
      this.setData({
        elapsedTime: elapsedTime,
      });

      if (this.data.aiCompleted) {
        // AI已完成，直接跳到100%
        clearInterval(checkInterval);
        this.setData({
          progressWidth: 100,
          progressText: '🎉 魔法变身大功告成！',
        });

        // 短暂延迟后显示结果
        setTimeout(() => {
          this.setData({
            step: 2,
            isProcessing: false,
            transformStartTime: null,
          });
        }, 500);
      } else if (this.data.aiProcessing) {
        // AI正在处理，显示相应状态
        if (this.data.progressWidth < 95) {
          this.setData({
            progressWidth: Math.min(95, this.data.progressWidth + 1),
            progressText: '🔮 AI魔法师正在施展终极变身术...',
          });
        }
      } else {
        // AI还未开始或出错，继续等待
        this.setData({
          progressText: '⏳ 等待AI魔法师准备就绪...',
        });
      }
    }, 200); // 每200ms检查一次
  },

  // 使用 fal.ai API 生成结果图
  async generateResultWithAI() {
    // 标记AI开始处理
    this.setData({
      aiProcessing: true,
    });

    // 检查API配置
    if (!API_CONFIG.FAL_AI.API_KEY) {
      wx.showToast({
        title: 'AI服务暂不可用',
        icon: 'none',
        duration: 2000,
      });
      this.generateResultWithCanvas();
      return;
    }

    try {
      // 首先将图片转换为base64
      const imageBase64 = await this.convertImageToBase64(this.data.userAvatar);

      // 根据模式选择提示词
      let dynamicPrompt;
      if (this.data.isAutoMode && this.data.finalFluxPrompt) {
        // 自动模式：使用AI分析生成的提示词
        dynamicPrompt = this.data.finalFluxPrompt;
        API_CONFIG.debugLog('=== 自动模式提示词检查 ===');
        API_CONFIG.debugLog('finalFluxPrompt:', this.data.finalFluxPrompt);
        API_CONFIG.debugLog('最终使用的提示词:', dynamicPrompt);
        API_CONFIG.debugLog('==============================');
      } else {
        // 自由探索模式：根据是否选择了具体发型来决定生成方式
        if (this.data.selectedHairStyle) {
          // 用户选择了具体发型，使用传统的生成方法
          dynamicPrompt = API_CONFIG.generatePrompt(
            this.data.selectedHairStyle,
            this.data.selectedHairColor,
            this.data.selectedHairLength,
            this.data.selectedBangsType,
            this.data.selectedStyleType,
            this.data.selectedDyeingType
          );
          API_CONFIG.debugLog('使用具体发型的提示词:', dynamicPrompt);
        } else {
          // 用户没有选择具体发型，但选择了其他定制选项，使用自定义生成方法
          dynamicPrompt = API_CONFIG.generateCustomPrompt(
            this.data.selectedHairColor,
            this.data.selectedHairLength,
            this.data.selectedBangsType,
            this.data.selectedStyleType,
            this.data.selectedDyeingType
          );
          API_CONFIG.debugLog('使用自定义特征的提示词:', dynamicPrompt);
        }
      }

      // 打印调试信息
      API_CONFIG.debugLog('=== AI 请求调试信息 ===');
      API_CONFIG.debugLog('当前模式:', this.data.isAutoMode ? 'AI自动模式' : '自由探索模式');

      if (this.data.isAutoMode) {
        API_CONFIG.debugLog('AI分析推荐:', this.data.aiRecommendation);
      } else {
        API_CONFIG.debugLog(
          '选择的发型:',
          (this.data.selectedHairStyle && this.data.selectedHairStyle.name) || '未选择'
        );
        API_CONFIG.debugLog(
          '选择的长度:',
          (this.data.selectedHairLength && this.data.selectedHairLength.name) || '未选择'
        );
        API_CONFIG.debugLog(
          '选择的刘海:',
          (this.data.selectedBangsType && this.data.selectedBangsType.name) || '未选择'
        );
        API_CONFIG.debugLog(
          '选择的样式:',
          (this.data.selectedStyleType && this.data.selectedStyleType.name) || '未选择'
        );
        API_CONFIG.debugLog(
          '选择的颜色:',
          (this.data.selectedHairColor && this.data.selectedHairColor.name) || '未选择'
        );
        API_CONFIG.debugLog(
          '选择的染发类型:',
          (this.data.selectedDyeingType && this.data.selectedDyeingType.name) || '未选择'
        );
      }

      API_CONFIG.debugLog('动态生成的提示词:', dynamicPrompt);
      API_CONFIG.debugLog('图片Base64长度:', imageBase64.length);
      API_CONFIG.debugLog('========================');

      // 获取当前选择的发型（用于判断是否使用LORA模型）
      let currentHairStyle = null;
      if (this.data.selectedHairStyle) {
        currentHairStyle = this.data.selectedHairStyle;
      } else if (
        this.data.isAutoMode &&
        this.data.recommendedStyles &&
        this.data.recommendedStyles[this.data.currentStyleIndex]
      ) {
        // 在AI模式下，从推荐样式中获取对应的发型信息
        const recommendedStyle = this.data.recommendedStyles[this.data.currentStyleIndex];
        if (recommendedStyle.fluxPrompt) {
          // 如果推荐样式包含栗子头相关的提示词，标记为使用LORA
          if (
            recommendedStyle.fluxPrompt.includes('rounded dome shape') ||
            recommendedStyle.fluxPrompt.includes('chestnut-like silhouette') ||
            recommendedStyle.name === '栗子头'
          ) {
            currentHairStyle = { useLora: true, name: '栗子头' };
          }
        }
      }

      // 使用新的API配置生成方法
      const { apiConfig, requestData } = API_CONFIG.generateHairStyleRequest(
        imageBase64,
        dynamicPrompt,
        currentHairStyle
      );

      // 添加随机种子
      requestData.seed = Math.floor(Math.random() * 2147483647);

      // 最终API调用前的汇总日志
      API_CONFIG.debugLog('🚀 === 即将发起 API 调用 ===');
      API_CONFIG.debugLog('最终确认 - 使用模型:', apiConfig.modelType);
      API_CONFIG.debugLog('最终确认 - API端点:', apiConfig.baseUrl);
      API_CONFIG.debugLog('最终确认 - 是否LORA:', apiConfig.useLora);
      API_CONFIG.debugLog('最终确认 - 发型名称:', currentHairStyle?.name || '未指定');
      API_CONFIG.debugLog('最终确认 - 提示词:', requestData.prompt);
      API_CONFIG.debugLog('最终确认 - 随机种子:', requestData.seed);

      if (apiConfig.useLora) {
        API_CONFIG.debugLog('🎯 栗子头 LORA 模型最终确认:');
        API_CONFIG.debugLog('  - 即将使用 flux kontext dev + lora');
        API_CONFIG.debugLog('  - 期望获得更精准的栗子头效果');
        API_CONFIG.debugLog('  - LORA文件已配置:', !!requestData.diffusers_lora_file);
      }
      API_CONFIG.debugLog('===============================');

      const response = await this.callFalAI(requestData, apiConfig);

      if (response.success) {
        if (response.data.images && response.data.images.length > 0) {
          // LORA 模型成功响应的特殊日志
          if (apiConfig.useLora) {
            API_CONFIG.debugLog('🎉 === 栗子头 LORA 模型生成成功！===');
            API_CONFIG.debugLog('🔥 LORA模型成功生成栗子头发型');
            API_CONFIG.debugLog('生成的图片URL:', response.data.images[0].url);
            API_CONFIG.debugLog('图片数量:', response.data.images.length);
            API_CONFIG.debugLog('发型效果:', '栗子头专业效果');
            API_CONFIG.debugLog('模型优势:', '使用微调LORA模型，效果更精准');
            API_CONFIG.debugLog('=====================================');
          }
          // 调用消耗积分接口
          app
            .consumePoints(10, '生成AI发型')
            .then(data => {
              // 更新页面显示的积分
              this.setData({
                points: data.remainingPoints,
              });
            })
            .catch(err => {
              console.error('消耗积分失败：', err);
            });

          // AI生成成功
          this.setData({
            resultImage: response.data.images[0].url,
            aiCompleted: true,
            aiProcessing: false,
          });

          wx.showToast({
            title: '✨ AI魔法完成！',
            icon: 'success',
            duration: 2000,
          });
        } else {
          // 返回格式异常，使用Canvas fallback
          API_CONFIG.debugWarn('Unexpected API response format:', response.data);
          this.generateResultWithCanvas();
        }
      } else {
        // API调用失败，显示错误信息并使用Canvas fallback
        API_CONFIG.debugError('❌ AI API failed:', response.error);

        // LORA 模型调用失败的特殊错误日志
        if (apiConfig.useLora) {
          API_CONFIG.debugError('💥 === 栗子头 LORA 模型调用失败 ===');
          API_CONFIG.debugError('🔥 LORA模型调用失败详情:');
          API_CONFIG.debugError('  - 失败的发型:', currentHairStyle?.name || '栗子头');
          API_CONFIG.debugError('  - 失败的端点:', apiConfig.baseUrl);
          API_CONFIG.debugError('  - 错误信息:', response.error);
          API_CONFIG.debugError('  - 可能原因: LORA文件问题、网络问题或API限制');
          API_CONFIG.debugError('  - 建议操作: 将自动回退到标准模型');
          API_CONFIG.debugError('========================================');

          wx.showToast({
            title: 'LORA模型繁忙，使用预览模式',
            icon: 'none',
            duration: 2000,
          });
        } else {
          wx.showToast({
            title: 'AI服务繁忙，使用预览模式',
            icon: 'none',
            duration: 2000,
          });
        }

        this.generateResultWithCanvas();
      }
    } catch (error) {
      API_CONFIG.debugError('❌ AI generation error:', error);

      // LORA 模型异常的特殊错误日志
      if (apiConfig && apiConfig.useLora) {
        API_CONFIG.debugError('💥 === 栗子头 LORA 模型异常 ===');
        API_CONFIG.debugError('🔥 LORA模型异常详情:');
        API_CONFIG.debugError('  - 异常的发型:', currentHairStyle?.name || '栗子头');
        API_CONFIG.debugError('  - 异常类型:', error.name || 'Unknown');
        API_CONFIG.debugError('  - 异常信息:', error.message || error);
        API_CONFIG.debugError('  - 建议操作: 检查网络连接和LORA配置');
        API_CONFIG.debugError('=====================================');

        wx.showToast({
          title: 'LORA模型网络异常，使用预览模式',
          icon: 'none',
          duration: 2000,
        });
      } else {
        wx.showToast({
          title: '网络不稳定，使用预览模式',
          icon: 'none',
          duration: 2000,
        });
      }

      this.generateResultWithCanvas();
    }
  },

  // 调用 fal.ai API
  callFalAI(requestData, apiConfig = null) {
    // 如果没有提供apiConfig，使用默认配置
    if (!apiConfig) {
      apiConfig = {
        baseUrl: API_CONFIG.FAL_AI.BASE_URL,
        useLora: false,
        modelType: 'flux-kontext-pro',
      };
    }

    // 详细的API调用前日志
    const startTime = Date.now();
    API_CONFIG.debugLog('🌐 === 开始 API 调用 ===');
    API_CONFIG.debugLog('调用时间:', new Date().toLocaleString());
    API_CONFIG.debugLog('模型类型:', apiConfig.modelType);
    API_CONFIG.debugLog('API端点:', apiConfig.baseUrl);
    API_CONFIG.debugLog('是否使用LORA:', apiConfig.useLora);

    if (apiConfig.useLora) {
      API_CONFIG.debugLog('🔥 LORA模型调用详情:');
      API_CONFIG.debugLog('  - loras 参数:', requestData.loras ? '已配置' : '未配置');
      if (requestData.loras && Array.isArray(requestData.loras)) {
        API_CONFIG.debugLog('  - loras 数组长度:', requestData.loras.length);
        requestData.loras.forEach((lora, index) => {
          API_CONFIG.debugLog(
            `  - LoRA ${index + 1}: path=${lora.path.substring(0, 50)}..., scale=${lora.scale}`
          );
        });
      }
      API_CONFIG.debugLog(
        '  - LORA 参数格式验证:',
        requestData.loras ? '✅ 正确格式' : '❌ 格式错误'
      );
    }

    API_CONFIG.debugLog('📤 请求详情:');
    API_CONFIG.debugLog('  - 请求方法: POST');
    API_CONFIG.debugLog('  - 超时时间:', API_CONFIG.FAL_AI.TIMEOUT + 'ms');
    API_CONFIG.debugLog('  - 请求头: Authorization, Content-Type, User-Agent');
    API_CONFIG.debugLog('  - 提示词:', requestData.prompt?.substring(0, 100) + '...');
    API_CONFIG.debugLog('  - 图片数据大小:', requestData.image_url?.length + ' 字符');
    API_CONFIG.debugLog('  - 其他参数:', {
      guidance_scale: requestData.guidance_scale,
      safety_tolerance: requestData.safety_tolerance,
      output_format: requestData.output_format,
      sync_mode: requestData.sync_mode,
      seed: requestData.seed,
    });

    return new Promise(resolve => {
      wx.request({
        url: apiConfig.baseUrl,
        method: 'POST',
        header: {
          Authorization: `Key ${API_CONFIG.FAL_AI.API_KEY}`,
          'Content-Type': 'application/json',
          'User-Agent': 'WeChatMiniProgram/1.0',
        },
        data: requestData,
        timeout: API_CONFIG.FAL_AI.TIMEOUT,
        success: res => {
          const endTime = Date.now();
          const duration = endTime - startTime;

          API_CONFIG.debugLog('📥 === API 响应成功 ===');
          API_CONFIG.debugLog('响应时间:', new Date().toLocaleString());
          API_CONFIG.debugLog('调用耗时:', duration + 'ms');
          API_CONFIG.debugLog('状态码:', res.statusCode);
          API_CONFIG.debugLog('使用的模型:', apiConfig.modelType);
          API_CONFIG.debugLog('API端点:', apiConfig.baseUrl);

          if (apiConfig.useLora) {
            API_CONFIG.debugLog('🎯 === FLUX KONTEXT LORA 响应成功 ===');
            API_CONFIG.debugLog('  - 🚀 LORA模型调用成功！');
            API_CONFIG.debugLog('  - 💥 栗子头发型生成完成');
            API_CONFIG.debugLog('  - 📊 响应数据类型:', typeof res.data);
            if (res.data && res.data.images) {
              API_CONFIG.debugLog('  - 🎨 生成图片数量:', res.data.images.length);
              API_CONFIG.debugLog(
                '  - 🖼️ 首张图片URL前缀:',
                res.data.images[0]?.url?.substring(0, 50) + '...'
              );
              API_CONFIG.debugLog('  - ✨ LORA特化效果:', '栗子头造型已应用');
            }
            API_CONFIG.debugLog('  - 🔥 LORA处理状态: 完美成功');
            API_CONFIG.debugLog('==========================================');
          }

          API_CONFIG.debugLog('完整响应数据:', res.data);

          if (res.statusCode === 200) {
            API_CONFIG.debugLog('✅ API调用成功完成');
            resolve({
              success: true,
              data: res.data,
            });
          } else {
            API_CONFIG.debugError('❌ API响应状态异常:');
            API_CONFIG.debugError('状态码:', res.statusCode);
            API_CONFIG.debugError('错误详情:', res.data);

            if (apiConfig.useLora) {
              API_CONFIG.debugError('🔥 === FLUX KONTEXT LORA HTTP错误诊断 ===');
              API_CONFIG.debugError('  - ❌ LORA API调用返回错误状态');
              API_CONFIG.debugError('  - 📊 HTTP状态码:', res.statusCode);
              if (res.statusCode === 401) {
                API_CONFIG.debugError('  - 🚨 401错误: API Key无效或权限不足');
                API_CONFIG.debugError('  - 💡 建议: 检查API Key配置和LORA模型访问权限');
              } else if (res.statusCode === 400) {
                API_CONFIG.debugError('  - 🚨 400错误: 请求参数错误');
                API_CONFIG.debugError('  - 💡 建议: 检查loras参数格式是否正确');
              } else if (res.statusCode === 429) {
                API_CONFIG.debugError('  - 🚨 429错误: API调用频率超限');
                API_CONFIG.debugError('  - 💡 建议: 稍后重试或升级API配额');
              }
              API_CONFIG.debugError('  - 🔄 建议: 尝试使用标准flux模型作为备选方案');
              API_CONFIG.debugError('============================================');
            }

            resolve({
              success: false,
              error: `HTTP ${res.statusCode}: ${res.data?.detail || res.data?.message || 'Unknown error'}`,
            });
          }
        },
        fail: err => {
          const endTime = Date.now();
          const duration = endTime - startTime;

          API_CONFIG.debugError('💥 === API 调用失败 ===');
          API_CONFIG.debugError('失败时间:', new Date().toLocaleString());
          API_CONFIG.debugError('调用耗时:', duration + 'ms');
          API_CONFIG.debugError('失败的模型:', apiConfig.modelType);
          API_CONFIG.debugError('失败的端点:', apiConfig.baseUrl);
          API_CONFIG.debugError('是否LORA调用:', apiConfig.useLora);
          API_CONFIG.debugError('错误详情:', err);

          if (apiConfig.useLora) {
            API_CONFIG.debugError('🔥 === FLUX KONTEXT LORA 调用失败诊断 ===');
            API_CONFIG.debugError('  - ❌ 栗子头发型生成失败');
            API_CONFIG.debugError('  - 🔍 失败原因分析:');
            API_CONFIG.debugError('    1. LORA模型文件URL无效或不可访问');
            API_CONFIG.debugError('    2. API Key权限不足或配额耗尽');
            API_CONFIG.debugError('    3. loras参数格式错误');
            API_CONFIG.debugError('    4. 网络连接问题或超时');
            API_CONFIG.debugError('  - 🛠️ 建议排查步骤:');
            API_CONFIG.debugError('    1. 验证LORA文件URL有效性');
            API_CONFIG.debugError('    2. 检查API Key和配额状态');
            API_CONFIG.debugError('    3. 确认loras参数格式正确');
            API_CONFIG.debugError('  - 📍 失败端点:', apiConfig.baseUrl);
            API_CONFIG.debugError('  - 🚨 建议回退到标准flux模型');
            API_CONFIG.debugError('=============================================');
          }

          resolve({
            success: false,
            error: err.errMsg || 'Network error',
          });
        },
      });
    });
  },

  // 将图片转换为base64格式
  convertImageToBase64(imagePath) {
    return new Promise((resolve, reject) => {
      wx.getFileSystemManager().readFile({
        filePath: imagePath,
        encoding: 'base64',
        success: res => {
          // 检测图片格式
          let mimeType = 'image/jpeg';

          if (imagePath.toLowerCase().includes('.png')) {
            mimeType = 'image/png';
          } else if (imagePath.toLowerCase().includes('.webp')) {
            mimeType = 'image/webp';
          }

          const base64Data = `data:${mimeType};base64,${res.data}`;
          resolve(base64Data);
        },
        fail: err => {
          API_CONFIG.debugError('Failed to convert image to base64:', err);
          reject(err);
        },
      });
    });
  },

  // Canvas fallback方法（当AI API不可用时）
  generateResultWithCanvas() {
    // 标记AI开始处理
    this.setData({
      aiProcessing: true,
    });

    wx.showToast({
      title: '使用本地预览模式',
      icon: 'none',
      duration: 2000,
    });

    // 使用Canvas生成合成图像
    const ctx = wx.createCanvasContext('resultCanvas', this);

    // 先绘制用户头像
    ctx.drawImage(this.data.userAvatar, 0, 0, 300, 300);

    // 再绘制发型参考图（如果有的话）
    if (this.data.selectedHairStyle && this.data.selectedHairStyle.image) {
      ctx.globalAlpha = 0.3; // 设置透明度以显示叠加效果
      ctx.drawImage(this.data.selectedHairStyle.image, 0, 0, 300, 300);
      ctx.globalAlpha = 1.0; // 恢复透明度
    }

    ctx.draw(false, () => {
      setTimeout(() => {
        wx.canvasToTempFilePath(
          {
            canvasId: 'resultCanvas',
            success: res => {
              // Canvas生成成功
              this.setData({
                resultImage: res.tempFilePath,
                aiCompleted: true,
                aiProcessing: false,
              });
              wx.showToast({
                title: '预览生成完成',
                icon: 'success',
              });
            },
            fail: () => {
              // 如果Canvas也失败，直接使用原图
              this.setData({
                resultImage: this.data.userAvatar,
                aiCompleted: true,
                aiProcessing: false,
              });
              wx.showToast({
                title: '使用原图预览',
                icon: 'none',
              });
            },
          },
          this
        );
      }, 1500); // 模拟一些处理时间
    });
  },

  // 重新生成结果
  regenerateResult() {
    if (this.data.isProcessing) {
      wx.showToast({
        title: '请等待当前处理完成',
        icon: 'none',
      });
      return;
    }

    // 检查用户是否登录以及积分是否足够（需要10积分）
    if (!this.data.userInfo) {
      // 用户未登录，提示登录获取免费积分
      wx.showModal({
        title: '需要登录体验',
        content: '🎁 登录即可获得免费积分！\n\n• 登录获得50免费积分\n• 重新生成人物造型需消耗10积分\n• 每次生成都是独特的AI魔法✨',
        confirmText: '立即登录',
        cancelText: '稍后再说',
        success: (res) => {
          if (res.confirm) {
            this.handleLogin()
          }
        }
      })
      return
    }

    if (this.data.points < 10) {
      this.showInviteModal();
      return;
      // 用户已登录但积分不足
      // wx.showModal({
      //   title: '积分不足',
      //   content: '🎭 重新生成人物造型需要10积分\n\n当前积分：' + this.data.points + '\n需要积分：10\n\n💡 你可以通过以下方式获得积分：\n• 邀请好友注册\n• 分享作品到朋友圈',
      //   confirmText: '知道了',
      //   showCancel: false
      // })
      // return
    }

    wx.showModal({
      title: '重新生成',
      content: '将使用相同的发型和颜色重新生成，确定继续吗？',
      confirmText: '重新生成',
      cancelText: '取消',
      success: res => {
        if (res.confirm) {
          // 重置进度状态
          this.setData({
            step: 1.5, // 回到动画阶段
            isProcessing: true,
            progressWidth: 0,
            progressText: '正在重新生成...',
            elapsedTime: '0.0',
            resultImage: '', // 清空之前的结果
            transformStartTime: null, // 重置时间记录
            aiStartTime: null, // 重置AI时间记录
            aiProcessing: false, // 重置AI处理状态
            aiCompleted: false, // 重置AI完成状态
          });

          // 提供触觉反馈
          wx.vibrateShort();

          wx.showToast({
            title: '开始重新生成',
            icon: 'success',
            duration: 1500,
          });

          // 延迟一下再开始动画
          setTimeout(() => {
            this.startTransformationAnimation();
          }, 500);
        }
      },
    });
  },

  // 重新选择发型
  reSelect() {
    this.setData({
      step: 1,
    });
  },

  // 保存结果到相册
  saveResult() {
    if (!this.data.resultImage) {
      wx.showToast({
        title: '没有可保存的图片',
        icon: 'none',
      });
      return;
    }

    wx.showLoading({
      title: '正在保存...',
      mask: true,
    });

    // 如果是网络图片，先下载到本地
    if (this.data.resultImage.startsWith('http')) {
      wx.downloadFile({
        url: this.data.resultImage,
        success: res => {
          if (res.statusCode === 200) {
            this.saveImageToAlbum(res.tempFilePath);
          } else {
            wx.hideLoading();
            wx.showToast({
              title: '下载图片失败',
              icon: 'none',
            });
          }
        },
        fail: () => {
          wx.hideLoading();
          wx.showToast({
            title: '下载图片失败',
            icon: 'none',
          });
        },
      });
    } else {
      this.saveImageToAlbum(this.data.resultImage);
    }
  },

  // 保存图片到相册
  saveImageToAlbum(filePath) {
    wx.saveImageToPhotosAlbum({
      filePath: filePath,
      success: () => {
        wx.hideLoading();
        wx.showToast({
          title: '保存成功',
          icon: 'success',
          duration: 2000,
        });
      },
      fail: err => {
        wx.hideLoading();
        if (err.errMsg.includes('auth')) {
          wx.showModal({
            title: '需要授权',
            content: '需要授权访问相册才能保存照片',
            confirmText: '去授权',
            success: res => {
              if (res.confirm) {
                wx.openSetting();
              }
            },
          });
        } else {
          wx.showToast({
            title: '保存失败',
            icon: 'none',
          });
        }
      },
    });
  },

  // 分享结果
  shareResult() {
    if (!this.data.resultImage) {
      wx.showToast({
        title: '没有可分享的图片',
        icon: 'none',
      });
      return;
    }

    // 显示分享操作菜单
    wx.showActionSheet({
      itemList: ['分享给微信好友', '生成分享图片'],
      success: res => {
        if (res.tapIndex === 0) {
          // 分享给微信好友
          this.shareToFriend();
        } else if (res.tapIndex === 1) {
          // 生成分享图片
          this.generateShareImage();
        }
      },
      fail: () => {
        // 用户取消了操作
      },
    });
  },

  // 分享给微信好友
  shareToFriend() {
    if (!this.data.resultImage) {
      wx.showToast({
        title: '没有可分享的图片',
        icon: 'none',
      });
      return;
    }

    // 微信小程序不支持主动调用分享，需要引导用户使用右上角分享
    wx.showModal({
      title: '分享你的AI新造型',
      content: '点击右上角的【···】按钮，选择【发送给朋友】即可分享你的AI造型效果给好友！',
      showCancel: true,
      cancelText: '取消',
      confirmText: '知道了',
      success: res => {
        if (res.confirm) {
          // 确保分享菜单开启，并设置分享内容
          wx.showShareMenu({
            withShareTicket: true,
            menus: ['shareAppMessage', 'shareTimeline'],
          });

          // 给用户一个视觉提示，指向右上角
          wx.showToast({
            title: '请点击右上角【···】分享',
            icon: 'none',
            duration: 3000,
          });
        }
      },
    });
  },

  // 生成分享图片
  generateShareImage() {
    if (!this.data.resultImage) {
      wx.showToast({
        title: '没有可分享的图片',
        icon: 'none',
      });
      return;
    }

    wx.showLoading({
      title: '正在生成分享图...',
      mask: true,
    });

    console.log(`🖼️ 开始生成分享图片，原图URL: ${this.data.resultImage}`);

    // 先进行图片预处理验证
    this.preprocessImage(this.data.resultImage)
      .then(validImagePath => {
        console.log(`✅ 图片预处理成功: ${validImagePath}`);

        // 如果是网络图片，先下载到本地
        if (validImagePath.startsWith('http')) {
          return this.downloadImageWithRetry(validImagePath, 3);
        } else {
          console.log(`📁 使用本地图片: ${validImagePath}`);
          return Promise.resolve(validImagePath);
        }
      })
      .then(localPath => {
        console.log(`✅ 图片准备完成，本地路径: ${localPath}`);
        this.createShareCanvas(localPath);
      })
      .catch(error => {
        console.error('❌ 图片处理失败:', error);
        wx.hideLoading();

        // 检查是否是域名配置问题
        if (error.message && error.message.includes('domain list')) {
          wx.showModal({
            title: '域名配置问题',
            content: `图片下载失败，这是因为微信小程序的域名配置问题。\n\n需要在微信小程序后台的"开发设置"中配置以下域名：\n• request合法域名：v3.fal.media\n• downloadFile合法域名：v3.fal.media\n\n您可以选择：`,
            confirmText: '重新生成',
            cancelText: '分享邀请码',
            success: res => {
              if (res.confirm) {
                // 重新生成发型
                this.generateResultWithAI();
              } else if (res.cancel) {
                // 分享邀请码
                this.triggerShare();
              }
            },
          });
        } else {
          // 显示错误详情和备用方案
          wx.showModal({
            title: '图片处理失败',
            content: `处理图片时出错: ${error.message || '未知错误'}\n\n您可以选择：\n1. 重试处理\n2. 分享邀请码`,
            confirmText: '重试',
            cancelText: '分享邀请码',
            success: res => {
              if (res.confirm) {
                // 重试处理
                this.generateShareImage();
              } else if (res.cancel) {
                // 分享邀请码
                this.triggerShare();
              }
            },
          });
        }
      });
  },

  // 带重试机制的图片下载
  downloadImageWithRetry(url, retryCount = 3) {
    return new Promise((resolve, reject) => {
      const attemptDownload = attempt => {
        console.log(`📥 尝试下载图片 (第${attempt}次尝试): ${url}`);

        wx.downloadFile({
          url: url,
          header: {
            'User-Agent':
              'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15',
          },
          success: res => {
            console.log(`📋 下载响应状态: ${res.statusCode}`);

            if (res.statusCode === 200) {
              // 验证下载的图片是否有效
              wx.getImageInfo({
                src: res.tempFilePath,
                success: imageInfo => {
                  console.log(`✅ 图片验证成功: ${imageInfo.width}x${imageInfo.height}`);
                  resolve(res.tempFilePath);
                },
                fail: imageError => {
                  console.error(`❌ 图片验证失败:`, imageError);
                  if (attempt < retryCount) {
                    console.log(`🔄 图片验证失败，准备重试 (${attempt + 1}/${retryCount})`);
                    setTimeout(() => attemptDownload(attempt + 1), 1000 * attempt);
                  } else {
                    reject(new Error(`图片验证失败: ${imageError.errMsg}`));
                  }
                },
              });
            } else {
              console.error(`❌ 下载失败，状态码: ${res.statusCode}`);
              if (attempt < retryCount) {
                console.log(`🔄 下载失败，准备重试 (${attempt + 1}/${retryCount})`);
                setTimeout(() => attemptDownload(attempt + 1), 1000 * attempt);
              } else {
                reject(new Error(`下载失败，状态码: ${res.statusCode}`));
              }
            }
          },
          fail: downloadError => {
            console.error(`❌ 下载请求失败:`, downloadError);

            // 检查是否是域名配置问题
            if (downloadError.errMsg && downloadError.errMsg.includes('domain list')) {
              console.error(`🚨 域名配置问题: ${downloadError.errMsg}`);
              reject(
                new Error(
                  `域名配置问题: 请在微信小程序后台的"开发设置"中，将 ${this.extractDomainFromUrl(url)} 添加到 downloadFile 合法域名列表中`
                )
              );
              return;
            }

            if (attempt < retryCount) {
              console.log(`🔄 下载请求失败，准备重试 (${attempt + 1}/${retryCount})`);
              setTimeout(() => attemptDownload(attempt + 1), 1000 * attempt);
            } else {
              reject(new Error(`下载请求失败: ${downloadError.errMsg}`));
            }
          },
        });
      };

      attemptDownload(1);
    });
  },

  // 从URL中提取域名
  extractDomainFromUrl(url) {
    try {
      const matches = url.match(/^https?:\/\/([^\/?#]+)(?:[\/?#]|$)/i);
      return matches ? matches[1] : url;
    } catch (error) {
      return url;
    }
  },

  // 图片预处理和优化
  preprocessImage(imagePath) {
    return new Promise((resolve, reject) => {
      // 如果是本地图片，直接返回
      if (!imagePath.startsWith('http')) {
        resolve(imagePath);
        return;
      }

      // 检查是否是已知的可信域名（fal.ai），跳过验证直接返回
      const trustedDomains = ['fal.media', 'v3.fal.media', 'storage.googleapis.com'];
      const isTrustedDomain = trustedDomains.some(domain => imagePath.includes(domain));

      if (isTrustedDomain) {
        console.log(`📋 跳过可信域名验证: ${imagePath}`);
        resolve(imagePath);
        return;
      }

      // 对于其他域名，尝试进行HEAD请求验证
      wx.request({
        url: imagePath,
        method: 'HEAD',
        success: res => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(imagePath);
          } else {
            console.warn(`⚠️ 图片HEAD请求失败，状态码: ${res.statusCode}，但继续尝试使用`);
            resolve(imagePath); // 即使HEAD失败，也尝试使用该URL
          }
        },
        fail: error => {
          console.warn(`⚠️ 图片URL验证失败: ${error.errMsg}，但继续尝试使用`);
          // 如果是域名配置问题，不要直接拒绝，而是尝试继续使用
          if (error.errMsg && error.errMsg.includes('domain list')) {
            console.log(`📋 域名配置问题，跳过验证继续使用: ${imagePath}`);
            resolve(imagePath);
          } else {
            resolve(imagePath); // 其他错误也尝试继续使用
          }
        },
      });
    });
  },

  // 创建分享画布
  createShareCanvas(imagePath) {
    // 首先获取图片信息以计算宽高比
    wx.getImageInfo({
      src: imagePath,
      success: imageInfo => {
        // 直接使用带小程序二维码的分享画布（不再区分是否有邀请码）
        this.drawShareCanvasWithQRCode(imagePath, imageInfo);
      },
      fail: () => {
        // 如果获取图片信息失败，使用默认尺寸
        const defaultImageInfo = { width: 500, height: 500 };
        this.drawShareCanvasWithQRCode(imagePath, defaultImageInfo);
      },
    });
  },

  // 绘制带小程序二维码的分享画布
  drawShareCanvasWithQRCode(imagePath, imageInfo) {
    const ctx = wx.createCanvasContext('shareCanvas', this);

    // 设置画布尺寸为手机屏幕比例 (9:16，全屏效果)
    const canvasWidth = 750;
    const canvasHeight = 1334; // iPhone 6/7/8比例

    // 创建强烈的渐变背景 - 从深紫到亮紫再到金色
    const gradient = ctx.createLinearGradient(0, 0, canvasWidth, canvasHeight);
    gradient.addColorStop(0, '#4c1d95'); // 深紫色
    gradient.addColorStop(0.3, '#7c3aed'); // 紫色
    gradient.addColorStop(0.6, '#a855f7'); // 亮紫色
    gradient.addColorStop(1, '#f59e0b'); // 金色
    ctx.setFillStyle(gradient);
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // 添加装饰性几何图形增强视觉效果
    ctx.setGlobalAlpha(0.1);
    ctx.setFillStyle('#ffffff');
    // 大圆形装饰
    ctx.beginPath();
    ctx.arc(canvasWidth * 0.8, canvasHeight * 0.2, 200, 0, 2 * Math.PI);
    ctx.fill();
    // 小圆形装饰
    ctx.beginPath();
    ctx.arc(canvasWidth * 0.2, canvasHeight * 0.8, 120, 0, 2 * Math.PI);
    ctx.fill();
    ctx.setGlobalAlpha(1);

    // 顶部标题区域 - 大胆的设计
    ctx.setFillStyle('#ffffff');
    ctx.setFontSize(56);
    ctx.setTextAlign('center');
    ctx.setGlobalAlpha(0.95);
    ctx.fillText('✨ 紫色AI造型师', canvasWidth / 2, 80);

    ctx.setFontSize(32);
    ctx.setGlobalAlpha(0.9);
    ctx.fillText('AI魔法变身 · 完美蜕变', canvasWidth / 2, 130);
    ctx.setGlobalAlpha(1);

    // Before/After 对比图片布局
    const maxImageHeight = 650; // 最大图片高度
    const imageSpacing = 20; // 图片之间的间距
    const maxSingleImageWidth = 320; // 最大单张图片宽度
    const imageY = 220; // 与顶部文字留出更多空白，为标签预留空间

    // 计算等比例缩放后的图片尺寸
    const imageAspectRatio = imageInfo.width / imageInfo.height;
    let singleImageWidth, singleImageHeight;

    if (imageAspectRatio >= 1) {
      // 横图或正方形：以宽度为基准
      singleImageWidth = Math.min(maxSingleImageWidth, maxImageHeight * imageAspectRatio);
      singleImageHeight = singleImageWidth / imageAspectRatio;
    } else {
      // 竖图：以高度为基准
      singleImageHeight = maxImageHeight;
      singleImageWidth = singleImageHeight * imageAspectRatio;

      // 如果宽度超出限制，重新以宽度为基准计算
      if (singleImageWidth > maxSingleImageWidth) {
        singleImageWidth = maxSingleImageWidth;
        singleImageHeight = singleImageWidth / imageAspectRatio;
      }
    }

    // 计算左右图片的位置
    const leftImageX = (canvasWidth - singleImageWidth * 2 - imageSpacing) / 2;
    const rightImageX = leftImageX + singleImageWidth + imageSpacing;

    // 绘制标签文字（在图片上方）
    ctx.setFillStyle('#ffffff');
    ctx.setFontSize(36);
    ctx.setTextAlign('center');
    ctx.setGlobalAlpha(0.95);

    // 变身前标签
    ctx.fillText('变身前', leftImageX + singleImageWidth / 2, imageY - 30);

    // 变身后标签
    ctx.fillText('变身后', rightImageX + singleImageWidth / 2, imageY - 30);

    ctx.setGlobalAlpha(1);

    // 为图片添加发光边框效果
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 25;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    const cornerRadius = 25;
    const padding = 15;

    // 绘制左侧图片背景（变身前）
    ctx.setFillStyle('#ffffff');
    ctx.setGlobalAlpha(0.25);
    this.drawRoundRect(
      ctx,
      leftImageX - padding,
      imageY - padding,
      singleImageWidth + padding * 2,
      singleImageHeight + padding * 2,
      cornerRadius
    );
    ctx.fill();

    // 绘制右侧图片背景（变身后）
    this.drawRoundRect(
      ctx,
      rightImageX - padding,
      imageY - padding,
      singleImageWidth + padding * 2,
      singleImageHeight + padding * 2,
      cornerRadius
    );
    ctx.fill();
    ctx.setGlobalAlpha(1);

    // 绘制变身前图片（原始头像）- 等比例缩放到容器内
    if (this.data.userAvatar) {
      // 获取原始图片信息并等比例缩放
      wx.getImageInfo({
        src: this.data.userAvatar,
        success: originalImageInfo => {
          const originalAspectRatio = originalImageInfo.width / originalImageInfo.height;
          let leftImageWidth, leftImageHeight, leftImageDrawX, leftImageDrawY;

          if (originalAspectRatio > singleImageWidth / singleImageHeight) {
            // 原图较宽，以宽度为基准
            leftImageWidth = singleImageWidth;
            leftImageHeight = singleImageWidth / originalAspectRatio;
            leftImageDrawX = leftImageX;
            leftImageDrawY = imageY + (singleImageHeight - leftImageHeight) / 2;
          } else {
            // 原图较高，以高度为基准
            leftImageHeight = singleImageHeight;
            leftImageWidth = singleImageHeight * originalAspectRatio;
            leftImageDrawX = leftImageX + (singleImageWidth - leftImageWidth) / 2;
            leftImageDrawY = imageY;
          }

          ctx.drawImage(
            this.data.userAvatar,
            leftImageDrawX,
            leftImageDrawY,
            leftImageWidth,
            leftImageHeight
          );

          // 绘制变身后图片（换发型后的结果）- 等比例缩放到容器内
          const resultAspectRatio = imageInfo.width / imageInfo.height;
          let rightImageWidth, rightImageHeight, rightImageDrawX, rightImageDrawY;

          if (resultAspectRatio > singleImageWidth / singleImageHeight) {
            // 结果图较宽，以宽度为基准
            rightImageWidth = singleImageWidth;
            rightImageHeight = singleImageWidth / resultAspectRatio;
            rightImageDrawX = rightImageX;
            rightImageDrawY = imageY + (singleImageHeight - rightImageHeight) / 2;
          } else {
            // 结果图较高，以高度为基准
            rightImageHeight = singleImageHeight;
            rightImageWidth = singleImageHeight * resultAspectRatio;
            rightImageDrawX = rightImageX + (singleImageWidth - rightImageWidth) / 2;
            rightImageDrawY = imageY;
          }

          ctx.drawImage(
            imagePath,
            rightImageDrawX,
            rightImageDrawY,
            rightImageWidth,
            rightImageHeight
          );

          // 继续后续的绘制逻辑...
          this.finishShareCanvasDrawing(ctx, canvasWidth, canvasHeight, imageY, singleImageHeight);
        },
        fail: () => {
          // 如果获取原始图片信息失败，使用默认缩放
          ctx.drawImage(
            this.data.userAvatar,
            leftImageX,
            imageY,
            singleImageWidth,
            singleImageHeight
          );

          // 绘制结果图片
          const resultAspectRatio = imageInfo.width / imageInfo.height;
          let rightImageWidth, rightImageHeight, rightImageDrawX, rightImageDrawY;

          if (resultAspectRatio > singleImageWidth / singleImageHeight) {
            rightImageWidth = singleImageWidth;
            rightImageHeight = singleImageWidth / resultAspectRatio;
            rightImageDrawX = rightImageX;
            rightImageDrawY = imageY + (singleImageHeight - rightImageHeight) / 2;
          } else {
            rightImageHeight = singleImageHeight;
            rightImageWidth = singleImageHeight * resultAspectRatio;
            rightImageDrawX = rightImageX + (singleImageWidth - rightImageWidth) / 2;
            rightImageDrawY = imageY;
          }

          ctx.drawImage(
            imagePath,
            rightImageDrawX,
            rightImageDrawY,
            rightImageWidth,
            rightImageHeight
          );

          // 继续后续的绘制逻辑...
          this.finishShareCanvasDrawing(ctx, canvasWidth, canvasHeight, imageY, singleImageHeight);
        },
      });
    } else {
      // 如果没有原始图片，只绘制结果图片
      const resultAspectRatio = imageInfo.width / imageInfo.height;
      let rightImageWidth, rightImageHeight, rightImageDrawX, rightImageDrawY;

      if (resultAspectRatio > singleImageWidth / singleImageHeight) {
        rightImageWidth = singleImageWidth;
        rightImageHeight = singleImageWidth / resultAspectRatio;
        rightImageDrawX = rightImageX;
        rightImageDrawY = imageY + (singleImageHeight - rightImageHeight) / 2;
      } else {
        rightImageHeight = singleImageHeight;
        rightImageWidth = singleImageHeight * resultAspectRatio;
        rightImageDrawX = rightImageX + (singleImageWidth - rightImageWidth) / 2;
        rightImageDrawY = imageY;
      }

      ctx.drawImage(imagePath, rightImageDrawX, rightImageDrawY, rightImageWidth, rightImageHeight);

      // 继续后续的绘制逻辑...
      this.finishShareCanvasDrawing(ctx, canvasWidth, canvasHeight, imageY, singleImageHeight);
    }

    // 重置阴影
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
  },

  // 完成分享画布的绘制（底部文字、二维码等）
  finishShareCanvasDrawing(ctx, canvasWidth, canvasHeight, imageY, singleImageHeight) {
    // 底部装饰文字（减少图片与文字间距）
    const bottomTextY = imageY + singleImageHeight + 60; // 减少图片与文字间距
    ctx.setFillStyle('#ffffff');
    ctx.setFontSize(40); // 增大字体，更醒目
    ctx.setTextAlign('center');
    ctx.setGlobalAlpha(0.95);
    ctx.fillText('🎭 你也想要同款造型吗？', canvasWidth / 2, bottomTextY);
    ctx.setFontSize(32); // 增大字体
    ctx.setGlobalAlpha(0.9);
    ctx.fillText('扫码立即体验AI魔法变身', canvasWidth / 2, bottomTextY + 50); // 减少行间距
    ctx.setGlobalAlpha(1);

    // 绘制小程序二维码在底部中间
    const qrSize = 160; // 增大二维码尺寸
    const qrX = (canvasWidth - qrSize) / 2; // 水平居中
    const qrY = bottomTextY + 100; // 在文字下方，减少间距

    // 二维码背景圆角矩形
    ctx.setFillStyle('rgba(255, 255, 255, 0.95)');
    this.drawRoundRect(ctx, qrX - 15, qrY - 15, qrSize + 30, qrSize + 30, 20);
    ctx.fill();

    // 绘制小程序二维码
    ctx.drawImage('/images/applet_qrcode_12cm.jpg', qrX, qrY, qrSize, qrSize);

    // 二维码说明文字
    ctx.setFillStyle('#000000');
    ctx.setFontSize(24); // 增大说明文字
    ctx.setTextAlign('center');
    ctx.fillText('扫码体验', qrX + qrSize / 2, qrY + qrSize + 35);

    ctx.draw(false, () => {
      setTimeout(() => {
        wx.canvasToTempFilePath(
          {
            canvasId: 'shareCanvas',
            success: res => {
              wx.hideLoading();
              wx.previewImage({
                urls: [res.tempFilePath],
                current: res.tempFilePath,
              });
              wx.showToast({
                title: '长按图片保存分享',
                icon: 'none',
                duration: 3000,
              });
            },
            fail: () => {
              wx.hideLoading();
              wx.showToast({
                title: '生成分享图片失败',
                icon: 'none',
              });
            },
          },
          this
        );
      }, 1500); // 增加等待时间确保绘制完成
    });
  },

  // 绘制圆角矩形的辅助方法
  drawRoundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  },

  // 分享给朋友
  onShareAppMessage() {
    // 检查是否是邀请分享
    if (this.data.isInviteSharing) {
      return {
        title: `🎭 超神奇的AI造型师！邀请码：${this.data.userInviteCode}，快来体验AI魔法变身吧！`,
        path: `/pages/index/index?inviteCode=${this.data.userInviteCode}`,
        imageUrl: '/images/applet_qrcode_12cm.jpg',
      };
    }

    // 默认分享结果
    return {
      title: `🎭 超神奇的AI造型师！邀请码：${this.data.userInviteCode}，快来体验AI魔法变身吧！`,
      path: `/pages/index/index?inviteCode=${this.data.userInviteCode}`,
      imageUrl: '/images/applet_qrcode_12cm.jpg',
    };
  },

  // 分享到朋友圈
  onShareTimeline() {
    // 检查是否是邀请分享
    if (this.data.isInviteSharing) {
      return {
        title: `🎭 超神奇的AI造型师！邀请码：${this.data.userInviteCode}，快来体验AI魔法变身吧！`,
        imageUrl: '/images/applet_qrcode_12cm.jpg',
      };
    }

    // 默认分享结果
    return {
      title: `🎭 超神奇的AI造型师！邀请码：${this.data.userInviteCode}，快来体验AI魔法变身吧！`,
      imageUrl: '/images/applet_qrcode_12cm.jpg',
    };
  },

  // 预览结果大图
  previewResult() {
    if (!this.data.resultImage) {
      wx.showToast({
        title: '没有可预览的图片',
        icon: 'none',
      });
      return;
    }

    wx.previewImage({
      urls: [this.data.resultImage],
      current: this.data.resultImage,
    });
  },

  // 启动自动滑动演示
  startAutoSlideDemo() {
    if (this.data.userInteracted) return;

    let direction = 1; // 1为向右(变身后)，-1为向左(变身前)
    let currentPosition = this.data.sliderPosition;

    this.data.autoSlideTimer = setInterval(() => {
      if (this.data.userInteracted) {
        clearInterval(this.data.autoSlideTimer);
        return;
      }

      currentPosition += direction * 3; // 每次移动3%，更快的速度

      // 到达边界时改变方向，并在边界停留一会
      if (currentPosition >= 100) {
        direction = -1;
        currentPosition = 100;
        // 在变身后图片停留更短时间
        setTimeout(() => {}, 600);
      } else if (currentPosition <= 0) {
        direction = 1;
        currentPosition = 0;
        // 在变身前图片停留更短时间
        setTimeout(() => {}, 400);
      }

      // 更新滑块位置和图片
      this.updateSliderPosition(currentPosition);
    }, 60); // 每60ms更新一次，更快的动画效果
  },

  // 更新滑块位置和对应的图片
  updateSliderPosition(position) {
    // 限制范围
    position = Math.max(0, Math.min(100, position));

    // 根据位置决定显示哪张图片（50%为分界点）
    let imageData = {};
    if (position < 50) {
      imageData = {
        currentDemoImage: '/images/before.jpg',
        currentImageType: 'before',
        currentImageLabel: '变身前',
      };
    } else {
      imageData = {
        currentDemoImage: '/images/after.jpg',
        currentImageType: 'after',
        currentImageLabel: '变身后',
      };
    }

    this.setData({
      sliderPosition: position,
      ...imageData,
    });
  },

  // 停止自动滑动
  stopAutoSlideDemo() {
    if (this.data.autoSlideTimer) {
      clearInterval(this.data.autoSlideTimer);
      this.setData({
        autoSlideTimer: null,
        userInteracted: true,
      });
    }
  },

  // 滑块触摸开始
  onSliderTouchStart(e) {
    this.stopAutoSlideDemo();

    // 记录触摸开始的位置
    this.touchStartX = e.touches[0].clientX;
    this.containerWidth = 0;

    // 获取滑动条宽度
    wx.createSelectorQuery()
      .in(this)
      .select('.slider-track')
      .boundingClientRect(rect => {
        if (rect) {
          this.containerWidth = rect.width;
        }
      })
      .exec();

    // 提供触觉反馈
    wx.vibrateShort();
  },

  // 滑块触摸移动
  onSliderTouchMove(e) {
    if (!this.containerWidth || this.containerWidth === 0) return;

    const currentX = e.touches[0].clientX;
    const deltaX = currentX - this.touchStartX;
    const deltaPercent = (deltaX / this.containerWidth) * 100;

    let newPosition = this.data.sliderPosition + deltaPercent;

    // 更新位置和图片
    this.updateSliderPosition(newPosition);

    // 更新触摸起始点，实现连续滑动
    this.touchStartX = currentX;
  },

  // 滑块触摸结束
  onSliderTouchEnd(e) {
    // 可以在这里添加一些结束时的逻辑
    // 比如自动吸附到0%或100%位置

    const currentPosition = this.data.sliderPosition;

    // 如果接近边界，自动吸附
    if (currentPosition < 20) {
      this.updateSliderPosition(0);
    } else if (currentPosition > 80) {
      this.updateSliderPosition(100);
    }
  },

  // 切换模式（自由探索/自动）
  toggleMode() {
    this.setData({
      isAutoMode: !this.data.isAutoMode,
      aiAnalysisStep: 0,
      formattedAnalysisContent: '',
      showDetailedAnalysis: false,
      recommendedStyles: [],
      currentStyleIndex: 0,
      aiRecommendation: null,
    });
  },

  // 开始AI分析造型
  startAIAnalysis() {
    // 实现AI分析逻辑
  },

  // 切换推荐造型
  switchStyleRecommendation(e) {
    const index = parseInt(e.currentTarget.dataset.index)
    if (index !== this.data.currentStyleIndex) {
      this.setData({
        currentStyleIndex: index
      })
      wx.vibrateShort()
    }
  },

  // 使用选中的推荐造型生成发型
  generateWithSelectedStyle() {
    if (this.data.isProcessing) {
      wx.showToast({
        title: '正在处理中，请稍候',
        icon: 'none'
      })
      return
    }

    // 检查用户是否登录以及积分是否足够（需要10积分）
    if (!this.data.userInfo) {
      // 用户未登录，提示登录获取免费积分
      wx.showModal({
        title: '需要登录体验',
        content: '🎁 登录即可获得免费积分！\n\n• 登录获得50免费积分\n• 生成AI推荐造型需消耗10积分\n• 每次生成都是独特的AI魔法✨',
        confirmText: '立即登录',
        cancelText: '稍后再说',
        success: (res) => {
          if (res.confirm) {
            this.handleLogin()
          }
        }
      })
      return
    }

    if (this.data.points < 10) {
      // 用户已登录但积分不足
      wx.showModal({
        title: '积分不足',
        content: '🎭 生成AI推荐造型需要10积分\n\n当前积分：' + this.data.points + '\n需要积分：10\n\n💡 你可以通过以下方式获得积分：\n• 邀请好友注册\n• 分享作品到朋友圈',
        confirmText: '知道了',
        showCancel: false
      })
      return
    }

    const selectedStyle = this.data.recommendedStyles[this.data.currentStyleIndex]
    if (!selectedStyle || !selectedStyle.fluxPrompt) {
      wx.showToast({
        title: '选中的造型数据异常',
        icon: 'none'
      })
      return
    }

    // 更新最终提示词为选中的造型
    API_CONFIG.debugLog('=== 生成选中的推荐造型 ===')
    API_CONFIG.debugLog('选中造型:', selectedStyle.name)
    API_CONFIG.debugLog('完整FLUX指令:', selectedStyle.fluxPrompt)
    
    this.setData({
      currentStyleIndex: index,
    });
  },

  // 详细分析展开/收起
  toggleDetailedAnalysis() {
    this.setData({
      showDetailedAnalysis: !this.data.showDetailedAnalysis,
    });
  },

  // 开始生成
  startGeneration() {
    // 实现生成逻辑
  },

  // 重新选择
  reSelect() {
    this.setData({
      step: 1,
    });
  },

  // 使用AI分析结果生成发型
  generateWithAIResult() {
    API_CONFIG.debugLog('=== 开始AI发型生成 ===');
    API_CONFIG.debugLog('finalFluxPrompt:', this.data.finalFluxPrompt);
    API_CONFIG.debugLog('isProcessing:', this.data.isProcessing);
    API_CONFIG.debugLog('aiAnalysisStep:', this.data.aiAnalysisStep);

    if (!this.data.finalFluxPrompt) {
      wx.showToast({
        title: '没有可用的AI分析结果',
        icon: 'none',
      });
      return;
    }

    if (this.data.isProcessing) {
      wx.showToast({
        title: '正在处理中，请稍候',
        icon: 'none',
      });
      return;
    }

    // 检查用户是否登录以及积分是否足够（需要10积分）
    if (!this.data.userInfo) {
      // 用户未登录，提示登录获取免费积分
      wx.showModal({
        title: '需要登录体验',
        content: '🎁 登录即可获得免费积分！\n\n• 登录获得50免费积分\n• 生成AI分析造型需消耗10积分\n• 每次生成都是独特的AI魔法✨',
        confirmText: '立即登录',
        cancelText: '稍后再说',
        success: (res) => {
          if (res.confirm) {
            this.handleLogin()
          }
        }
      })
      return
    }

    if (this.data.points < 10) {
        this.showInviteModal();
        return;
      // 用户已登录但积分不足
      // wx.showModal({
      //   title: '积分不足',
      //   content: '🎭 生成AI分析造型需要10积分\n\n当前积分：' + this.data.points + '\n需要积分：10\n\n💡 你可以通过以下方式获得积分：\n• 邀请好友注册\n• 分享作品到朋友圈',
      //   confirmText: '知道了',
      //   showCancel: false
      // })
      // return
    }

    // 设置处理状态
    this.setData({
      step: 1.5, // 进入变化动画阶段
      isProcessing: true,
      progressWidth: 0,
      progressText: '正在使用AI分析结果生成发型...',
      // 重置之前的结果
      resultImage: '',
      aiCompleted: false,
      aiProcessing: false,
      transformStartTime: null,
    });

    wx.vibrateShort();
    wx.showToast({
      title: '开始生成新发型',
      icon: 'success',
      duration: 1500,
    });

    API_CONFIG.debugLog('状态设置完成，开始变化动画');

    // 开始变化动画
    this.startTransformationAnimation();
  },

  // 重新进行AI分析
  retryAIAnalysis() {
    this.setData({
      aiAnalysisStep: 0,
      aiAnalysisContent: '',
      finalFluxPrompt: '',
      isProcessing: false,
      // 重置推荐造型数据
      recommendedStyles: [],
      currentStyleIndex: 0,
      specialRecommendationIndex: 0,
      aiRecommendation: null,
      showDetailedAnalysis: false,
      formattedAnalysisContent: '',
      scrollTop: 0, // 重置滚动位置
      llmOutputStarted: false, // 重置LLM输出标记
    });

    // 稍微延迟后重新开始分析
    setTimeout(() => {
      this.startAIAnalysis();
    }, 500);
  },

  // 处理邀请逻辑
  handleInvitation: function () {
    if (this.data.inviterCode) {
      // 这里可以添加奖励逻辑
      console.log('通过邀请码进入：', this.data.inviterCode);
      // 可以调用服务器API记录邀请关系
    }
  },

  // 生成并显示邀请二维码
  generateQrCode: function () {
    getInviteQrCode()
      .then(qrCodeData => {
        // 处理二维码数据，可以展示或保存
        console.log('生成邀请二维码成功');
      })
      .catch(error => {
        console.error('生成邀请二维码失败：', error);
      });
  },

  // 生成分享二维码
  generateShareQrCode() {
    const app = getApp();
    if (!app.globalData.userInviteCode) {
      wx.showToast({
        title: '邀请码获取失败',
        icon: 'none',
      });
      return;
    }

    getInviteQrCode()
      .then(qrCodeData => {
        // 处理二维码数据
        console.log('生成邀请二维码成功');
        // 这里可以显示或保存二维码
      })
      .catch(error => {
        console.error('生成邀请二维码失败：', error);
        wx.showToast({
          title: '生成二维码失败',
          icon: 'none'
        })
      })
  },

  // 处理用户点击登录
  handleLogin() {
    // 如果正在登录中，防止重复点击
    if (this.data.isLoggingIn) {
      return
    }

    this.setData({
      isLoggingIn: true
    })

    // 显示登录Loading
    wx.showLoading({
      title: '登录中...',
      mask: true
    })

    const app = getApp()
    app.login()
      .then(() => {
        wx.hideLoading()

        // 更新页面显示
        this.setData({
          userInfo: app.globalData.userInfo,
          points: app.globalData.points,
          generateCount: app.globalData.generateCount,
          isLoggingIn: false
        })

        // 登录成功提示
        wx.showToast({
          title: '🎉 登录成功！获得50积分',
          icon: 'success',
          duration: 2000
        })

        // 登录成功后，检查是否可以开始生成
        setTimeout(() => {
          if (app.globalData.points >= 10) {
            wx.showModal({
              title: '登录成功',
              content: '🎁 恭喜获得50免费积分！\n\n现在可以开始生成专属人物造型了，每次生成消耗10积分。',
              confirmText: '开始造型',
              cancelText: '稍后生成',
              success: (modalRes) => {
                if (modalRes.confirm) {
                  // 如果已经有头像，可以直接开始生成
                  if (this.data.userAvatar && this.data.selectedGender) {
                    this.startGeneration()
                  } else {
                    // 否则提示用户上传头像或选择造型
                    wx.showToast({
                      title: '请先上传照片并选择造型类型',
                      icon: 'none',
                      duration: 2000
                    })
                  }
                }
              }
            })
          }
        }, 1000)
      })
      .catch(err => {
        wx.hideLoading()
        console.error('登录失败：', err)
        this.setData({
          isLoggingIn: false
        })

        // 如果是用户取消授权，不显示错误提示
        if (err.errMsg && err.errMsg.includes('cancel')) {
          wx.showToast({
            title: '您取消了授权',
            icon: 'none',
            duration: 1500
          })
        } else {
          wx.showToast({
            title: '登录失败，请重试',
            icon: 'none',
            duration: 2000
          })
        }
      })
  },



  // 手动刷新用户信息
  refreshUserInfo() {
    if (app.globalData.openId) {
      app
        .getUserInfo()
        .then(data => {
          this.setData({
            userInfo: app.globalData.userInfo,
            points: app.globalData.points,
            generateCount: app.globalData.generateCount,
            userInviteCode: app.globalData.userInviteCode,
            inviteQRCodeUrl: app.globalData.inviteQRCodeUrl,
          });
          wx.showToast({
            title: '用户信息已更新',
            icon: 'success',
            duration: 1500,
          });
        })
        .catch(err => {
          console.error('刷新用户信息失败：', err);
          wx.showToast({
            title: '刷新失败，请重试',
            icon: 'none',
            duration: 2000,
          });
        });
    } else {
      wx.showToast({
        title: '请先登录',
        icon: 'none',
        duration: 2000,
      });
    }
  },

  // 显示邀请分享弹窗
  showInviteModal() {
    wx.showModal({
      title: '积分不足',
      content: `您的积分不足10分，无法生成发型。邀请好友可获得积分奖励！\n\n当前积分：${this.data.points}分\n需要积分：10分`,
      confirmText: '邀请好友',
      cancelText: '取消',
      success: res => {
        if (res.confirm) {
          // 设置邀请分享状态
          this.setInviteSharing(true);

          // 直接触发微信自带的分享弹窗
          wx.showShareMenu({
            withShareTicket: true,
            menus: ['shareAppMessage', 'shareTimeline'],
          });

          // 给用户一个视觉提示
          wx.showToast({
            title: '请点击右上角【···】分享',
            icon: 'none',
            duration: 3000,
          });
        }
      },
    });
  },

  // 显示邀请分享详细界面
  showInviteShareModal() {
    // 确保有邀请码
    if (!this.data.userInviteCode) {
      wx.showToast({
        title: '邀请码生成中，请稍候',
        icon: 'none',
        duration: 2000,
      });
      return;
    }

    // 显示邀请分享的详细信息
    wx.showModal({
      title: '邀请好友获得积分',
      content: `邀请1位好友注册可获得20积分奖励！\n\n您的邀请码：${this.data.userInviteCode}\n\n分享给好友，让他们使用您的邀请码注册即可获得积分。`,
      confirmText: '分享给好友',
      cancelText: '取消',
      success: res => {
        if (res.confirm) {
          // 设置邀请分享状态
          this.setInviteSharing(true);

          // 直接触发微信自带的分享弹窗
          wx.showShareMenu({
            withShareTicket: true,
            menus: ['shareAppMessage', 'shareTimeline'],
          });

          // 给用户一个视觉提示
          wx.showToast({
            title: '请点击右上角【···】分享',
            icon: 'none',
            duration: 3000,
          });
        }
      },
    });
  },

  // 触发分享功能
  triggerShare() {
    // 显示分享操作菜单
    wx.showActionSheet({
      itemList: ['分享给微信好友', '生成分享图片'],
      success: res => {
        if (res.tapIndex === 0) {
          // 分享给微信好友
          this.shareInviteToFriend();
        } else if (res.tapIndex === 1) {
          // 生成分享图片
          this.generateInviteShareImage();
        }
      },
      fail: () => {
        // 用户取消了操作
      },
    });
  },

  // 分享邀请给微信好友
  shareInviteToFriend() {
    // 设置邀请分享状态
    this.setInviteSharing(true);

    wx.showModal({
      title: '分享邀请码',
      content: `点击右上角的【···】按钮，选择【发送给朋友】即可分享您的邀请码给好友！\n\n您的邀请码：${this.data.userInviteCode}`,
      showCancel: true,
      cancelText: '取消',
      confirmText: '知道了',
      success: res => {
        if (res.confirm) {
          // 确保分享菜单开启，并设置分享内容
          wx.showShareMenu({
            withShareTicket: true,
            menus: ['shareAppMessage', 'shareTimeline'],
          });

          // 给用户一个视觉提示，指向右上角
          wx.showToast({
            title: '请点击右上角【···】分享',
            icon: 'none',
            duration: 3000,
          });
        } else {
          // 用户取消时重置分享状态
          this.setInviteSharing(false);
        }
      },
      fail: () => {
        // 失败时重置分享状态
        this.setInviteSharing(false);
      },
    });
  },

  // 生成邀请分享图片
  generateInviteShareImage() {
    if (!this.data.inviteQRCodeUrl) {
      wx.showToast({
        title: '邀请码图片生成中，请稍候',
        icon: 'none',
        duration: 2000,
      });
      return;
    }

    wx.showLoading({
      title: '正在生成分享图...',
      mask: true,
    });

    // 下载邀请码图片
    wx.downloadFile({
      url: this.data.inviteQRCodeUrl,
      success: res => {
        if (res.statusCode === 200) {
          // 创建邀请分享画布
          this.createInviteShareCanvas(res.tempFilePath);
        } else {
          wx.hideLoading();
          wx.showToast({
            title: '下载邀请码图片失败',
            icon: 'none',
          });
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({
          title: '下载邀请码图片失败',
          icon: 'none',
        });
      },
    });
  },

  // 创建邀请分享画布
  createInviteShareCanvas(qrCodePath) {
    const ctx = wx.createCanvasContext('shareCanvas');
    const canvasWidth = 750;
    const canvasHeight = 1334;

    // 设置背景
    ctx.setFillStyle('#ffffff');
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // 绘制渐变背景
    const gradient = ctx.createLinearGradient(0, 0, 0, canvasHeight);
    gradient.addColorStop(0, '#667eea');
    gradient.addColorStop(1, '#764ba2');
    ctx.setFillStyle(gradient);
    ctx.fillRect(0, 0, canvasWidth, 400);

    // 绘制标题
    ctx.setFillStyle('#ffffff');
    ctx.setFontSize(48);
    ctx.setTextAlign('center');
    ctx.fillText('紫色AI造型师', canvasWidth / 2, 120);

    ctx.setFontSize(32);
    ctx.fillText('邀请好友获得积分', canvasWidth / 2, 180);

    // 绘制邀请码区域
    ctx.setFillStyle('#ffffff');
    ctx.fillRect(50, 250, canvasWidth - 100, 200);

    ctx.setFillStyle('#333333');
    ctx.setFontSize(36);
    ctx.setTextAlign('center');
    ctx.fillText('您的邀请码', canvasWidth / 2, 320);

    ctx.setFillStyle('#667eea');
    ctx.setFontSize(48);
    ctx.setFontWeight('bold');
    ctx.fillText(this.data.userInviteCode, canvasWidth / 2, 380);

    // 绘制二维码
    const qrSize = 300;
    const qrX = (canvasWidth - qrSize) / 2;
    const qrY = 500;

    // 绘制二维码背景
    ctx.setFillStyle('#f8f9fa');
    ctx.fillRect(qrX - 20, qrY - 20, qrSize + 40, qrSize + 40);

    // 绘制二维码图片
    ctx.drawImage(qrCodePath, qrX, qrY, qrSize, qrSize);

    // 绘制说明文字
    ctx.setFillStyle('#666666');
    ctx.setFontSize(28);
    ctx.setTextAlign('center');
    ctx.fillText('扫描二维码或使用邀请码注册', canvasWidth / 2, qrY + qrSize + 60);

    ctx.setFontSize(24);
    ctx.fillText('邀请1位好友可获得5积分奖励', canvasWidth / 2, qrY + qrSize + 100);

    // 绘制底部装饰
    ctx.setFillStyle('#e8eaf6');
    ctx.fillRect(0, canvasHeight - 100, canvasWidth, 100);

    ctx.setFillStyle('#999999');
    ctx.setFontSize(20);
    ctx.fillText('紫色AI造型师 - 让AI帮你找到最适合的发型', canvasWidth / 2, canvasHeight - 50);

    // 绘制画布
    ctx.draw(false, () => {
      wx.hideLoading();

      // 保存图片到相册
      wx.canvasToTempFilePath({
        canvasId: 'shareCanvas',
        success: res => {
          this.saveInviteImageToAlbum(res.tempFilePath);
        },
        fail: err => {
          console.error('生成邀请分享图片失败：', err);
          wx.showToast({
            title: '生成分享图片失败',
            icon: 'none',
          });
        },
      });
    });
  },

  // 保存邀请图片到相册
  saveInviteImageToAlbum(filePath) {
    wx.saveImageToPhotosAlbum({
      filePath: filePath,
      success: () => {
        wx.showModal({
          title: '保存成功',
          content: '邀请分享图片已保存到相册，您可以分享给好友了！',
          showCancel: false,
          confirmText: '知道了',
        });
      },
      fail: err => {
        console.error('保存邀请图片失败：', err);
        if (err.errMsg.includes('auth deny')) {
          wx.showModal({
            title: '保存失败',
            content: '需要您授权保存图片到相册，请在设置中开启相册权限。',
            showCancel: false,
            confirmText: '知道了',
          });
        } else {
          wx.showToast({
            title: '保存失败，请重试',
            icon: 'none',
          });
        }
      },
    });
  },

  // 设置邀请分享状态
  setInviteSharing(isInviteSharing) {
    this.setData({
      isInviteSharing: isInviteSharing,
    });

    // 如果是邀请分享，设置定时器在30秒后自动重置状态
    if (isInviteSharing) {
      if (this.inviteSharingTimer) {
        clearTimeout(this.inviteSharingTimer);
      }
      this.inviteSharingTimer = setTimeout(() => {
        this.setData({
          isInviteSharing: false,
        });
      }, 30000); // 30秒后自动重置
    } else {
      // 如果取消邀请分享，清除定时器
      if (this.inviteSharingTimer) {
        clearTimeout(this.inviteSharingTimer);
        this.inviteSharingTimer = null;
      }
    }
  },
});
