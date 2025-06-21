# ✨ AI 魔法造型师

一个集成了 **fal.ai Flux Kontext API** 的微信小程序，实现真正的AI发型更换功能。通过先进的AI技术，用户可以轻松预览不同发型效果。

## 🎯 主要功能

- **📸 头像上传**: 支持拍照或从相册选择照片
- **🤖 AI发型更换**: 集成 fal.ai Flux Kontext API，实现真实的AI发型变换
- **💇‍♀️ 多种发型**: 提供12种男性发型和10种女性发型选择，每种都有专业的AI提示词
- **🎨 发型颜色**: 支持15种不同颜色选择，包括渐变色效果
- **✨ 实时预览**: AI合成新发型效果，支持本地预览模式fallback
- **💾 保存分享**: 保存到相册或分享给朋友

## 🚀 技术特色

- **真实AI集成**: 使用 [fal.ai Flux Kontext](https://fal.ai/models/fal-ai/flux-pro/kontext) 进行专业发型更换
- **智能降级**: API不可用时自动切换到本地预览模式
- **专业提示词**: 为每种发型配置了优化的AI提示词
- **现代化设计**: 渐变背景、卡片布局、流畅动画
- **健壮错误处理**: 完善的异常处理和用户反馈
- **云存储集成**: 使用微信云开发存储图片资源

## 📋 配置要求

### 1. fal.ai API 配置

1. 访问 [fal.ai](https://fal.ai/) 注册账号
2. 获取 API Key
3. 在 `config/api.js` 中配置：

```javascript
const API_CONFIG = {
  FAL_AI: {
    API_KEY: 'YOUR_FAL_API_KEY_HERE', // 替换为您的API Key
    // ... 其他配置
  }
}
```

### 2. 微信小程序配置

在小程序管理后台添加 request 合法域名：
- `https://fal.run`

### 3. 云开发配置

1. 开通微信云开发
2. 创建云存储空间
3. 上传发型图片到云存储
4. 确保图片路径与 `config/api.js` 中的配置一致

## 🛠️ 安装和使用

1. **克隆项目**
   ```bash
   git clone <your-repo-url>
   cd purple
   ```

2. **配置API密钥**
   - 编辑 `config/api.js`
   - 填入您的 fal.ai API Key

3. **配置云开发**
   - 开通云开发
   - 创建云存储空间
   - 上传图片资源

4. **微信开发者工具**
   - 打开微信开发者工具
   - 导入项目
   - 配置合法域名
   - 编译运行

## 📁 项目结构

```
purple/
├── config/
│   └── api.js              # API配置文件
├── pages/
│   └── index/
│       ├── index.js        # 主页逻辑（集成AI API）
│       ├── index.json      # 页面配置
│       ├── index.wxml      # 页面结构
│       └── index.wxss      # 页面样式
├── app.js                 # 应用入口
├── app.json               # 全局配置
├── app.wxss               # 全局样式
├── project.config.json    # 项目配置
└── README.md              # 项目说明
```

## 🔧 API 配置详解

### fal.ai Flux Kontext 参数说明

```javascript
DEFAULT_PARAMS: {
  sync_mode: false,              // 异步模式，避免超时
  num_inference_steps: 28,       // 推理步数，影响质量
  guidance_scale: 3.5,           // 指导强度
  strength: 0.85,                // 变换强度
  enable_safety_checker: true,   // 启用安全检查
  output_format: 'jpeg',         // 输出格式
  output_quality: 95             // 输出质量
}
```

### 发型样式配置

项目支持以下发型样式：

**男性发型 (12种)**:
- 平头发型 (Crew Cut)
- 飞机头发型 (Quiff)
- 渐变寸头 (Buzz Cut Fade)
- 寸头发型 (Buzz Cut)
- 卷发渐变 (Curly Hair Fade)
- 偏分发型 (Comb Over)
- 莫霍克发型 (Mohawk)
- 蓬巴杜发型 (Pompadour)
- 法式短发 (French Crop)
- 锯齿分发 (Zig Zag Part)
- 脏辫发型 (Dreadlocks)
- 背头发型 (Slicked Back)

**女性发型 (10种)**:
- 波波头 (Bob Cut)
- 瀑布编发 (Waterfall Braid)
- 挑染红发 (Balayage Red)
- 马卡龙色 (Pastel Colors)
- 中长发波浪 (Shoulder Length Waves)
- 精灵短发 (Pixie Cut)
- 玉米辫 (Cornrows)
- 脏辫发型 (Dreadlocks)
- 双马尾 (Pigtails)
- 马尾辫 (Ponytail)

### 发型颜色选项

支持15种颜色选择：
- 灰色 (Grey)
- 黑色 (Black)
- 棕色 (Brown)
- 金色 (Blonde)
- 红色 (Red)
- 蓝色 (Blue)
- 白色 (White)
- 银色 (Silver)
- 紫色 (Purple)
- 绿色 (Green)
- 粉色 (Pink)
- 橙色 (Orange)
- 栗色 (Chestnut)
- 酒红色 (Burgundy)
- 渐变色 (Rainbow Gradient)

## 🎨 界面设计

- **主色调**: 紫色渐变 (#667eea 到 #764ba2)
- **设计语言**: 现代化卡片式布局
- **动效**: CSS3动画 + 微信原生过渡
- **交互**: 触觉反馈 + 状态提示

## 🔄 工作流程

1. **性别选择**: 用户选择男性或女性发型
2. **头像上传**: 用户选择照片，转换为base64格式
3. **发型选择**: 用户选择心仪的发型样式
4. **颜色选择**: 用户选择喜欢的发色
5. **AI处理**: 调用 fal.ai API 进行发型更换
6. **结果展示**: 对比展示原图和AI生成的新造型
7. **保存分享**: 支持保存到相册或分享给朋友

## 🚨 错误处理

- **API未配置**: 自动切换到本地预览模式
- **网络异常**: 显示友好提示，使用fallback
- **API限额**: 提供清晰的错误信息
- **图片处理失败**: 多重备选方案

## 📱 兼容性

- **微信版本**: ≥ 7.0.0
- **基础库版本**: ≥ 2.19.4
- **平台支持**: iOS + Android
- **API服务**: fal.ai Flux Kontext
- **云开发**: 微信云开发

## 💡 开发建议

1. **测试环境**: 先在开发环境测试API调用
2. **成本控制**: 监控API使用量，设置合理限制
3. **用户体验**: 保持fallback模式的可用性
4. **图片优化**: 上传前压缩图片以节约带宽
5. **云存储**: 合理使用云存储空间，注意成本控制

## 🔗 相关链接

- [fal.ai 官网](https://fal.ai/)
- [Flux Kontext API 文档](https://fal.ai/models/fal-ai/flux-pro/kontext/api)
- [微信小程序开发文档](https://developers.weixin.qq.com/miniprogram/dev/)
- [微信云开发文档](https://developers.weixin.qq.com/miniprogram/dev/wxcloud/basis/getting-started.html)

---

**⚠️ 重要提醒**: 请确保妥善保管您的 API Key，不要将其提交到公共代码仓库中。建议使用环境变量或私有配置文件管理敏感信息。 