# 🚀 快速开始指南

欢迎加入 **AI 魔法造型师** 项目！这是一份 5 分钟快速上手指南。

---

## 📦 第一步：获取代码（2 分钟）

```bash
# 克隆项目（从工蜂，国内速度快）
git clone https://git.code.tencent.com/your-username/purple.git
cd purple

# 切换到主分支
git checkout release/v1.0.3
```

---

## 🔑 第二步：配置 API Keys（2 分钟）

### 1. 复制配置模板

**Windows:**
```powershell
Copy-Item config\env.example.js config\env.js
```

**Mac/Linux:**
```bash
cp config/env.example.js config/env.js
```

### 2. 获取 API Keys

| 服务 | 注册地址 | 用途 |
|-----|---------|------|
| **fal.ai** | https://fal.ai | 图像生成、发型变换 |
| **aihubmix** | https://aihubmix.com | AI 发型分析 |

### 3. 填入 Keys

打开 `config/env.js`，填入你的 Keys：

```javascript
const ENV_CONFIG = {
  FAL_AI_API_KEY: '你的_fal_ai_key',
  AIHUBMIX_API_KEY: '你的_aihubmix_key',
  DEBUG_MODE: true
}
```

### 4. 添加 GitHub 远程仓库

```bash
git remote add github https://github.com/habout632/purple.git
```

---

## 💻 第三步：开始开发（1 分钟）

### 使用微信开发者工具打开项目

1. 打开微信开发者工具
2. 导入项目（选择 `purple` 目录）
3. 开始开发！

---

## 🔄 日常使用

### 每天开始工作

```bash
git checkout release/v1.0.3
git pull origin release/v1.0.3
```

### 提交代码（一键推送）

```powershell
# 使用脚本（推荐）
.\push-all.ps1 "你的提交信息"

# 示例
.\push-all.ps1 "修复: 发型颜色选择器显示错误"
```

### 手动推送

```bash
git add .
git commit -m "你的提交信息"
git push origin release/v1.0.3
git push github release/v1.0.3
```

---

## ⚠️ 重要提醒

1. ✅ **每次提交前先 pull** - 避免冲突
2. ❌ **不要提交 `config/env.js`** - 已在 .gitignore
3. 📝 **写清楚提交信息** - 方便代码审查
4. 💬 **有问题就问** - 团队群随时沟通

---

## 📚 详细文档

- **完整开发指南**: [CONTRIBUTING.md](CONTRIBUTING.md)
- **命令速查表**: [git-commands.txt](git-commands.txt)
- **项目说明**: [README.md](README.md)

---

## 🆘 遇到问题？

### 常见问题

**Q: 提示找不到 env.js？**
```bash
cp config/env.example.js config/env.js
# 然后填入你的 API Keys
```

**Q: 推送冲突怎么办？**
```bash
git pull origin release/v1.0.3
# 解决冲突后
git add .
git commit -m "解决冲突"
git push origin release/v1.0.3
```

**Q: GitHub 推送失败？**
- 不影响团队开发（主要用工蜂）
- 检查网络后稍后重试即可

---

## 🎉 完成！

现在你可以开始开发了！记得：

1. **提交前先 pull**
2. **频繁提交，及时推送**
3. **有问题就问**

祝开发愉快！🚀

---

*需要帮助？在团队群里随时提问！*

