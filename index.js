#!/usr/bin/env node
/**
 * mini-claw - OpenClaw 精简版
 * 个人 AI 助手核心框架
 */

import { Gateway } from './gateway.js';
import { Agent } from './agent.js';
import { Memory } from './memory.js';
import config from './config.js';

async function main() {
  console.log('🦞 mini-claw 启动中...\n');
  
  // 初始化组件
  const memory = new Memory(config.memory.path);
  const agent = new Agent(config.llm, memory);
  const gateway = new Gateway(config.gateway, agent);
  
  // 启动网关
  await gateway.start();
  
  console.log(`✅ 服务已启动：http://localhost:${config.gateway.port}`);
  console.log('💬 访问 Web 界面或连接 WebSocket');
  console.log('按 Ctrl+C 停止服务\n');
}

main().catch(err => {
  console.error('❌ 启动失败:', err.message);
  process.exit(1);
});
