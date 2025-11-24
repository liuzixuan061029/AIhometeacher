#!/bin/bash

# AI家教演示页面启动脚本
echo "🚀 启动AI家教演示页面..."

# 检查Python是否可用
if command -v python3 &> /dev/null; then
    PYTHON_CMD="python3"
elif command -v python &> /dev/null; then
    PYTHON_CMD="python"
else
    echo "❌ 需要Python来启动HTTP服务器"
    exit 1
fi

# 启动HTTP服务器
echo "📡 启动HTTP服务器..."
echo "📍 访问地址: http://localhost:8080"
echo "📍 文件路径: $(pwd)/frontend/index.html"
echo ""
echo "按 Ctrl+C 停止服务器"
echo ""

# 切换到frontend目录并启动HTTP服务器
cd "$(dirname "$0")/frontend"
$PYTHON_CMD -m http.server 8080