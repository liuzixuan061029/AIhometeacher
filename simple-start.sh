#!/bin/bash

# AI智能家教系统 - 简单启动脚本

echo "🎓 启动AI智能家教系统..."
echo "🚀 启动HTTP服务器，端口8083..."
echo ""
echo "📱 访问地址："
echo "   - 🎯 数学题目解答器: http://localhost:8083/math-solver.html"
echo "   - � 最终版AI家教系统: http://localhost:8083/final-integrated-tutor.html"
echo "   - 📐 专业版数学家教: http://localhost:8083/professional-math-tutor.html"
echo "   - 🔧 增强版数学家教: http://localhost:8083/enhanced-math-tutor.html"
echo "   - 📱 基础版AI家教: http://localhost:8083/index.html"
echo ""
echo "⚠️  注意：请确保已配置智谱AI API密钥"
echo "🛑 按 Ctrl+C 停止服务器"
echo ""

# 检查Python是否安装
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 未安装，请先安装Python3"
    exit 1
fi

# 检查是否在正确的目录
if [ ! -f "final-integrated-tutor.html" ]; then
    echo "❌ 未找到final-integrated-tutor.html文件，请确保在正确的目录中运行此脚本"
    exit 1
fi

# 启动Python HTTP服务器
python3 -m http.server 8083