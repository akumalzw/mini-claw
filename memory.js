import fs from 'fs';
import path from 'path';

export class Memory {
  constructor(filePath) {
    this.filePath = filePath;
    this.data = this.load();
  }
  
  load() {
    try {
      if (fs.existsSync(this.filePath)) {
        return JSON.parse(fs.readFileSync(this.filePath, 'utf-8'));
      }
    } catch (e) {
      console.error('⚠️  加载记忆失败:', e.message);
    }
    return {};
  }
  
  save() {
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2));
    } catch (e) {
      console.error('⚠️  保存记忆失败:', e.message);
    }
  }
  
  get(sessionId) {
    return this.data[sessionId] || [];
  }
  
  add(sessionId, ...messages) {
    if (!this.data[sessionId]) {
      this.data[sessionId] = [];
    }
    this.data[sessionId].push(...messages);
    
    // 限制每个会话最多 100 条
    if (this.data[sessionId].length > 100) {
      this.data[sessionId] = this.data[sessionId].slice(-100);
    }
    
    this.save();
  }
  
  clear(sessionId) {
    delete this.data[sessionId];
    this.save();
  }
  
  list() {
    return Object.keys(this.data).map(sessionId => ({
      sessionId,
      messageCount: this.data[sessionId].length
    }));
  }
  
  stats() {
    const sessions = Object.keys(this.data).length;
    const totalMessages = Object.values(this.data).reduce((sum, msgs) => sum + msgs.length, 0);
    return { sessions, totalMessages };
  }
}
