#!/bin/bash

# AI智能家教系统快速启动脚本

echo "🎓 正在启动AI智能家教系统..."
echo ""

# 检查服务器是否已经运行
if lsof -i :8087 > /dev/null 2>&1; then
    echo "✅ 服务器已在端口8087上运行"
    echo ""
    echo "🌐 访问地址："
    echo "📍 主页: http://localhost:8087"
    echo "🧠 智能数学家教: http://localhost:8087/smart-math-tutor.html"
    echo "🎓 完整版AI家教: http://localhost:8087/final-integrated-tutor.html"
    echo ""
    echo "🚀 正在打开浏览器..."
    
    # 检测操作系统并使用相应的浏览器打开命令
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Linux
        if command -v xdg-open > /dev/null 2>&1; then
            xdg-open http://localhost:8087
        elif command -v firefox > /dev/null 2>&1; then
            firefox http://localhost:8087
        elif command -v google-chrome > /dev/null 2>&1; then
            google-chrome http://localhost:8087
        else
            echo "请手动在浏览器中打开: http://localhost:8087"
        fi
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        open http://localhost:8087
    else
        # Windows或其他
        echo "请手动在浏览器中打开: http://localhost:8087"
    fi
else
    echo "🔧 服务器未运行，正在启动..."
    echo ""
    
    # 启动服务器
    cd "$(dirname "$0")"
    node server.js &
    
    # 等待服务器启动
    sleep 3
    
    echo "✅ 服务器启动成功！"
    echo ""
    echo "🌐 访问地址："
    echo "📍 主页: http://localhost:8087"
    echo "🧠 智能数学家教: http://localhost:8087/smart-math-tutor.html"
    echo "🎓 完整版AI家教: http://localhost:8087/final-integrated-tutor.html"
    echo ""
    echo "🚀 正在打开浏览器..."
    
    # 检测操作系统并使用相应的浏览器打开命令
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Linux
        if command -v xdg-open > /dev/null 2>&1; then
            xdg-open http://localhost:8087
        elif command -v firefox > /dev/null 2>&1; then
            firefox http://localhost:8087
        elif command -v google-chrome > /dev/null 2>&1; then
            google-chrome http://localhost:8087
        else
            echo "请手动在浏览器中打开: http://localhost:8087"
        fi
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        open http://localhost:8087
    else
        # Windows或其他
        echo "请手动在浏览器中打开: http://localhost:8087"
    fi
    
    echo ""
    echo "💡 提示："
    echo "• 使用 Ctrl+C 可以停止服务器"
    echo "• 智能数学家教提供个性化解答"
    echo "• 完整版AI家教包含所有功能"
    echo "• 支持语音输入和图片识别"
fi

echo ""
echo "🎯 AI智能家教系统使用指南："
echo "1. 🧠 智能数学家教：自动识别问题类型，生成个性化解答"
echo "2. 🎓 完整版AI家教：多模态交互，学习进度跟踪"
echo "3. 🎤 语音输入：点击语音按钮，说出数学问题"
echo "4. 📷 图片识别：上传、粘贴或拖拽题目图片"
echo "5. 📚 学习工具：公式库、学习计划、进度统计"
echo ""
echo "🚀 享受智能学习体验！"