# ✨ AI 魔法造型师

一个集成了 **fal.ai Flux Kontext API** 的微信小程序，实现真正的AI发型更换功能。通过先进的AI技术，用户可以轻松预览不同发型效果。

> ⚠️ **重要说明**：本项目仅供技术学习和交流使用。项目不包含 API Keys，使用者需自行注册并承担相关费用。

## 📱 体验小程序 & 联系方式

<div align="center">
  <table>
    <tr>
      <td align="center">
        <img src="images/applet.jpg" width="200" alt="小程序二维码" />
        <br />
        <b>扫码体验小程序</b>
        <br />
        <sub>微信扫一扫</sub>
      </td>
      <td align="center">
        <img src="images/wechat_contact.jpg" width="200" alt="个人微信二维码" />
        <br />
        <b>添加作者微信</b>
        <br />
        <sub>交流合作</sub>
      </td>
    </tr>
  </table>
</div>

---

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

## 📖 开发文档

- **🚀 [快速开始指南](QUICK_START.md)** - 5分钟快速上手
- **📝 [开发贡献指南](CONTRIBUTING.md)** - 完整的开发流程和规范
- **🔧 [Git 命令速查表](git-commands.txt)** - 常用命令参考

---

## 🚀 快速开始

### 1. 克隆项目

```bash
# 从工蜂克隆（国内推荐）
git clone https://git.code.tencent.com/your-username/purple.git

# 或从 GitHub 克隆
git clone https://github.com/habout632/purple.git

cd purple

# 切换到主分支
git checkout release/v1.0.3
```

### 2. 配置 API Keys

本项目需要以下 API 服务（需自行注册）：

#### 📦 复制配置文件

```bash
# Windows PowerShell
Copy-Item config\env.example.js config\env.js

# macOS/Linux
cp config/env.example.js config/env.js
```

#### 🔑 获取 fal.ai API Key

