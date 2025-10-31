# push-all.ps1
# AI 魔法造型师项目 - 一键推送脚本
# 
# 功能：自动将代码提交并推送到工蜂和 GitHub 两个平台
#
# 用法：
#   .\push-all.ps1 "你的提交信息"
#
# 示例：
#   .\push-all.ps1 "修复: 发型颜色选择器显示错误"
#   .\push-all.ps1 "新增: 添加视频生成功能"

param(
    [Parameter(Mandatory=$true, HelpMessage="请输入提交信息")]
    [string]$message
)

# 配置
$MAIN_BRANCH = "release/v1.0.3"
$ORIGIN_REMOTE = "origin"  # 工蜂
$GITHUB_REMOTE = "github"  # GitHub

# 颜色输出函数
function Write-ColorOutput {
    param(
        [string]$Message,
        [string]$Color = "White"
    )
    Write-Host $Message -ForegroundColor $Color
}

# 显示标题
Write-Host ""
Write-ColorOutput "================================" "Cyan"
Write-ColorOutput "  AI 魔法造型师 - 代码推送工具" "Cyan"
Write-ColorOutput "================================" "Cyan"
Write-Host ""

# 1. 检查当前分支
Write-ColorOutput "📍 检查当前分支..." "Yellow"
$currentBranch = git branch --show-current

if ($currentBranch -ne $MAIN_BRANCH) {
    Write-ColorOutput "⚠️  警告: 当前不在 $MAIN_BRANCH 分支" "Red"
    Write-ColorOutput "当前分支: $currentBranch" "Red"
    $continue = Read-Host "是否继续？(y/n)"
    if ($continue -ne "y") {
        Write-ColorOutput "❌ 已取消操作" "Red"
        exit 1
    }
}

# 2. 检查是否有修改
Write-ColorOutput "🔍 检查文件修改..." "Yellow"
$status = git status --porcelain

if ([string]::IsNullOrWhiteSpace($status)) {
    Write-ColorOutput "ℹ️  没有需要提交的修改" "Yellow"
    exit 0
}

# 显示修改的文件
Write-ColorOutput "`n📝 修改的文件:" "Green"
git status --short

# 3. 添加所有修改
Write-ColorOutput "`n📦 添加修改到暂存区..." "Yellow"
git add .

if ($LASTEXITCODE -ne 0) {
    Write-ColorOutput "❌ 添加文件失败" "Red"
    exit 1
}

Write-ColorOutput "✅ 文件已添加" "Green"

# 4. 提交更改
Write-ColorOutput "`n💾 提交更改..." "Yellow"
Write-ColorOutput "提交信息: $message" "Cyan"
git commit -m $message

if ($LASTEXITCODE -ne 0) {
    Write-ColorOutput "❌ 提交失败" "Red"
    exit 1
}

Write-ColorOutput "✅ 提交成功" "Green"

# 5. 推送到工蜂（主仓库）
Write-ColorOutput "`n🚀 推送到工蜂 ($ORIGIN_REMOTE)..." "Yellow"
git push $ORIGIN_REMOTE $MAIN_BRANCH

if ($LASTEXITCODE -ne 0) {
    Write-ColorOutput "❌ 工蜂推送失败" "Red"
    Write-ColorOutput "   请检查网络连接或手动推送" "Red"
    exit 1
}

Write-ColorOutput "✅ 工蜂推送成功" "Green"

# 6. 推送到 GitHub（镜像仓库）
Write-ColorOutput "`n🚀 推送到 GitHub ($GITHUB_REMOTE)..." "Yellow"

# 检查 GitHub 远程仓库是否配置
$githubRemote = git remote | Where-Object { $_ -eq $GITHUB_REMOTE }

if ([string]::IsNullOrWhiteSpace($githubRemote)) {
    Write-ColorOutput "⚠️  未配置 GitHub 远程仓库，跳过..." "Yellow"
    Write-ColorOutput "   可使用以下命令添加:" "Yellow"
    Write-ColorOutput "   git remote add github https://github.com/habout632/purple.git" "Cyan"
} else {
    git push $GITHUB_REMOTE $MAIN_BRANCH
    
    if ($LASTEXITCODE -ne 0) {
        Write-ColorOutput "⚠️  GitHub 推送失败（不影响主仓库）" "Yellow"
        Write-ColorOutput "   可稍后手动推送: git push github $MAIN_BRANCH" "Yellow"
    } else {
        Write-ColorOutput "✅ GitHub 推送成功" "Green"
    }
}

# 7. 完成
Write-Host ""
Write-ColorOutput "================================" "Green"
Write-ColorOutput "  ✨ 全部完成！" "Green"
Write-ColorOutput "================================" "Green"
Write-Host ""

# 显示最近的提交
Write-ColorOutput "📋 最近的提交:" "Cyan"
git log --oneline -5

Write-Host ""
Write-ColorOutput "💡 提示: 代码已推送到远程仓库，团队成员可以拉取最新代码" "Cyan"
Write-Host ""

