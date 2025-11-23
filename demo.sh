#!/bin/bash

# AI家教系统演示脚本
# 作者: AI家教开发团队
# 版本: 1.0.0

echo "=================================="
echo "    AI家教系统演示启动脚本"
echo "=================================="
echo ""

# 检查Node.js是否安装
if ! command -v node &> /dev/null; then
    echo "❌ 错误: 未检测到Node.js，请先安装Node.js 14.0或更高版本"
    echo "   下载地址: https://nodejs.org/"
    exit 1
fi

# 检查npm是否安装
if ! command -v npm &> /dev/null; then
    echo "❌ 错误: 未检测到npm，请确保npm已正确安装"
    exit 1
fi

# 显示Node.js版本
NODE_VERSION=$(node --version)
echo "✅ Node.js版本: $NODE_VERSION"

# 检查端口是否被占用
if lsof -Pi :8000 -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "⚠️  警告: 端口8000已被占用，尝试终止占用进程..."
    lsof -ti:8000 | xargs kill -9 2>/dev/null
    sleep 2
fi

# 进入项目目录
cd "$(dirname "$0")"
echo "📁 项目目录: $(pwd)"

# 检查是否已安装依赖
if [ ! -d "node_modules" ]; then
    echo "📦 正在安装依赖包..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ 错误: 依赖包安装失败"
        exit 1
    fi
    echo "✅ 依赖包安装完成"
else
    echo "✅ 依赖包已存在"
fi

# 检查环境变量文件
if [ ! -f ".env" ]; then
    echo "⚙️  创建环境变量文件..."
    cp .env.example .env 2>/dev/null || cat > .env << EOF
# DeepSeek API配置
DEEPSEEK_API_KEY=sk-d4a8a95c9ee24d5da764c6439b6811dc
DEEPSEEK_API_URL=https://api.deepseek.com/v1
DEEPSEEK_MODEL=deepseek-vision

# 服务器配置
PORT=8000
NODE_ENV=development
EOF
    echo "✅ 环境变量文件已创建"
fi

# 启动服务器
echo ""
echo "🚀 正在启动AI家教系统..."
echo "📝 系统日志:"
echo "----------------------------------------"

# 启动服务器并在后台运行
nohup node backend/dist/index.js > server.log 2>&1 &
SERVER_PID=$!

# 等待服务器启动
sleep 3

# 检查服务器是否成功启动
if curl -s http://localhost:8000 > /dev/null; then
    echo ""
    echo "=================================="
    echo "🎉 AI家教系统启动成功！"
    echo "=================================="
    echo ""
    echo "📱 访问地址:"
    echo "   主界面: http://localhost:8000/ai-tutor-backend-integrated.html"
    echo "   测试页面: http://localhost:8000/backend-ai-test.html"
    echo ""
    echo "📚 功能特色:"
    echo "   • 智能对话 - 支持多轮对话和上下文理解"
    echo "   • 图片识别 - 支持拍照、拖拽、粘贴上传"
    echo "   • 个性角色 - 可爱型、严厉型、友善型、专业型"
    echo "   • 学习计划 - 智能制定每日学习计划"
    echo "   • 进度跟踪 - 实时记录学习时长和完成题目"
    echo ""
    echo "🛠️  系统信息:"
    echo "   进程ID: $SERVER_PID"
    echo "   日志文件: $(pwd)/server.log"
    echo "   配置文件: $(pwd)/.env"
    echo ""
    echo "📖 使用说明:"
    echo "   查看使用说明: cat $(pwd)/使用说明.md"
    echo "   查看项目总结: cat $(pwd)/项目总结.md"
    echo ""
    echo "⚠️  注意事项:"
    echo "   1. 确保DeepSeek API密钥有效"
    echo "   2. 建议使用Chrome浏览器获得最佳体验"
    echo "   3. 如遇问题，请查看server.log日志文件"
    echo ""
    echo "🛑 停止服务: kill $SERVER_PID"
    echo ""
    echo "正在自动打开浏览器..."
    
    # 尝试自动打开浏览器
    if command -v xdg-open &> /dev/null; then
        xdg-open http://localhost:8000/ai-tutor-backend-integrated.html
    elif command -v open &> /dev/null; then
        open http://localhost:8000/ai-tutor-backend-integrated.html
    elif command -v start &> /dev/null; then
        start http://localhost:8000/ai-tutor-backend-integrated.html
    else
        echo "请手动在浏览器中打开上述地址"
    fi
    
else
    echo "❌ 错误: 服务器启动失败"
    echo "📝 请查看日志文件: $(pwd)/server.log"
    kill $SERVER_PID 2>/dev/null
    exit 1
fi