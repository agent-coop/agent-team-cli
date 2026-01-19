# Adapters Development Guide

## 概述

适配器模式允许 `@agent-team/cli` 支持多种第三方服务和存储后端。

## 创建自定义适配器

### Registry Storage Adapter

```typescript
// my-registry-storage.ts
import { RegistryStorage } from '@agent-team/core';
import { Registry } from '@agent-team/core';

export class MyRegistryStorage implements RegistryStorage {
  async load(): Promise<Registry> {
    // 实现加载逻辑
  }

  async save(registry: Registry): Promise<void> {
    // 实现保存逻辑
  }

  watch(callback: (registry: Registry) => void): void {
    // 实现监听逻辑
  }

  async validate(): Promise<boolean> {
    // 实现验证逻辑
  }
}
```

### Git Adapter

```typescript
// my-git-adapter.ts
import { GitAdapter } from '@agent-team/core';

export class MyGitAdapter implements GitAdapter {
  async createWorktree(path: string, branch: string): Promise<void> {
    // 实现 worktree 创建
  }

  async removeWorktree(path: string): Promise<void> {
    // 实现 worktree 删除
  }

  async listWorktrees(): Promise<WorktreeInfo[]> {
    // 实现 worktree 列表
  }

  async commit(path: string, message: string): Promise<string> {
    // 实现提交逻辑
  }

  async getStatus(path: string): Promise<WorktreeStatus> {
    // 实现状态查询
  }
}
```

### Task Adapter

```typescript
// my-task-adapter.ts
import { TaskAdapter } from '@agent-team/core';

export class MyTaskAdapter implements TaskAdapter {
  async syncTask(task: Task, memberId: string): Promise<void> {
    // 同步任务到外部系统
  }

  async updateStatus(taskId: string, status: TaskStatus): Promise<void> {
    // 更新任务状态
  }

  async getTask(taskId: string): Promise<Task | null> {
    // 查询任务
  }

  async createTask(params: TaskCreateParams): Promise<string> {
    // 创建任务
  }

  async closeTask(taskId: string): Promise<void> {
    // 关闭任务
  }
}
```

## 使用自定义适配器

在 `.agent-team.yml` 中配置：

```yaml
adapters:
  registry:
    type: custom
    config:
      # 自定义配置
```

然后通过适配器工厂注册：

```typescript
import { AdapterFactory } from '@agent-team/core';
import { MyRegistryStorage } from './my-registry-storage';

// 注册自定义适配器
AdapterFactory.registerRegistry('custom', (config) => new MyRegistryStorage(config));
```

## 最佳实践

1. **错误处理**：始终优雅地处理错误，提供清晰的错误消息
2. **重试逻辑**：对于网络操作，实现重试机制
3. **日志记录**：使用 Pino 记录操作日志
4. **测试**：为适配器编写单元测试和集成测试
