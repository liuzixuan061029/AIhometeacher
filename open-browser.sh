#!/bin/bash

# AI家教系统浏览器启动脚本
# 用于在不同操作系统中打开AI家教系统

echo "🚀 正在启动AI家教系统..."
echo "📍 服务器地址: http://localhost:8000"
echo ""

# 检测操作系统并打开浏览器
case "$(uname -s)" in
    Linux*)
        if command -v xdg-open > /dev/null; then
            echo "🌐 正在Linux系统中打开浏览器..."
            xdg-open http://localhost:8000
        elif command -v gnome-open > /dev/null; then
            echo "🌐 正在Linux系统中打开浏览器..."
            gnome-open http://localhost:8000
        else
            echo "⚠️  请手动在浏览器中打开: http://localhost:8000"
        fi
        ;;
    Darwin*)
        echo "🌐 正在macOS系统中打开浏览器..."
        open http://localhost:8000
        ;;
    CYGWIN*|MINGW*|MSYS*)
        echo "🌐 正在Windows系统中打开浏览器..."
        start http://localhost:8000
        ;;
    *)
        echo "⚠️  未知操作系统，请手动在浏览器中打开: http://localhost:8000"
        ;;
esac

echo ""
echo "✅ AI家教系统已启动！"
echo "📚 功能说明："
echo "   • 实时AI对话和答疑"
echo "   • 图片和文件上传（支持base64）"
echo "   • 个性化AI角色选择"
echo "   • 学习进度看板"
echo "   • 每日学习计划表"
echo ""
echo "🎯 如果遇到问题，请检查："
echo "   • 服务器是否正常运行（端口8000）"
echo "   • 浏览器控制台是否有错误信息"
echo "   • 网络连接是否正常"