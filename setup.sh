#!/bin/bash

# AI Home Teacher 项目设置脚本
echo "🚀 开始设置 AI Home Teacher 项目..."

# 检查 Node.js 和 npm
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ npm 未安装，请先安装 npm"
    exit 1
fi

echo "✅ Node.js 和 npm 已安装"

# 检查 MongoDB
if ! command -v mongod &> /dev/null; then
    echo "⚠️  MongoDB 未安装，请确保 MongoDB 已安装并运行"
    echo "   安装指南: https://docs.mongodb.com/manual/installation/"
fi

# 检查 Redis
if ! command -v redis-server &> /dev/null; then
    echo "⚠️  Redis 未安装，请确保 Redis 已安装并运行"
    echo "   安装指南: https://redis.io/download"
fi

# 安装后端依赖
echo "📦 安装后端依赖..."
cd backend
npm install

# 复制环境配置文件
if [ ! -f .env ]; then
    cp .env.example .env
    echo "📝 已创建后端环境配置文件 (.env)"
    echo "   请编辑 .env 文件并配置必要的环境变量"
fi

# 返回项目根目录
cd ..

# 安装前端依赖
echo "📦 安装前端依赖..."
cd frontend
npm install

# 复制环境配置文件
if [ ! -f .env ]; then
    cp .env.example .env
    echo "📝 已创建前端环境配置文件 (.env)"
    echo "   请编辑 .env 文件并配置必要的环境变量"
fi

# 返回项目根目录
cd ..

# 创建必要的目录
echo "📁 创建必要的目录..."
mkdir -p backend/logs
mkdir -p backend/uploads
mkdir -p frontend/public/uploads

# 设置权限
chmod +x scripts/*.sh

echo ""
echo "🎉 项目设置完成！"
echo ""
echo "📋 下一步操作："
echo "1. 编辑 backend/.env 文件，配置数据库连接和 API 密钥"
echo "2. 编辑 frontend/.env 文件，配置 API 地址"
echo "3. 启动 MongoDB 和 Redis 服务"
echo "4. 运行 'npm run dev' 启动开发服务器"
echo ""
echo "🔧 开发命令："
echo "   启动后端: cd backend && npm run dev"
echo "   启动前端: cd frontend && npm start"
echo "   同时启动: npm run dev:all"
echo ""
echo "📚 更多信息请查看 README.md 文件"