#!/bin/bash
set -e

echo "🧪 Testing @agent-team/cli..."

# 运行所有测试
pnpm test

echo "✓ All tests passed!"
