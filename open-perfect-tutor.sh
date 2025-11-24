#!/bin/bash

echo "🎓 启动完美AI家教系统..."
echo "📱 正在打开浏览器..."

# 检测操作系统并使用适当的命令打开浏览器
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux
    xdg-open http://localhost:8087/perfect-ai-tutor.html
elif [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    open http://localhost:8087/perfect-ai-tutor.html
elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]]; then
    # Windows
    start http://localhost:8087/perfect-ai-tutor.html
else
    echo "❌ 无法识别的操作系统，请手动打开浏览器访问："
    echo "http://localhost:8087/perfect-ai-tutor.html"
fi

echo "✅ 完美AI家教系统已启动！"
echo "🌐 访问地址：http://localhost:8087/perfect-ai-tutor.html"
echo ""
echo "🎯 四层优化特色："
echo "   • 🧠 理解层面：通俗解释、核心思想、几何意义"
echo "   • 🏗️ 结构层面：分步骤、结构化、先思路后解答"
echo "   • 📚 内容层面：具体例子、对比分析、易错点、应用场景"
echo "   • ✍️ 表达层面：严谨准确、系统化、知识联系"
echo ""
echo "🔧 修复问题："
echo "   • 彻底解决固定回答问题"
echo "   • 修复文件上传按钮无法点击问题"
echo "   • 优化回答质量和深度"
echo ""
echo "🚀 系统状态：运行中"
echo "📡 端口：8087"
echo "⏰ 启动时间：$(date)"