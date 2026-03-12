import WebSocket from 'ws';
import http from 'http';

export class Gateway {
  constructor(config, agent) {
    this.port = config.port || 18789;
    this.agent = agent;
    this.clients = new Set();
  }
  
  async start() {
    // 创建 HTTP 服务器
    const server = http.createServer((req, res) => {
      if (req.url === '/') {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(this.getWebChat());
      } else if (req.url === '/api/chat' && req.method === 'POST') {
        this.handleApiRequest(req, res);
      } else {
        res.writeHead(404);
        res.end('Not Found');
      }
    });
    
    // 创建 WebSocket 服务器
    const wss = new WebSocket.Server({ server });
    
    wss.on('connection', (ws) => {
      console.log('🔌 新客户端连接');
      this.clients.add(ws);
      
      ws.on('message', async (data) => {
        try {
          const message = JSON.parse(data);
          console.log('📥 收到消息:', message.text?.substring(0, 50));
          
          // 调用 AI 代理处理
          const response = await this.agent.process(message.text, message.sessionId);
          
          // 返回响应
          ws.send(JSON.stringify({ text: response }));
        } catch (err) {
          ws.send(JSON.stringify({ error: err.message }));
        }
      });
      
      ws.on('close', () => {
        console.log('🔌 客户端断开连接');
        this.clients.delete(ws);
      });
      
      ws.on('error', (err) => console.error('WebSocket 错误:', err.message));
    });
    
    return new Promise((resolve) => {
      server.listen(this.port, () => {
        console.log(`🌐 监听端口：${this.port}`);
        resolve();
      });
    });
  }
  
  async handleApiRequest(req, res) {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
      try {
        const { text, sessionId } = JSON.parse(body);
        const response = await this.agent.process(text, sessionId);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ text: response }));
      } catch (err) {
        res.writeHead(500);
        res.end(JSON.stringify({ error: err.message }));
      }
    });
  }
  
  getWebChat() {
    return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>mini-claw 🦞</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; background: #f5f5f5; }
    h1 { text-align: center; color: #333; margin-bottom: 20px; }
    #chat { background: white; border-radius: 8px; padding: 20px; height: 500px; overflow-y: auto; margin-bottom: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .message { margin-bottom: 15px; padding: 10px 15px; border-radius: 8px; max-width: 80%; }
    .user { background: #007bff; color: white; margin-left: auto; }
    .assistant { background: #e9ecef; color: #333; }
    .error { background: #f8d7da; color: #721c24; }
    #input-container { display: flex; gap: 10px; }
    #input { flex: 1; padding: 12px; border: 1px solid #ddd; border-radius: 8px; font-size: 16px; }
    button { padding: 12px 24px; background: #007bff; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 16px; }
    button:hover { background: #0056b3; }
    button:disabled { background: #ccc; }
    .typing { color: #999; font-style: italic; }
  </style>
</head>
<body>
  <h1>🦞 mini-claw</h1>
  <div id="chat"></div>
  <div id="input-container">
    <input id="input" placeholder="输入消息..." onkeydown="if(event.key==='Enter')send()">
    <button onclick="send()" id="send-btn">发送</button>
  </div>
  <script>
    const chat = document.getElementById('chat');
    const input = document.getElementById('input');
    const sendBtn = document.getElementById('send-btn');
    const sessionId = localStorage.getItem('sessionId') || 'session-' + Date.now();
    localStorage.setItem('sessionId', sessionId);
    
    const ws = new WebSocket('ws://' + location.host);
    
    ws.onopen = () => {
      addMessage('已连接到服务器', 'assistant');
    };
    
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.error) {
        addMessage('错误：' + msg.error, 'error');
      } else {
        addMessage(msg.text, 'assistant');
      }
      sendBtn.disabled = false;
    };
    
    ws.onclose = () => {
      addMessage('连接已断开', 'error');
    };
    
    function addMessage(text, type) {
      const div = document.createElement('div');
      div.className = 'message ' + type;
      div.textContent = text;
      chat.appendChild(div);
      chat.scrollTop = chat.scrollHeight;
    }
    
    async function send() {
      const text = input.value.trim();
      if (!text) return;
      
      addMessage(text, 'user');
      input.value = '';
      sendBtn.disabled = true;
      
      ws.send(JSON.stringify({ text, sessionId }));
    }
  </script>
</body>
</html>`;
  }
}
