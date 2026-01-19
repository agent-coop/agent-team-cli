# Quick Start Guide

## 安装

```bash
npm install -g @agent-team/cli
```

## 初始化项目

```bash
cd your-project
agent-team init
```

交互式配置会询问：
- 项目名称
- 项目类型 (fullstack/backend/frontend/microservice)
- 需要的 Agent 类型

## 添加 Agent

```bash
# 交互式添加
agent-team add-agent

# 或使用命令行参数
agent-team add-agent alice-backend "Alice Chen" backend auth api security
```

## 查看状态

```bash
agent-team status
```

输出示例：
```
📊 Team Status - my-project

┌──────────────────────┬─────────────┬──────────┬──────────┐
│ Agent                │ Status      │ Tasks    │ Commits  │
├──────────────────────┼─────────────┼──────────┼──────────┤
│ Alice Chen           │ 🟢 idle    │ None     │ 12       │
│ backend              │             │          │          │
├──────────────────────┼─────────────┼──────────┼──────────┤
│ Bob Smith            │ 🟡 busy    │ T001     │ 8        │
│ frontend             │             │          │          │
└──────────────────────┴─────────────┴──────────┴──────────┘

Total: 2 | 1 idle | 1 busy | 0 offline
```

## 配置文件

`.agent-team.yml` 示例：

```yaml
project:
  name: my-project
  type: fullstack
  version: 1.0.0

adapters:
  registry:
    type: json-file
    config:
      path: .claude/team/registry.json

  git:
    type: local-git
    config:
      repoPath: .

  task:
    type: none
    config: {}

  notification:
    - type: console
      enabled: true
```

## 下一步

- 查看 [ARCHITECTURE.md](ARCHITECTURE.md) 了解架构
- 查看 [ADAPTERS.md](ADAPTERS.md) 开发自定义适配器
- 查看示例项目
