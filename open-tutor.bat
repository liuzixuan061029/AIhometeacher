@echo off
chcp 65001 >nul
title AI智能家教系统

echo.
echo 🎓 正在启动AI智能家教系统...
echo.

REM 检查服务器是否已经运行
netstat -an | findstr ":8087" >nul
if %errorlevel% == 0 (
    echo ✅ 服务器已在端口8087上运行
    echo.
    echo 🌐 访问地址：
    echo 📍 主页: http://localhost:8087
    echo 🧠 智能数学家教: http://localhost:8087/smart-math-tutor.html
    echo 🎓 完整版AI家教: http://localhost:8087/final-integrated-tutor.html
    echo.
    echo 🚀 正在打开浏览器...
    
    REM 打开默认浏览器
    start http://localhost:8087
    
) else (
    echo 🔧 服务器未运行，正在启动...
    echo.
    
    REM 启动服务器
    cd /d "%~dp0"
    start /B node server.js
    
    REM 等待服务器启动
    timeout /t 3 >nul
    
    echo ✅ 服务器启动成功！
    echo.
    echo 🌐 访问地址：
    echo 📍 主页: http://localhost:8087
    echo 🧠 智能数学家教: http://localhost:8087/smart-math-tutor.html
    echo 🎓 完整版AI家教: http://localhost:8087/final-integrated-tutor.html
    echo.
    echo 🚀 正在打开浏览器...
    
    REM 打开默认浏览器
    start http://localhost:8087
)

echo.
echo 🎯 AI智能家教系统使用指南：
echo 1. 🧠 智能数学家教：自动识别问题类型，生成个性化解答
echo 2. 🎓 完整版AI家教：多模态交互，学习进度跟踪
echo 3. 🎤 语音输入：点击语音按钮，说出数学问题
echo 4. 📷 图片识别：上传、粘贴或拖拽题目图片
echo 5. 📚 学习工具：公式库、学习计划、进度统计
echo.
echo 🚀 享受智能学习体验！
echo.
pause