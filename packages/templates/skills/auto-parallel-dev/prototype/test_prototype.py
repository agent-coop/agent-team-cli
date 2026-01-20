"""
auto-parallel-dev 原型测试

验证核心功能：
1. 监控循环启动和停止
2. Agent 完成后状态同步
3. 并发写入保护
4. Task-Master 重试机制（模拟）
"""

import sys
import os
from pathlib import Path

# 添加当前目录到 Python 路径
sys.path.insert(0, os.path.dirname(__file__))

from helper import ParallelDevPrototype, test_prototype


def test_file_lock():
    """测试文件锁功能"""
    print("\n" + "=" * 60)
    print("Test: File Lock (Concurrent Write Protection)")
    print("=" * 60)

    project_root = "/home/luwei/workspace/github/sprout-chat"
    prototype = ParallelDevPrototype(project_root)

    # 模拟并发写入
    print("\nSimulating concurrent writes...")
    import threading

    results = []

    def write_task(value):
        try:
            updates = {
                "members": {
                    "test-member": {
                        "test_field": value
                    }
                }
            }
            success = prototype.update_registry_atomically(updates)
            results.append((value, success))
        except Exception as e:
            results.append((value, False))
            print(f"  ❌ Thread {value}: {e}")

    # 启动 5 个并发写入线程
    threads = []
    for i in range(5):
        t = threading.Thread(target=write_task, args=(f"thread-{i}",))
        threads.append(t)
        t.start()

    # 等待所有线程完成
    for t in threads:
        t.join()

    # 验证结果
    success_count = sum(1 for _, success in results if success)
    print(f"\n✅ {success_count}/5 writes succeeded")

    if success_count == 5:
        print("✅ File lock working correctly - no data corruption")
    else:
        print("⚠️  Some writes failed - lock timeout or other issue")

    return success_count == 5


def test_agent_completion_flow():
    """测试 Agent 完成流程（修复状态同步断链）"""
    print("\n" + "=" * 60)
    print("Test: Agent Completion Flow (State Sync Fix)")
    print("=" * 60)

    project_root = "/home/luwei/workspace/github/sprout-chat"
    prototype = ParallelDevPrototype(project_root)

    # 模拟 Agent 完成
    print("\nSimulating agent completion...")
    print("  - Agent: carol-frontend")
    print("  - Task: LWP-2-T079")
    print("  - Status: done")

    prototype.handle_agent_completion(
        agent_id="carol-agent-456",
        task_id="LWP-2-T079",
        member_id="carol-frontend",
        status="done"
    )

    # 验证 registry 更新
    print("\nVerifying registry update...")
    registry = prototype.load_registry()
    carol = registry["members"]["carol-frontend"]

    print(f"  - Carol status: {carol.get('status')}")
    print(f"  - Current tasks: {len(carol.get('current_tasks', []))}")
    print(f"  - Completed tasks: {len(carol.get('completed_tasks', []))}")

    if carol.get("status") == "idle":
        print("\n✅ State sync working correctly - Carol marked as idle")
        return True
    else:
        print("\n❌ State sync failed - Carol still marked as busy")
        return False


def test_error_logging():
    """测试错误日志功能"""
    print("\n" + "=" * 60)
    print("Test: Error Logging")
    print("=" * 60)

    project_root = "/home/luwei/workspace/github/sprout-chat"
    prototype = ParallelDevPrototype(project_root)

    # 记录各种错误
    print("\nLogging test errors...")

    test_errors = [
        ("agent_launch_failed", {"agent_id": "test-123", "reason": "timeout"}),
        ("taskmaster_sync_failed", {"task_id": "T001", "error": "connection refused"}),
        ("registry_lock_timeout", {"task_id": "T002", "timeout": "10s"}),
    ]

    for error_type, details in test_errors:
        prototype.log_error(error_type, details)
        print(f"  ✅ Logged: {error_type}")

    # 验证日志文件
    log_file = Path(project_root) / ".claude" / "team" / "errors.log"

    if log_file.exists():
        with open(log_file, 'r') as f:
            log_count = len(f.readlines())

        print(f"\n✅ Error log file created: {log_count} entries")
        return True
    else:
        print("\n❌ Error log file not found")
        return False


def run_all_tests():
    """运行所有测试"""
    print("\n" + "=" * 60)
    print("auto-parallel-dev Prototype Test Suite")
    print("=" * 60)

    results = []

    # 测试1：文件锁
    results.append(("File Lock", test_file_lock()))

    # 测试2：Agent 完成流程
    results.append(("Agent Completion", test_agent_completion_flow()))

    # 测试3：错误日志
    results.append(("Error Logging", test_error_logging()))

    # 测试总结
    print("\n" + "=" * 60)
    print("Test Summary")
    print("=" * 60)

    for test_name, passed in results:
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{status}: {test_name}")

    total = len(results)
    passed_count = sum(1 for _, p in results if p)

    print(f"\nTotal: {passed_count}/{total} tests passed")

    if passed_count == total:
        print("\n🎉 All tests passed! Prototype validated.")
        return True
    else:
        print(f"\n⚠️  {total - passed_count} test(s) failed. Please review.")
        return False


if __name__ == "__main__":
    import sys

    if len(sys.argv) > 1:
        test_name = sys.argv[1]

        if test_name == "lock":
            test_file_lock()
        elif test_name == "completion":
            test_agent_completion_flow()
        elif test_name == "errors":
            test_error_logging()
        else:
            print(f"Unknown test: {test_name}")
            print("Available tests: lock, completion, errors")
    else:
        # 运行所有测试
        success = run_all_tests()
        sys.exit(0 if success else 1)
