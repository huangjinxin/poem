#!/bin/bash

# 大黄的小窝 - 启动脚本

echo "🌟 启动大黄的小窝..."

# 检查是否已安装依赖
if [ ! -d "node_modules" ]; then
    echo "📦 首次运行，正在安装依赖..."
    npm install
fi

# 启动服务器
echo "🚀 启动服务器..."
npm start