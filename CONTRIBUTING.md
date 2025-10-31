# 开发指南

欢迎参与 **AI 魔法造型师** 项目的开发！本文档将帮助您快速上手。

## 📋 目录

- [快速开始](#快速开始)
- [开发环境配置](#开发环境配置)
- [日常开发流程](#日常开发流程)
- [Git 工作流程](#git-工作流程)
- [注意事项](#注意事项)
- [常见问题](#常见问题)

---

## 🚀 快速开始

### 1. 克隆项目

```bash
# 从工蜂克隆（国内速度快，推荐）
git clone https://git.code.tencent.com/your-username/purple.git

# 或从 GitHub 克隆
git clone https://github.com/habout632/purple.git

# 进入项目目录
cd purple

# 切换到主分支
git checkout release/v1.0.3
```

### 2. 配置环境变量

项目使用环境变量来管理 API Keys，**不会将敏感信息提交到 Git**。

#### Windows PowerShell:
```powershell
Copy-Item config\env.example.js config\env.js
```

#### Mac/Linux:
```bash
cp config/env.example.js config/env.js
```

#### 编辑配置文件

打开 `config/env.js`，填入你的 API Keys：

```javascript
const ENV_CONFIG = {
  // fal.ai API Key - 到 https://fal.ai 注册获取
  FAL_AI_API_KEY: '你的_fal_ai_api_key',
  
  // aihubmix API Key - 到 https://aihubmix.com 注册获取
  AIHUBMIX_API_KEY: '你的_aihubmix_api_key',
  
  // 调试模式
  DEBUG_MODE: true
}

module.exports = ENV_CONFIG
```

**获取 API Keys：**
- **fal.ai**: https://fal.ai → Dashboard → API Keys
- **aihubmix**: https://aihubmix.com → 账户设置

### 3. 配置远程仓库

我们同时使用工蜂和 GitHub 两个平台：

```bash
# 查看当前远程仓库
git remote -v

# 添加 GitHub 远程仓库（如果还没有）
git remote add github https://github.com/habout632/purple.git

# 验证配置
git remote -v
# 应该看到：
# origin  https://git.code.tencent.com/... (工蜂)
# github  https://github.com/habout632/purple.git (GitHub)
```

### 4. 运行项目

使用微信开发者工具打开项目目录，即可开始开发。

---

## 💻 开发环境配置

### 必需工具

- **Git** (>= 2.0)
- **微信开发者工具** (最新稳定版)
- **Node.js** (>= 14.0, 可选，用于脚本)

### 推荐工具

- **VS Code** 或其他代码编辑器
- **PowerShell 7+** (Windows)
- **Git GUI** 工具（如 Sourcetree、GitHub Desktop）

### 微信小程序配置

在微信小程序管理后台添加合法域名：
- `https://fal.run`
- `https://aihubmix.com`

---

## 📝 日常开发流程

### 每天开始工作前

```bash
# 1. 切换到主分支
git checkout release/v1.0.3

# 2. 拉取最新代码
git pull origin release/v1.0.3

# 3. 查看当前状态
git status
```

### 开发过程中

1. 修改代码
2. 在微信开发者工具中测试
3. 确保功能正常

### 提交代码

```bash
# 1. 查看修改了哪些文件
git status

# 2. 查看具体修改内容
git diff

# 3. 添加要提交的文件
git add .
# 或添加特定文件
git add path/to/file

# 4. 提交（写清楚提交信息）
git commit -m "简洁描述: 详细说明你的修改"

# 示例：
# git commit -m "修复: 发型颜色选择器显示错误"
# git commit -m "新增: 添加视频生成功能"
# git commit -m "优化: 提升图片上传性能"
```

### 推送到远程仓库

#### 方法 1：使用脚本（推荐）

```powershell
# 一键提交并推送到工蜂和 GitHub
.\push-all.ps1 "你的提交信息"
```

#### 方法 2：手动推送

```bash
# 推送到工蜂（主仓库）
git push origin release/v1.0.3

# 推送到 GitHub（镜像仓库）
git push github release/v1.0.3
```

---

## 🔄 Git 工作流程

### 分支说明

- **release/v1.0.3**: 主开发分支，所有开发都在这个分支进行
- **其他分支**: 暂不使用特性分支，直接在主分支开发

### 提交信息规范

使用清晰的提交信息，便于代码审查和问题追踪：

**格式：**
```
类型: 简短描述 (不超过50字符)

详细说明（可选，如果需要）
```

**类型标识：**
- `新增` / `feat`: 新功能
- `修复` / `fix`: Bug 修复
- `优化` / `perf`: 性能优化
- `重构` / `refactor`: 代码重构
- `文档` / `docs`: 文档更新
- `样式` / `style`: 代码格式调整
- `测试` / `test`: 测试相关
- `配置` / `chore`: 构建配置等

**示例：**
```bash
git commit -m "修复: 解决发型预览图片加载失败的问题"
git commit -m "新增: 添加宠物造型功能模块"
git commit -m "优化: 减少 API 调用次数，提升响应速度"
git commit -m "文档: 更新 README 添加环境配置说明"
```

### 解决冲突

如果推送时提示有冲突：

```bash
# 1. 拉取最新代码
git pull origin release/v1.0.3

# 2. Git 会提示哪些文件有冲突
# 3. 打开冲突文件，查找 <<<<<<< 标记
# 4. 手动解决冲突，删除标记
# 5. 标记为已解决
git add <冲突的文件>

# 6. 完成合并
git commit -m "合并: 解决代码冲突"

# 7. 推送
git push origin release/v1.0.3
git push github release/v1.0.3
```

---

## ⚠️ 注意事项

### 🔒 安全规范

1. **绝对不要提交 `config/env.js`**
   - 该文件已在 `.gitignore` 中，包含你的私钥
   - 如果不小心提交，立即联系团队负责人

2. **不要在代码中硬编码 API Keys**
   - 始终使用 `ENV_CONFIG` 读取配置

3. **定期检查 git status**
   - 提交前确认没有包含敏感信息

### 📋 代码规范

1. **保持代码整洁**
   - 删除无用的 console.log
   - 删除注释掉的代码
   - 保持缩进一致

2. **添加必要的注释**
   - 复杂逻辑要注释说明
   - 重要函数添加文档注释

3. **测试后再提交**
   - 确保代码可以正常运行
   - 在微信开发者工具中测试通过

### 🤝 团队协作

1. **提交前先 pull**
   - 避免冲突和覆盖他人代码

2. **频繁提交，及时推送**
   - 小步快跑，方便回滚
   - 让团队及时看到进展

3. **有问题及时沟通**
   - 不确定的修改先讨论
   - 遇到问题在群里询问

---

## 🔧 常用命令速查

### 查看相关

```bash
# 查看当前分支
git branch

# 查看远程仓库
git remote -v

# 查看提交历史
git log --oneline -10

# 查看某个文件的修改历史
git log --follow -- path/to/file

# 查看工作区状态
git status

# 查看具体修改内容
git diff
git diff <文件名>
```

### 撤销相关

```bash
# 撤销工作区的修改（未 add）
git checkout -- <文件名>

# 撤销已 add 的文件（回到工作区）
git reset HEAD <文件名>

# 撤销最后一次提交（保留修改）
git reset --soft HEAD~1

# 完全撤销最后一次提交（删除修改）
git reset --hard HEAD~1
```

### 分支相关

```bash
# 切换分支
git checkout release/v1.0.3

# 查看所有分支
git branch -a

# 更新远程分支列表
git fetch --all
```

---

## ❓ 常见问题

### Q1: 推送到 GitHub 失败怎么办？

**A:** GitHub 推送失败不影响团队开发（主要使用工蜂），可以稍后重试：

```bash
git push github release/v1.0.3
```

如果持续失败，检查：
1. 网络连接
2. GitHub 访问是否正常
3. 远程仓库配置是否正确：`git remote -v`

### Q2: 提示 "没有找到 env.js" 错误？

**A:** 需要先创建环境配置文件：

```bash
cp config/env.example.js config/env.js
# 然后编辑 config/env.js 填入你的 API Keys
```

### Q3: 出现合并冲突怎么办？

**A:** 按照以下步骤解决：

1. 拉取最新代码：`git pull origin release/v1.0.3`
2. 打开提示冲突的文件
3. 查找 `<<<<<<<`, `=======`, `>>>>>>>` 标记
4. 手动选择保留哪部分代码
5. 删除冲突标记
6. `git add <文件名>`
7. `git commit -m "解决合并冲突"`
8. 推送代码

### Q4: 误提交了不想提交的文件怎么办？

**A:** 如果还没推送：

```bash
# 撤销最后一次提交，保留修改
git reset --soft HEAD~1

# 重新添加正确的文件
git add <正确的文件>
git commit -m "..."
```

如果已经推送，联系团队负责人处理。

### Q5: 如何查看某个文件的修改历史？

**A:**

```bash
# 查看文件的提交历史
git log --follow -- path/to/file

# 查看文件每次修改的详细内容
git log -p -- path/to/file
```

### Q6: API 费用谁承担？

**A:** 每个开发者使用自己的 API Keys，自己承担开发测试期间的费用。建议：
- 在 API 服务商处设置使用限额
- 开发时尽量减少不必要的 API 调用
- 使用测试数据而不是频繁调用真实 API

---

## 📚 更多资源

- **项目 README**: [README.md](README.md)
- **命令速查表**: [git-commands.txt](git-commands.txt)
- **微信小程序文档**: https://developers.weixin.qq.com/miniprogram/dev/
- **fal.ai 文档**: https://fal.ai/docs
- **Git 教程**: https://git-scm.com/book/zh/v2

---

## 🤝 需要帮助？

- 技术问题：在项目群里询问
- Bug 报告：提交 Issue
- 功能建议：在团队会议中讨论

---

**祝开发愉快！** 🎉

