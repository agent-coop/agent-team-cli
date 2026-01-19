#!/bin/bash
set -e

echo "🔨 Building @agent-team/cli..."

# 构建 core 包
echo "Building @agent-team/core..."
cd packages/core
pnpm build
cd ../..

# 构建 cli 包
echo "Building @agent-team/cli..."
cd packages/cli
pnpm build
cd ../..

echo "✓ Build complete!"
