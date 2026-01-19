# @agent-team/cli

> 🤖 可插拔的多 Agent 协作 CLI 工具

[![npm version](https://badge.fury.io/js/%40agent-team%2Fcli.svg)](https://www.npmjs.com/package/@agent-team/cli)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## 📖 简介

`@agent-team/cli` 是一个专为个人开发者设计的多 Agent 协作工具。通过插件化架构和适配器模式，支持灵活的任务分发、状态管理和第三方集成。

### 核心特性

- 🔌 **插件化架构** - 轻松扩展自定义 Agent 类型
- 🔌 **适配器模式** - 支持多种存储、Git、通知服务
- 🎯 **智能分发** - 基于技能匹配自动分配任务
- 🔄 **状态同步** - 自动管理 registry.json 和任务状态
- 🚀 **快速启动** - 一条命令初始化 Agent 团队

## 🚀 快速开始

### 安装

```bash
npm install -g @agent-team/cli
```

### 初始化项目

```bash
cd your-project
agent-team init
```

### 添加 Agent

```bash
agent-team add-agent alice-backend "Alice Chen" backend auth api
```

### 分发任务

```bash
agent-team dispatch LWP-2.2-T001
```

## 📦 文档

- [架构设计](docs/ARCHITECTURE.md)
- [适配器开发](docs/ADAPTERS.md)
- [插件开发](docs/PLUGINS.md)
- [API 文档](docs/API.md)

## 🏗️ 项目结构

```
agent-team-cli/
├── packages/
│   ├── core/          # 核心引擎
│   ├── cli/           # CLI 命令
│   └── plugins/       # 官方插件
├── docs/              # 文档
└── tests/             # 测试
```

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

[MIT](LICENSE)
