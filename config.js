import dotenv from 'dotenv';
dotenv.config();

export default {
  // LLM 配置 (Dashscope/通义千问)
  llm: {
    apiKey: process.env.LLM_API_KEY || '',
    baseURL: process.env.LLM_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: process.env.LLM_MODEL || 'qwen3.5-plus'
  },
  
  // 系统提示词
  systemPrompt: process.env.SYSTEM_PROMPT || '你是一个有帮助的 AI 助手，名叫 L。',
  
  // 网关配置
  gateway: {
    port: parseInt(process.env.PORT) || 18789
  },
  
  // 记忆配置
  memory: {
    path: process.env.MEMORY_PATH || './data/memory.json'
  },
  
  // 钉钉配置 (可选)
  dingtalk: {
    webhook: process.env.DINGTALK_WEBHOOK || '',
    secret: process.env.DINGTALK_SECRET || ''
  }
};
