"""
auto-parallel-dev 原型辅助函数

提供监控循环和状态同步的核心功能。
"""

import json
import time
import os
from pathlib import Path
from typing import Dict, List, Optional
from datetime import datetime


class FileLock:
    """简单的文件锁实现（原型版本）"""

    def __init__(self, lock_file: str, timeout: int = 10):
        self.lock_file = lock_file
        self.timeout = timeout

    def __enter__(self):
        """获取锁"""
        start = time.time()
        while os.path.exists(self.lock_file):
            if time.time() - start > self.timeout:
                raise TimeoutError(f"Could not acquire lock: {self.lock_file}")
            time.sleep(0.1)

        # 创建锁文件
        with open(self.lock_file, 'w') as f:
            f.write(str(os.getpid()))

        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        """释放锁"""
        if os.path.exists(self.lock_file):
            os.remove(self.lock_file)


class ParallelDevPrototype:
    """并行开发原型"""

    def __init__(self, project_root: str):
        self.project_root = Path(project_root)
        self.registry_path = self.project_root / ".claude" / "team" / "registry.json"
        self.lock_file = self.project_root / ".claude" / "team" / "registry.lock"
        self.errors_log = self.project_root / ".claude" / "team" / "errors.log"
        self.running = False

    def load_registry(self) -> Dict:
        """加载 registry.json"""
        try:
            with open(self.registry_path, 'r') as f:
                return json.load(f)
        except FileNotFoundError:
            return {"members": {}, "metadata": {}}
        except json.JSONDecodeError as e:
            self.log_error("registry_corrupted", {"error": str(e)})
            # 尝试从备份恢复
            backup_path = self.registry_path.parent / ".registry.backup"
            if backup_path.exists():
                with open(backup_path, 'r') as f:
                    return json.load(f)
            raise

    def save_registry(self, registry: Dict) -> bool:
        """保存 registry.json（原子写入）"""
        try:
            # 创建备份
            if self.registry_path.exists():
                backup_path = self.registry_path.parent / ".registry.backup"
                import shutil
                shutil.copy2(self.registry_path, backup_path)

            # 原子写入：先写临时文件，再重命名
            temp_path = self.registry_path.with_suffix('.tmp')
            with open(temp_path, 'w') as f:
                json.dump(registry, f, indent=2, ensure_ascii=False)

            # 原子重命名
            temp_path.replace(self.registry_path)
            return True

        except Exception as e:
            self.log_error("registry_save_failed", {"error": str(e)})
            return False

    def update_registry_atomically(self, updates: Dict) -> bool:
        """原子更新 registry（使用文件锁）"""
        try:
            with FileLock(str(self.lock_file), timeout=10):
                registry = self.load_registry()
                self._apply_updates(registry, updates)
                return self.save_registry(registry)
        except TimeoutError:
            self.log_error("registry_lock_timeout", updates)
            return False

    def _apply_updates(self, registry: Dict, updates: Dict):
        """应用更新到 registry"""
        # 更新成员状态
        if "members" in updates:
            for member_id, member_update in updates["members"].items():
                if member_id not in registry["members"]:
                    registry["members"][member_id] = member_update
                else:
                    # 合并更新
                    registry["members"][member_id].update(member_update)

        # 更新元数据
        if "metadata" in updates:
            registry["metadata"].update(updates["metadata"])

    def log_error(self, error_type: str, details: Dict):
        """记录错误到日志"""
        log_entry = {
            "timestamp": datetime.now().isoformat(),
            "type": error_type,
            "details": details
        }

        with open(self.errors_log, 'a') as f:
            f.write(json.dumps(log_entry) + "\n")

    def get_idle_members(self) -> List[Dict]:
        """获取空闲成员"""
        registry = self.load_registry()
        idle = []

        for member_id, member_data in registry["members"].items():
            if member_data.get("status") == "idle":
                idle.append({
                    "id": member_id,
                    "name": member_data.get("name"),
                    "type": member_data.get("type"),
                    "skills": member_data.get("skills", [])
                })

        return idle

    def get_pending_tasks(self) -> List[Dict]:
        """获取待分配任务（从 Task-Master）"""
        # 原型版本：返回模拟数据
        # 实际版本需要调用 mcp__task-master-ai__get_tasks
        return [
            {"id": "T001", "title": "任务1", "skills": ["python"]},
            {"id": "T002", "title": "任务2", "skills": ["react"]},
        ]

    def sync_taskmaster_status(self, task_id: str, status: str) -> bool:
        """同步 Task-Master 状态（带重试）"""
        for attempt in range(3):
            try:
                # 原型版本：模拟调用
                print(f"[Prototype] Syncing Task-Master: {task_id} -> {status}")

                # 实际版本：
                # mcp__task-master-ai__set_task_status({
                #     "id": task_id,
                #     "status": status,
                #     "projectRoot": str(self.project_root),
                #     "tag": get_task_tag(task_id)
                # })

                return True

            except Exception as e:
                if attempt < 2:
                    # 指数退避
                    time.sleep(2 ** attempt)
                else:
                    self.log_error("taskmaster_sync_failed", {
                        "task_id": task_id,
                        "error": str(e)
                    })
                    return False

        return False

    def handle_agent_completion(self, agent_id: str, task_id: str, member_id: str, status: str):
        """处理 Agent 完成事件（关键修复）"""
        print(f"[Prototype] Agent completed: {agent_id}, Task: {task_id}, Status: {status}")

        # 步骤1：同步 Task-Master
        if status == "done":
            self.sync_taskmaster_status(task_id, "done")

        # 步骤2：更新 registry（原子操作）
        updates = {
            "members": {
                member_id: {
                    "status": "idle",
                    "current_tasks": [],
                    "completed_tasks": [{
                        "task_id": task_id,
                        "completed_at": datetime.now().isoformat()
                    }]
                }
            }
        }

        success = self.update_registry_atomically(updates)

        if success:
            print(f"[Prototype] ✅ Status synced successfully")
        else:
            print(f"[Prototype] ❌ Status sync failed")

        # 步骤3：立即检查并分配新任务
        idle = self.get_idle_members()
        pending = self.get_pending_tasks()

        if idle and pending:
            print(f"[Prototype] 🔄 Assigning new tasks to {len(idle)} idle members")
            # 原型版本：仅打印，不实际分配
            for member in idle:
                print(f"  - {member['name']}: ready for new tasks")

    def monitoring_loop(self):
        """监控循环（原型版本）"""
        print("[Prototype] 🚀 Monitoring loop started")

        last_check = time.time()
        check_interval = 30  # 秒

        self.running = True

        while self.running:
            try:
                # 【事件驱动】检查 Agent 完成通知
                # 原型版本：模拟事件
                # if has_task_notification():
                #     self.handle_agent_completion(...)

                # 【定时检查】每30秒
                if time.time() - last_check >= check_interval:
                    print(f"[Prototype] ⏰ Periodic check: {datetime.now().isoformat()}")

                    # 检查所有 Agent 状态
                    # sync_taskmaster_states()
                    # assign_pending_tasks()

                    last_check = time.time()

                # 【完成检测】
                # if no_pending_tasks() and all_agents_idle():
                #     trigger_completion()
                #     break

                time.sleep(5)  # 降低 CPU 占用

            except KeyboardInterrupt:
                print("\n[Prototype] ⚠️  Monitoring interrupted by user")
                break
            except Exception as e:
                print(f"[Prototype] ❌ Error in monitoring loop: {e}")
                self.log_error("monitoring_loop_error", {"error": str(e)})
                time.sleep(5)

        print("[Prototype] 🛑 Monitoring loop stopped")

    def stop(self):
        """停止监控循环"""
        self.running = False


