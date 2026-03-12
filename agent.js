import OpenAI from 'openai';

export class Agent {
  constructor(config, memory) {
    this.llm = new OpenAI({ 
      apiKey: config.apiKey,
      baseURL: config.baseURL || 'https://dashscope.aliyuncs.com/compatible-mode/v1'
    });
    this.model = config.model || 'qwen3.5-plus';
    this.memory = memory;
    this.systemPrompt = config.systemPrompt || '你是一个有帮助的 AI 助手，名叫 L。';
    
    // 技能注册
    this.skills = new Map();
  }
  
  registerSkill(name, skill) {
    this.skills.set(name, skill);
  }
  
  async process(text, sessionId = 'default') {
    // 检查是否是技能调用
    const skillMatch = text.match(/^\/(\w+)\s*(.*)/);
    if (skillMatch) {
      const [, skillName, args] = skillMatch;
      if (this.skills.has(skillName)) {
        try {
          const skill = this.skills.get(skillName);
          const result = await skill.execute(args);
          return typeof result === 'string' ? result : JSON.stringify(result, null, 2);
        } catch (err) {
          return `技能执行失败：${err.message}`;
        }
      }
    }
    
    // 获取历史对话
    const history = this.memory.get(sessionId) || [];
    
    // 构建消息
    const messages = [
      { role: 'system', content: this.systemPrompt },
      ...history.slice(-10),
      { role: 'user', content: text }
    ];
    
    // 调用 LLM
    const response = await this.llm.chat.completions.create({
      model: this.model,
      messages: messages,
      temperature: 0.7,
      max_tokens: 2048
    });
    
    const reply = response.choices[0].message.content;
    
    // 保存对话
    this.memory.add(sessionId, 
      { role: 'user', content: text },
      { role: 'assistant', content: reply }
    );
    
    return reply;
  }
  
  clearHistory(sessionId) {
    this.memory.clear(sessionId);
    return '对话历史已清除';
  }
}
