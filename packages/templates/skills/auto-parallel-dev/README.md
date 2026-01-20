# auto-parallel-dev

自动化并行开发管理 Skill - 零外部脚本版本。

**特点**：
- ✅ 零外部依赖（不需要 Python/Node.js）
- ✅ 严格边界限制（可预测、安全）
- ✅ 完全基于 Claude Code 原生工具
- ✅ 30 秒监控循环（不会频繁操作）

---

## 📦 文件结构

```
.claude/skills/auto-parallel-dev/
├── SKILL.md              # Skill 主文件（核心逻辑）
├── config.example.yml    # 配置文件示例
├── README.md             # 使用文档（本文件）
└── BOUNDARIES.md         # 边界定义文档
```

---

## 🚀 快速开始

### 1. 创建配置文件

```bash
# 复制示例配置
cp config.example.yml .parallel-team.yml

# 根据项目修改配置
vim .parallel-team.yml
```

### 2. 启动 Skill

```
/auto-parallel-dev start
```

### 3. 查看状态

```
/auto-parallel-dev status
```

### 4. 停止 Skill

```
/auto-parallel-dev stop
```

---

## 📋 配置文件格式

### 最小配置

```yaml
# .parallel-team.yml
config_version: "1.0"

team:
  members:
    - id: alice-backend
      name: Alice Chen
      type: backend
      skills: [python, fastapi]
```

### 完整配置

参见 `config.example.yml`

---

## ⚠️ 严格边界

本 Skill 遵循严格边界限制，确保可预测性。

### 文件操作边界

**✅ 仅允许操作**：
- `.claude/team/registry.json`（读写）
- `.claude/team/errors.log`（追加）

**❌ 绝对禁止**：
- 读写项目源代码
- 修改配置文件
- 创建/删除文件

### 工具使用边界

**✅ 仅允许使用**：
- `Read` 工具（读取 registry.json）
- `Edit` 工具（编辑 registry.json）
- `Task` 工具（启动开发 Agent）
- `mcp__task-master-ai__*`（Task-Master MCP）

**❌ 绝对禁止**：
- `Write` 工具
- `Bash` 工具
- 其他 MCP 工具

### 时间边界

- 监控循环间隔：≥ 30 秒
- 单次状态同步：≤ 60 秒
- Agent 启动验证：≤ 5 秒

### 职责边界

**✅ 负责**：
- 监控 Agent 状态
- 同步 Task-Master 状态
- 分配任务给空闲成员

**❌ 不负责**：
- 实际开发工作
- Git 操作
- 代码审查

详细边界定义：参见 `BOUNDARIES.md`

---

## 🎯 核心功能

### 1. 监控循环

每 30 秒执行一次：
1. 检查 Agent 完成状态
2. 同步 Task-Master 状态
3. 更新 registry.json
4. 检测空闲成员
5. 分配新任务

### 2. 状态同步（关键修复）

修复了 Agent 完成后状态同步断链问题：

```
修复前：
  Agent 完成 → [延迟] → 状态未同步 → 新任务无法分配

修复后：
  Agent 完成 → [立即同步] → 空闲成员 → 立即分配新任务
```

### 3. 错误处理

- **可自动恢复**：Task-Master 超时（重试 3 次）
- **必须停止**：registry.json 损坏、配置错误
- **仅记录**：Agent 启动失败、Gatekeeper 拒绝

---

## 📊 使用示例

### 示例 1：启动监控

```
用户: /auto-parallel-dev start

Skill: ✅ 监控循环已启动

📊 当前状态：
- 团队成员：5 人
- 待分配任务：87 个
- 监控间隔：30 秒
```

### 示例 2：自动分配

```
（后台）carol-frontend 完成 LWP-2-T079

Skill 自动执行：
  ✅ 同步 Task-Master：T079 → done
  ✅ 更新 registry：carol → idle
  ✅ 分配新任务：LWP-2-T081
  ✅ 启动 Agent：carol-frontend
```

### 示例 3：错误处理

```
（后台）Task-Master 连接超时

Skill 自动执行：
  ⚠️  检测到超时
  🔄 重试 1/3...
  🔄 重试 2/3...
  🔄 重试 3/3...
  ❌ 仍然失败，记录到 errors.log
  ✅ 继续运行
```

---

## 🔍 边界验证

使用 Skill 时，自动验证边界：

### 每次操作前检查

```
检查 1：文件路径
  ✅ 路径是 .claude/team/registry.json
  ❌ 路径是 src/（拒绝）

检查 2：工具类型
  ✅ 工具是 Read/Edit/Task
  ❌ 工具是 Write/Bash（拒绝）

检查 3：时间限制
  ✅ 距离上次检查 ≥ 30 秒
  ❌ 距离上次检查 < 30 秒（等待）

检查 4：职责范围
  ✅ 操作是监控/协调
  ❌ 操作是开发/Git（拒绝）
```

---

## 🚨 限制

**本 Skill 不适合**：
- ❌ 需要创建/删除文件
- ❌ 需要执行系统命令
- ❌ 需要操作 Git 仓库
- ❌ 需要修改项目配置

**适合的场景**：
- ✅ 监控 Agent 状态
- ✅ 同步 Task-Master 状态
- ✅ 协调任务分配
- ✅ 记录错误日志

---

## 📈 性能指标

| 指标 | 目标 | 说明 |
|------|------|------|
| 监控循环间隔 | 30 秒 | 固定间隔，不会频繁操作 |
| CPU 占用 | < 5% | 大部分时间在等待 |
| 内存占用 | < 50MB | 仅维护状态 |
| 状态同步延迟 | < 1 秒 | Agent 完成后立即同步 |

---

## 🐛 故障排查

### 问题 1：Skill 不启动

**可能原因**：
- `.parallel-team.yml` 不存在
- 配置文件格式错误

**解决方法**：
```bash
# 检查配置文件
cat .parallel-team.yml

# 验证格式
cat .parallel-team.yml | yamllint
```

### 问题 2：状态未同步

**可能原因**：
- Task-Master MCP 不可用
- registry.json 文件损坏

**解决方法**：
```bash
# 检查错误日志
tail -f .claude/team/errors.log

# 验证 registry.json
cat .claude/team/registry.json | jq .
```

### 问题 3：频繁超时

**可能原因**：
- 网络延迟
- Task-Master 响应慢

**解决方法**：
- Skill 会自动重试 3 次
- 如果仍然失败，检查网络连接

---

## 📚 相关文档

- **核心逻辑**：`SKILL.md`
- **边界定义**：`BOUNDARIES.md`
- **配置示例**：`config.example.yml`

---

## 🤝 贡献

这是 agent-team-cli 的一部分。

如有问题或建议，请提交 Issue。

---

## 📄 许可

MIT License
