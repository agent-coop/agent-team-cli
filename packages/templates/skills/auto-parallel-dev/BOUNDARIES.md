# auto-parallel-dev 严格边界定义

本文档详细定义 auto-parallel-dev Skill 的严格边界，确保可预测性、安全性和可控性。

---

## 边界 1: 文件操作边界

### ✅ 允许操作的文件

```
.claude/team/registry.json
  - 操作：读写
  - 用途：团队状态和任务分配
  - 验证：路径必须以 ".claude/team/" 开头

.claude/team/errors.log
  - 操作：追加
  - 用途：错误日志记录
  - 验证：路径必须以 ".claude/team/" 开头

.parallel-team.yml
  - 操作：仅读取
  - 用途：团队配置
  - 验证：文件名必须是 ".parallel-team.yml"
```

### ❌ 绝对禁止操作的文件

```
项目源代码：
  - frontend/src/
  - backend/app/
  - tests/
  - 任何 .js, .ts, .py 文件

配置文件：
  - .env
  - package.json
  - pyproject.toml
  - vite.config.ts
  - 任何配置文件

Git 仓库：
  - .git/
  - .gitignore
  - 任何 Git 相关文件

其他文件：
  - README.md
  - docs/
  - 任何项目文档
```

### 边界检查实现

```
每次使用 Read/Edit 工具前：

if file_path.startswith(".claude/team/"):
    if file_path in ["registry.json", "errors.log"]:
        ✅ 允许操作
    else:
        ❌ 拒绝操作（超出边界）
elif file_path == ".parallel-team.yml":
    ✅ 允许操作（仅读取）
else:
    ❌ 拒绝操作（超出边界）
```

---

## 边界 2: 工具使用边界

### ✅ 允许使用的工具

```
Read 工具：
  用途：读取文件内容
  限制：
    - 仅读取 .claude/team/registry.json
    - 仅读取 .claude/team/errors.log
    - 仅读取 .parallel-team.yml
    - 仅读取 Agent 输出文件（/tmp/claude/*.output）

Edit 工具：
  用途：编辑文件内容
  限制：
    - 仅编辑 .claude/team/registry.json
    - 不创建新文件
    - 不删除文件

Task 工具：
  用途：启动后台开发 Agent
  限制：
    - subagent_type 必须是开发类
    - 允许：backend-dev, frontend-dev, qa
    - 禁止：任何其他类型

mcp__task-master-ai__* 工具：
  用途：Task-Master MCP 操作
  限制：
    - 仅使用 task-master-ai 相关 MCP
    - 禁止：任何其他 MCP 工具
```

### ❌ 绝对禁止使用的工具

```
Write 工具：
  理由：会创建新文件
  违反边界：文件操作边界

Bash 工具：
  理由：可能执行任意系统命令
  违反边界：职责边界（不执行系统操作）

其他 MCP 工具：
  理由：超出监控和协调范围
  违反边界：职责边界

NotebookEdit 工具：
  理由：会修改 notebook 文件
  违反边界：文件操作边界
```

### 边界检查实现

```
每次使用工具前：

if tool == "Read":
    if file_path in ALLOWED_READ_PATHS:
        ✅ 允许使用
    else:
        ❌ 拒绝使用

elif tool == "Edit":
    if file_path == ".claude/team/registry.json":
        ✅ 允许使用
    else:
        ❌ 拒绝使用

elif tool == "Task":
    if subagent_type in ["backend-dev", "frontend-dev", "qa"]:
        ✅ 允许使用
    else:
        ❌ 拒绝使用

elif tool.startswith("mcp__task-master-ai__"):
    ✅ 允许使用

else:
    ❌ 拒绝使用（超出边界）
```

---

## 边界 3: 时间边界

### 时间限制

```
监控循环间隔：
  最小：30 秒
  典型：30 秒
  最大：30 秒（固定）
  违反：任何 < 30 秒的检查

单次状态同步：
  最大：60 秒
  典型：10-20 秒
  包含：读取、计算、编辑

Agent 启动验证：
  最大：5 秒
  典型：2-3 秒
  用途：验证 Agent 真正在运行

Task-Master 重试：
  单次：10 秒超时
  总计：30 秒（3 次）
  策略：指数退避（1s, 2s, 4s）
```

### 时间边界检查

```
监控循环实现：

while not completed:
    start_time = now()

    # 执行检查（预计 < 30 秒）
    perform_check()

    # 【关键】确保总时间 ≥ 30 秒
    elapsed = now() - start_time
    if elapsed < 30:
        sleep(30 - elapsed)  # 等待剩余时间
    else:
        # 如果超过 30 秒，记录警告
        log_warning("check_took_too_long", elapsed)
```

---

## 边界 4: 职责边界

### ✅ Skill 的职责

```
监控和协调：
  ✅ 监控后台 Agent 完成状态
  ✅ 同步 Task-Master 和 registry.json 状态
  ✅ 检测空闲成员
  ✅ 分配任务给空闲成员
  ✅ 启动后台开发 Agent（通过 Task 工具）

错误记录：
  ✅ 记录无法自动恢复的错误
  ✅ 记录需要用户注意的错误
  ✅ 不尝试修复超出职责的错误
```

### ❌ Skill 不负责

