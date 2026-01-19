# Architecture

## 项目架构

```
┌─────────────────────────────────────────────────┐
│              用户项目                           │
│  .agent-team.yml  ←  项目配置                   │
│  .claude/team/    ←  运行时状态                 │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│         @agent-team/cli (Core)                  │
│  ┌────────────────────────────────────────┐    │
│  │  CLI Layer (Commander.js)              │    │
│  │  ├─ init                               │    │
│  │  ├─ add-agent                          │    │
│  │  ├─ dispatch                           │    │
│  │  └─ status                             │    │
│  └────────────────────────────────────────┘    │
│  ┌────────────────────────────────────────┐    │
│  │  Core Engine                           │    │
│  │  ├─ RegistryManager (JSON 管理)        │    │
│  │  ├─ TaskDispatcher (任务分发)          │    │
│  │  └─ PluginSystem (插件加载器)          │    │
│  └────────────────────────────────────────┘    │
└────────────────┬────────────────────────────────┘
                 │
        ┌────────┴─────────┐
        ▼                  ▼
┌──────────────┐    ┌──────────────┐
│ 官方插件      │    │ 用户插件      │
│ @agent-team/ │    │ my-custom/   │
│ plugin-*     │    │              │
└──────────────┘    └──────────────┘
```

## 适配器系统

### Registry Storage

存储团队成员和任务映射数据。

支持的实现：
- `JsonFileStorage` - JSON 文件存储（默认）
- `SqliteStorage` - SQLite 数据库
- `RedisStorage` - Redis 缓存
- `RemoteStorage` - 远程配置服务

### Git Adapter

管理 Git Worktree 生命周期。

支持的实现：
- `LocalGitAdapter` - 本地 Git（默认）
- `GitHubGitAdapter` - GitHub API
- `GitLabAdapter` - GitLab API

### Task Adapter

集成外部任务管理工具。

支持的实现：
- `NoOpTaskAdapter` - 不使用外部工具（默认）
- `TaskmasterAdapter` - Taskmaster AI
- `GitHubAdapter` - GitHub Issues
- `LinearAdapter` - Linear
- `JiraAdapter` - Jira

### Notification Adapter

发送任务状态通知。

支持的实现：
- `ConsoleNotificationAdapter` - 控制台输出（默认）
- `SlackNotificationAdapter` - Slack Webhook
- `DiscordNotificationAdapter` - Discord Webhook
- `EmailNotificationAdapter` - SMTP 邮件

## 核心组件

### RegistryManager

管理团队注册表的生命周期：

```typescript
const manager = new RegistryManager(storage);

await manager.addMember(member);
await manager.assignTask(memberId, taskId);
await manager.completeTask(memberId, taskId);
const idleMembers = await manager.getIdleMembers();
```

### TaskDispatcher

智能任务分发：

```typescript
const dispatcher = new TaskDispatcher(manager);

const requirements = dispatcher.analyzeTask(task);
const bestMember = await dispatcher.findBestMember(requirements);
const results = await dispatcher.dispatchBatch(tasks);
```

## 数据流

### 任务分发流程

```
用户提交任务
    ↓
TaskDispatcher.analyzeTask()
    ↓
检查依赖 (checkDependencies)
    ↓
查找最佳成员 (findBestMember)
    ↓
RegistryManager.assignTask()
    ↓
创建 Worktree
    ↓
同步到外部任务系统
    ↓
发送通知
```

## 插件开发

详见 [PLUGINS.md](PLUGINS.md)