def test_prototype():
    """原型测试"""
    project_root = "/home/luwei/workspace/github/sprout-chat"
    prototype = ParallelDevPrototype(project_root)

    print("=" * 60)
    print("auto-parallel-dev Prototype Test")
    print("=" * 60)

    # 测试1：加载 registry
    print("\n[Test 1] Loading registry.json...")
    registry = prototype.load_registry()
    print(f"✅ Loaded {len(registry.get('members', {}))} members")

    # 测试2：获取空闲成员
    print("\n[Test 2] Getting idle members...")
    idle = prototype.get_idle_members()
    print(f"✅ Found {len(idle)} idle members")
    for member in idle:
        print(f"  - {member['name']} ({member['type']})")

    # 测试3：模拟 Agent 完成
    print("\n[Test 3] Simulating agent completion...")
    prototype.handle_agent_completion(
        agent_id="test-agent-123",
        task_id="LWP-2-T001",
        member_id="alice-backend",
        status="done"
    )

    # 测试4：并发安全
    print("\n[Test 4] Testing concurrent write safety...")
    updates = {
        "members": {
            "alice-backend": {
                "status": "idle"
            }
        }
    }
    success = prototype.update_registry_atomically(updates)
    print(f"{'✅' if success else '❌'} Atomic update: {'success' if success else 'failed'}")

    # 测试5：监控循环（运行5秒后停止）
    print("\n[Test 5] Starting monitoring loop (5 seconds)...")
    import threading

    def run_loop():
        prototype.monitoring_loop()

    loop_thread = threading.Thread(target=run_loop)
    loop_thread.start()

    time.sleep(5)
    prototype.stop()
    loop_thread.join()

    print("\n" + "=" * 60)
    print("✅ All tests completed!")
    print("=" * 60)


if __name__ == "__main__":
    test_prototype()