```
实际开发工作：
  ❌ 编写代码
  ❌ 运行测试
  ❌ 重构代码
  ❌ 代码审查

Git 操作：
  ❌ git commit
  ❌ git push
  ❌ git merge
  ❌ 创建分支

系统操作：
  ❌ 创建 Git Worktree
  ❌ 修改系统配置
  ❌ 执行系统命令

文件操作：
  ❌ 创建项目文件
  ❌ 删除项目文件
  ❌ 修改项目配置
```

### 职责边界检查

```

当需要执行操作时：

if is_monitoring_or_coordination(operation):
    ✅ 允许执行
elif is_development_work(operation):
    # 通过 Task 工具启动开发 Agent
    launch_development_agent(operation)
elif is_git_operation(operation):
    ❌ 拒绝执行（超出职责）
else:
    ❌ 拒绝执行（超出职责）
```

---

## 边界 5: 错误处理边界

### 第 1 层：可自动恢复的错误

```
Task-Master 连接超时：
  处理：重试 3 次（指数退避）
  不停止监控：继续运行

registry.json 并发冲突：
  处理：等待 5 秒后重试
  不停止监控：继续运行

网络临时故障：
  处理：等待并重试
  不停止监控：继续运行
```

### 第 2 层：必须停止的致命错误

```
registry.json 文件损坏：
  检测：JSON 解析失败
  处理：停止监控
  通知：输出明确错误消息
  不自动恢复：需要用户手动修复

.parallel-team.yml 格式错误：
  检测：YAML 解析失败或缺少必需字段
  处理：停止监控
  通知：输出配置错误详情
  不自动恢复：需要用户手动修复

磁盘空间不足：
  检测：写入失败（磁盘满）
  处理：停止监控
  通知：输出磁盘空间警告
  不自动恢复：需要用户清理磁盘
```

### 第 3 层：仅记录的错误

```
Agent 启动失败：
  处理：记录到 errors.log
  不停止：继续运行
  不重试：跳过该任务

Gatekeeper 拒绝：
  处理：记录到 errors.log
  不停止：继续运行
  不重试：跳过该任务

任务依赖不满足：
  处理：记录到 errors.log
  不停止：继续运行
  不重试：跳过该任务

配置警告：
  处理：记录到 errors.log
  不停止：继续运行（使用默认值）
```

### 错误处理检查

```
遇到错误时：

if is_taskmaster_timeout(error):
    # 第 1 层：可自动恢复
    retry(3_times, exponential_backoff)

elif is_registry_corrupted(error):
    # 第 2 层：致命错误
    stop_monitoring()
    notify_user("registry.json 损坏")
    log_error(error)

elif is_agent_launch_failed(error):
    # 第 3 层：仅记录
    log_error(error)
    continue_monitoring()

else:
    # 未知错误：记录并继续
    log_error(error)
    continue_monitoring()
```

---

## 边界验证清单

使用 Skill 时，必须验证以下边界：

### 文件操作边界验证

```
□ 仅读取 .claude/team/registry.json
□ 仅读取 .claude/team/errors.log
□ 仅读取 .parallel-team.yml
□ 仅编辑 .claude/team/registry.json
□ 仅追加 .claude/team/errors.log
□ 不访问任何其他文件
```

### 工具使用边界验证

```
□ 仅使用 Read 工具（允许的文件）
□ 仅使用 Edit 工具（registry.json）
□ 仅使用 Task 工具（开发类 Agent）
□ 仅使用 Task-Master MCP 工具
□ 不使用 Write 工具
□ 不使用 Bash 工具
□ 不使用其他 MCP 工具
```

### 时间边界验证

```
□ 监控循环间隔 ≥ 30 秒
□ 单次状态同步 ≤ 60 秒
□ Agent 验证 ≤ 5 秒
□ Task-Master 重试 ≤ 30 秒
□ 不频繁轮询（间隔 < 30 秒）
□ 不长时间阻塞（> 60 秒）
```

### 职责边界验证

```
□ 仅监控和协调
□ 不执行开发工作
□ 不执行 Git 操作
□ 不执行代码审查
□ 不创建 Worktree
□ 不修改项目配置
```

### 错误处理边界验证

```
□ 可恢复错误自动重试
□ 严重错误停止并通知
□ 其他错误仅记录
□ 不自动修复超出职责的错误
□ 所有错误都有日志记录
```

---

## 边界违反处理

### 检测到边界违反时

```
1. 立即停止当前操作
2. 记录到 errors.log
3. 输出明确错误消息
4. 不继续执行（除非是可恢复错误）
```

### 边界违反示例

```
❌ 错误示例：尝试读取 src/main.ts

Skill 响应：
  ❌ 边界违反：文件操作边界
  文件 src/main.ts 不在允许列表中
  仅允许操作 .claude/team/ 目录下的文件

❌ 错误示例：尝试使用 Bash 工具

Skill 响应：
  ❌ 边界违反：工具使用边界
  Bash 工具不在允许列表中
  仅允许使用 Read/Edit/Task/MCP 工具

❌ 错误示例：尝试执行 git commit

Skill 响应：
  ❌ 边界违反：职责边界
  Git 操作不在 Skill 职责范围内
  请手动执行或使用开发 Agent
```

---

## 总结

严格边界确保：

1. **可预测性** - 行为明确，不会超出预期
2. **安全性** - 仅操作必要的文件
3. **可控性** - 时间限制明确
4. **可维护性** - 职责清晰，易于调试
5. **可靠性** - 错误处理分层

**核心原则**：越少越好，越简单越好，越明确越好。

---

**文档版本**: 1.0
**最后更新**: 2026-01-20
