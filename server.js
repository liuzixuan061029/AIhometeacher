const http = require('http');
const fs = require('fs');
const path = require('path');

// 创建简单的HTTP服务函数
const handler = (request, response) => {
    // 设置CORS头
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    // 处理OPTIONS请求（CORS预检）
    if (request.method === 'OPTIONS') {
        response.writeHead(200);
        response.end();
        return;
    }
    
    // 获取请求的URL
    const url = request.url;
    
    // 处理根路径
    if (url === '/' || url === '/index.html') {
        response.setHeader('Content-Type', 'text/html; charset=utf-8');
        
        // 读取HTML文件内容
        const htmlPath = path.join(__dirname, 'final-integrated-tutor.html');
        
        try {
            const htmlContent = fs.readFileSync(htmlPath, 'utf8');
            response.writeHead(200);
            response.end(htmlContent);
        } catch (error) {
            response.writeHead(500);
            response.end('Error loading the AI tutor system');
        }
        return;
    }
    
    // 处理API请求
    if (url.startsWith('/api/')) {
        response.setHeader('Content-Type', 'application/json');
        
        // 模拟API响应
        if (url.includes('/chat')) {
            // 模拟聊天API
            response.writeHead(200);
            response.end(JSON.stringify({
                success: true,
                message: 'AI家教系统正在运行中...',
                timestamp: new Date().toISOString()
            }));
        } else if (url.includes('/upload')) {
            // 模拟文件上传API
            response.writeHead(200);
            response.end(JSON.stringify({
                success: true,
                message: '文件上传成功',
                fileId: 'file_' + Date.now()
            }));
        } else {
            // 默认API响应
            response.writeHead(200);
            response.end(JSON.stringify({
                success: true,
                message: 'API服务正常运行',
                endpoints: ['/api/chat', '/api/upload'],
                timestamp: new Date().toISOString()
            }));
        }
        return;
    }
    
    // 处理静态文件请求
    if (url.includes('.')) {
        const filePath = path.join(__dirname, url);
        const ext = path.extname(filePath);
        
        // 设置Content-Type
        const contentTypes = {
            '.html': 'text/html; charset=utf-8',
            '.css': 'text/css; charset=utf-8',
            '.js': 'application/javascript; charset=utf-8',
            '.json': 'application/json',
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.gif': 'image/gif',
            '.ico': 'image/x-icon'
        };
        
        response.setHeader('Content-Type', contentTypes[ext] || 'text/plain');
        
        try {
            const fileContent = fs.readFileSync(filePath);
            response.writeHead(200);
            response.end(fileContent);
        } catch (error) {
            response.writeHead(404);
            response.end('File not found');
        }
        return;
    }
    
    // 默认响应
    response.setHeader('Content-Type', 'text/html; charset=utf-8');
    response.writeHead(200);
    response.end(`
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>AI智能家教系统</title>
        <style>
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                background: linear-gradient(135deg, #1e40af 0%, #3B82F6 100%);
                margin: 0;
                padding: 20px;
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .container {
                background: white;
                border-radius: 20px;
                padding: 40px;
                box-shadow: 0 20px 40px rgba(0,0,0,0.15);
                text-align: center;
                max-width: 600px;
            }
            h1 {
                color: #1e40af;
                margin-bottom: 20px;
                font-size: 32px;
            }
            p {
                color: #666;
                margin-bottom: 30px;
                font-size: 18px;
                line-height: 1.6;
            }
            .btn {
                display: inline-block;
                background: linear-gradient(135deg, #1e40af 0%, #3B82F6 100%);
                color: white;
                padding: 15px 30px;
                text-decoration: none;
                border-radius: 25px;
                font-weight: 600;
                transition: all 0.3s ease;
                margin: 10px;
            }
            .btn:hover {
                transform: translateY(-3px);
                box-shadow: 0 8px 20px rgba(30,64,175,0.3);
            }
            .features {
                text-align: left;
                margin: 30px 0;
                background: #f8f9fa;
                padding: 20px;
                border-radius: 15px;
            }
            .feature {
                margin: 10px 0;
                padding: 10px 0;
                border-bottom: 1px solid #e9ecef;
            }
            .feature:last-child {
                border-bottom: none;
            }
            .feature strong {
                color: #1e40af;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🎓 AI智能家教系统</h1>
            <p>欢迎使用智能家教系统！我们提供全方位的学习辅导服务。</p>
            
            <div class="features">
            <div class="feature">
                <strong>🎯 数学题目解答器</strong> - 智能识别和解答数学问题
            </div>
            <div class="feature">
                <strong>🎤 语音识别</strong> - 支持中文语音输入
            </div>
            <div class="feature">
                <strong>📷 图片识别</strong> - 上传图片进行智能分析
            </div>
            <div class="feature">
                <strong>📚 个性化辅导</strong> - 多种家教角色选择
            </div>
            <div class="feature">
                <strong>📊 学习进度</strong> - 详细的学习统计和分析
            </div>
            <div class="feature">
                <strong>🧠 智能交互</strong> - 根据问题类型提供个性化解答
            </div>
            <div class="feature">
                <strong>🔍 实时分析</strong> - 智能识别题目类型和解题策略
            </div>
        </div>
            
            <a href="/complete-ai-tutor.html" class="btn">🎓 完整AI家教系统</a>
            <a href="/real-ai-tutor.html" class="btn">🧠 真实AI家教系统</a>
            <a href="/dynamic-ai-tutor.html" class="btn">🎯 动态智能家教</a>
            <a href="/truly-intelligent-math-tutor-fixed.html" class="btn">🎓 智能数学家教</a>
            <a href="/ai-math-solver.html" class="btn">🎓 智能数学家教</a>
            <a href="/smart-math-tutor.html" class="btn">🎓 智能数学家教</a>
            <a href="/final-integrated-tutor.html" class="btn">🎓 完整版AI家教</a>
            <a href="/api" class="btn">API文档</a>
            
            <div style="margin-top: 30px; padding: 20px; background: #f8f9fa; border-radius: 10px;">
                <h4 style="color: #1e40af; margin-bottom: 15px;">🎯 系统特色</h4>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; text-align: left;">
                    <div>
                        <strong>🧠 智能数学家教</strong>
                        <ul style="margin: 10px 0; padding-left: 20px; font-size: 14px;">
                            <li>智能问题类型识别</li>
                            <li>个性化解答生成</li>
                            <li>实时交互反馈</li>
                            <li>详细解题步骤</li>
                        </ul>
                    </div>
                    <div>
                        <strong>🎓 完整版AI家教</strong>
                        <ul style="margin: 10px 0; padding-left: 20px; font-size: 14px;">
                            <li>多模态AI交互</li>
                            <li>语音识别输入</li>
                            <li>图片智能分析</li>
                            <li>学习进度跟踪</li>
                        </ul>
                    </div>
                </div>
                <p style="margin-top: 20px; font-size: 14px; color: #999;">
                    服务器运行时间: ${new Date().toLocaleString()}
                </p>
            </div>
        </div>
    </body>
    </html>
    `);
};