1. 访问 [fal.ai](https://fal.ai) 注册账号
2. 登录后进入 **Dashboard** → **API Keys**
3. 点击 **Create New Key** 创建 API Key
4. 复制生成的 Key（格式：`xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx:xxxxxxxx...`）

**费用说明：**
- 按调用次数计费
- 新用户有免费额度
- 详细定价：https://fal.ai/pricing
- **用途**：图像生成、发型变换、宠物造型、视频生成

#### 🤖 获取 aihubmix API Key

1. 访问 [aihubmix.com](https://aihubmix.com) 注册账号
2. 登录后在账户设置中获取 API Key
3. 复制 Key（格式：`sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx...`）

**费用说明：**
- 按 token 使用量计费
- 查看官网了解详细定价
- **用途**：AI 发型分析和智能推荐

#### ✏️ 编辑配置文件

打开 `config/env.js`，填入你的 API Keys：

```javascript
const ENV_CONFIG = {
  // fal.ai API Key
  FAL_AI_API_KEY: '你的_fal_ai_api_key',
  
  // aihubmix API Key
  AIHUBMIX_API_KEY: '你的_aihubmix_api_key',
  
  // 调试模式（开发时设为 true）
  DEBUG_MODE: true
}

module.exports = ENV_CONFIG
```

### 3. 微信小程序配置

在小程序管理后台添加 request 合法域名：
- `https://fal.run`
- `https://aihubmix.com`

### 4. 云开发配置（可选）

1. 开通微信云开发
2. 创建云存储空间
3. 上传发型图片到云存储
4. 确保图片路径与配置一致

## 🛠️ 运行项目

### 使用微信开发者工具

1. 打开微信开发者工具
2. 选择「导入项目」
3. 选择项目目录
4. 确保 `config/env.js` 已配置
5. 点击「编译」运行

### 📤 发布到微信服务器

**重要说明：**

```
📁 本地开发目录
├── config/env.js        ✅ 包含你的 API Keys（本地）
└── ...其他文件

     ↓ git push（env.js 被 .gitignore 忽略）

📦 GitHub 仓库
├── config/env.example.js  ✅ 仅包含模板
└── ...其他文件（无敏感信息）

     ↓ 微信开发者工具上传

☁️ 微信服务器
├── config/env.js         ✅ 从本地上传（包含）
└── ...完整代码
```

**关键点：**
- ✅ Git 仓库：不包含 `env.js`（被 `.gitignore` 忽略）
- ✅ 微信发布：从本地上传，**会包含** `env.js`
- ✅ 生产环境：小程序可以正常运行

**发布步骤：**

1. 确保本地 `config/env.js` 存在且配置正确
2. 使用微信开发者工具点击「上传」
3. 填写版本号和备注
4. 上传后代码包含完整的环境配置
5. 提交审核即可正常使用

## 📁 项目结构

```
purple/
├── config/
│   ├── api.js              # API配置文件（主配置）
│   ├── pet.js              # 宠物造型配置
│   ├── video.js            # 视频生成配置
│   ├── env.example.js      # 环境配置模板（提交到 Git）
│   └── env.js              # 环境配置（包含 API Keys，不提交）
├── pages/
│   ├── index/              # 首页
│   ├── hairstyle/          # 发型设计页面
│   ├── human_styling/      # 人像造型页面
│   ├── styling/            # 宠物造型页面
│   ├── video_generation/   # 视频生成页面
│   └── me/                 # 个人中心
├── prompts/
│   ├── design-prompt.js    # 经典设计师提示词
│   └── trendy-designer-prompt.js  # 潮流设计师提示词
├── app.js                  # 应用入口
├── app.json                # 全局配置
├── app.wxss                # 全局样式
├── .gitignore              # Git 忽略文件（包含 env.js）
├── project.config.json     # 项目配置
└── README.md               # 项目说明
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

## 🔐 安全注意事项

### 开发者（项目维护者）

如果你是项目维护者，需要注意：

1. ✅ **本地开发**：`config/env.js` 包含你的真实 API Keys
2. ✅ **Git 提交**：`.gitignore` 已配置忽略 `env.js`，不会被提交
3. ✅ **微信发布**：从本地上传，会包含 `env.js`，小程序可正常运行
4. ⚠️ **定期监控**：监控 API 使用情况，设置使用限额
5. ⚠️ **定期轮换**：建议定期更换 API Keys
6. ⚠️ **访问控制**：在 API 服务商处设置 IP 白名单或域名限制（如果支持）

**重要提醒：** 微信小程序代码可能被反编译，因此：
- 监控 API 使用量，及时发现异常
- 设置每日/每月使用上限
- 不要在小程序中存储过高额度的 API Key

### 学习者（其他开发者）

如果你克隆了这个项目进行学习：

1. 📦 克隆后需要自己创建 `config/env.js`
2. 🔑 需要自己注册 API 账号并获取 Keys
3. 💰 需要自行承担 API 调用费用
4. 📚 仅供个人学习和测试使用
5. 🚫 请勿用于商业用途或大规模部署

## ⚠️ 免责声明

1. 本项目仅供技术学习和交流使用
2. 使用者需自行注册 API 服务并承担相关费用
3. 项目作者不提供任何 API Keys
4. 项目作者不承担任何由使用本项目产生的费用
5. 使用者需遵守相关 API 服务的使用条款和政策
6. 项目作者不对因使用本项目造成的任何损失负责

## 📄 开源许可

MIT License - 详见 LICENSE 文件

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

在提交 PR 时请注意：
- ✅ 确保不包含任何 API Keys 或敏感信息
- ✅ 更新相关文档
- ✅ 遵循项目代码风格
- ✅ 添加必要的注释

---

**⚠️ 安全提醒**：
- 切勿将 `config/env.js` 提交到 Git
- 切勿在公开场合分享你的 API Keys
- 如果 API Key 不慎泄露，请立即在服务商处撤销并重新生成 