#!/bin/bash

echo "🎓 启动标准格式AI家教系统..."
echo "📱 正在打开浏览器..."

# 检测操作系统并使用适当的命令打开浏览器
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux
    xdg-open http://localhost:8087/standard-ai-tutor.html
elif [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    open http://localhost:8087/standard-ai-tutor.html
elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]]; then
    # Windows
    start http://localhost:8087/standard-ai-tutor.html
else
    echo "❌ 无法识别的操作系统，请手动打开浏览器访问："
    echo "http://localhost:8087/standard-ai-tutor.html"
fi

echo "✅ 标准格式AI家教系统已启动！"
echo "🌐 访问地址：http://localhost:8087/standard-ai-tutor.html"
echo ""
echo "🎯 标准格式特色："
echo "   • 🎓 一言以蔽之（核心思想）"
echo "   • 🔍 直观理解（为什么需要它）"
echo "   • 📐 公式与分步解析（它是什么）"
echo "   • 📝 一个具体例子"
echo "   • ⚠️ 关键补充（易错点提醒）"
echo ""
echo "🔧 回答标准："
echo "   • 开门见山，一句话点明核心思想"
echo "   • 提供直观理解，说明'为什么'需要这个概念"
echo "   • 分步解析，将复杂定义或公式拆解为关键部分"
echo "   • 必须配备具体、典型的例子，最好是步步推导"
echo "   • 要点明关键细节或易错点"
echo "   • 语言要精准、口语化，避免堆砌术语而不加解释"
echo ""
echo "📚 支持学科："
echo "   • 📐 数学：泰勒公式、极限、导数、积分、方程等"
echo "   • ⚛️ 物理：牛顿定律、能量守恒、电磁学等"
echo "   • 🧪 化学：化学方程式、计量分析、反应机理等"
echo "   • 💻 编程：递归算法、数据结构、代码实现等"
echo "   • 📝 语言：语法结构、时态用法、词汇记忆等"
echo ""
echo "🚀 系统状态：运行中"
echo "📡 端口：8087"
echo "⏰ 启动时间：$(date)"