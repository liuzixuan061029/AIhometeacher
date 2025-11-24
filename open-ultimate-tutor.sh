#!/bin/bash

echo "🎓 启动终极AI家教系统..."
echo "📱 正在打开浏览器..."

# 检测操作系统并使用适当的命令打开浏览器
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux
    xdg-open http://localhost:8087/ultimate-ai-tutor.html
elif [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    open http://localhost:8087/ultimate-ai-tutor.html
elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]]; then
    # Windows
    start http://localhost:8087/ultimate-ai-tutor.html
else
    echo "❌ 无法识别的操作系统，请手动打开浏览器访问："
    echo "http://localhost:8087/ultimate-ai-tutor.html"
fi

echo "✅ 终极AI家教系统已启动！"
echo "🌐 访问地址：http://localhost:8087/ultimate-ai-tutor.html"
echo ""
echo "🎯 新功能特色："
echo "   • 彻底解决固定回答问题 - 每个问题都得到真正动态的解答"
echo "   • 真实的学习进度数据 - 实时更新和保存学习统计"
echo "   • 动态学习计划表 - 根据学习进度自动调整"
echo "   • 音频视频上传支持 - 多媒体学习体验"
echo "   • 4种家教性格选择 - 专业、友好、严格、创新"
echo "   • 多学科智能辅导 - 数学、物理、化学、编程、语言全覆盖"
echo ""
echo "🚀 系统状态：运行中"
echo "📡 端口：8087"
echo "⏰ 启动时间：$(date)"