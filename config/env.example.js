// config/env.example.js
// 环境配置示例文件
// 
// 🔧 使用说明：
// 1. 复制此文件为 env.js：
//    cp config/env.example.js config/env.js
// 2. 在 env.js 中填入你自己的 API Keys
// 3. env.js 不会被提交到 Git（已在 .gitignore 中配置）
//
// 📝 如何获取 API Keys：
// 
// 【fal.ai API Key】
// - 注册地址: https://fal.ai
// - 登录后进入 Dashboard → API Keys
// - 创建新的 API Key 并复制
// - 用途: 图像生成、发型变换、宠物造型等
// - 费用: 按调用次数计费，新用户有免费额度
// - 定价: https://fal.ai/pricing
//
// 【aihubmix API Key】
// - 注册地址: https://aihubmix.com
// - 登录后在账户设置中获取 API Key
// - 用途: AI 发型分析和智能推荐
// - 费用: 按 token 使用量计费
// - 定价: 查看官网
//
// ⚠️ 重要提示：
// - 本项目仅供技术学习和交流使用
// - 使用者需自行注册 API 服务并承担费用
// - 请妥善保管你的 API Keys，不要分享给他人
// - 建议在 API 服务商处设置使用限额，避免意外消费

const ENV_CONFIG = {
  // fal.ai API Key
  // 格式: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx:xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'
  FAL_AI_API_KEY: 'YOUR_FAL_AI_API_KEY_HERE',
  
  // aihubmix LLM API Key
  // 格式: 'sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'
  AIHUBMIX_API_KEY: 'YOUR_AIHUBMIX_API_KEY_HERE',
  
  // 调试模式
  // true: 显示所有调试信息（开发时推荐）
  // false: 关闭调试信息（生产环境推荐）
  DEBUG_MODE: true
}

module.exports = ENV_CONFIG

