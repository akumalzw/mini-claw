# mini-claw 🦞

OpenClaw 精简版 - 个人 AI 助手核心框架

## 特点

- **代码精简** - ~200 行核心代码，易于理解
- **快速上手** - 5 分钟部署
- **核心功能** - AI 对话、记忆系统、简单技能
- **易于扩展** - 清晰的代码结构

## 安装

```bash
# 克隆代码
cd mini-claw

# 安装依赖
npm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 填写 API Key
```

## 使用

```bash
# 启动服务
npm start

# 开发模式 (自动重载)
npm run dev
```

访问 http://localhost:18789 使用 Web 聊天界面

## API

**WebSocket:**
```javascript
const ws = new WebSocket('ws://localhost:18789');
ws.send(JSON.stringify({ text: '你好', sessionId: 'session-1' }));
ws.onmessage = e => console.log(JSON.parse(e.data));
```

**HTTP:**
```bash
curl -X POST http://localhost:18789/api/chat \
  -H "Content-Type: application/json" \
  -d '{"text": "你好", "sessionId": "session-1"}'
```

## 技能

```
/weather 北京     # 查询天气
/search OpenClaw  # 搜索信息
/summary [文本]   # 总结内容
/clear            # 清除对话历史
```

## 配置

编辑 `.env` 文件：

```bash
LLM_API_KEY=sk-xxx          # Dashscope API Key
LLM_MODEL=qwen3.5-plus      # 模型名称
PORT=18789                   # 服务端口
```

## 许可证

MIT License