// 创建服务器
const server = http.createServer(handler);

// 启动服务器
const PORT = process.env.PORT || 8087;
server.listen(PORT, () => {
    console.log(`🎓 AI智能家教系统服务器已启动！`);
    console.log(`📍 访问地址: http://localhost:${PORT}`);
    console.log(`🎓 完整AI家教系统: http://localhost:${PORT}/complete-ai-tutor.html`);
    console.log(`🧠 真实AI家教系统: http://localhost:${PORT}/real-ai-tutor.html`);
    console.log(`🎯 动态智能家教: http://localhost:${PORT}/dynamic-ai-tutor.html`);
    console.log(`🎓 智能数学家教: http://localhost:${PORT}/truly-intelligent-math-tutor-fixed.html`);
    console.log(`🎓 智能数学家教: http://localhost:${PORT}/ai-math-solver.html`);
    console.log(`🎓 智能数学家教: http://localhost:${PORT}/smart-math-tutor.html`);
    console.log(`🎓 完整版AI家教: http://localhost:${PORT}/final-integrated-tutor.html`);
    console.log(`📡 API服务: http://localhost:${PORT}/api`);
    console.log(`⏰ 启动时间: ${new Date().toLocaleString()}`);
});

// 优雅关闭
process.on('SIGINT', () => {
    console.log('\n🛑 正在关闭服务器...');
    server.close(() => {
        console.log('✅ 服务器已安全关闭');
        process.exit(0);
    });
});

module.exports = { handler };