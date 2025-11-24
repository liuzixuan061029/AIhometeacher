#!/bin/bash

echo "🎓 启动简洁AI家教系统..."
echo "📱 正在打开浏览器..."

# 检测操作系统并使用适当的命令打开浏览器
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux
    xdg-open http://localhost:8087/simple-ai-tutor.html
elif [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    open http://localhost:8087/simple-ai-tutor.html
elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]]; then
    # Windows
    start http://localhost:8087/simple-ai-tutor.html
else
    echo "❌ 无法识别的操作系统，请手动打开浏览器访问："
    echo "http://localhost:8087/simple-ai-tutor.html"
fi

echo "✅ 简洁AI家教系统已启动！"
echo "🌐 访问地址：http://localhost:8087/simple-ai-tutor.html"
echo ""
echo "🎯 简洁精准特色："
echo "   • 💬 简洁对话 - 直接回答，不啰嗦"
echo "   • 📐 数学解答 - 公式方法，直击要点"
echo "   • ⚛️ 物理分析 - 定理应用，快速解题"
echo "   • 🧪 化学计算 - 方程配平，计量分析"
echo "   • 💻 编程辅导 - 算法思路，代码实现"
echo "   • 📝 语言学习 - 语法要点，实用表达"
echo ""
echo "🔧 核心优化："
echo "   • 回答简短精准，避免冗长解释"
echo "   • 支持多媒体文件上传"
echo "   • 界面简洁清爽，操作便捷"
echo "   • 实时学习进度跟踪"
echo ""
echo "🚀 系统状态：运行中"
echo "📡 端口：8087"
echo "⏰ 启动时间：$(date)"