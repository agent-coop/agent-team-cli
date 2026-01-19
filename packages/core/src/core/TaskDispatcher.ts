/**
 * 任务分发器
 * 智能匹配任务与 Agent
 */

import { Registry, AgentMember, Task, TaskRequirements, DispatchResult } from '../models/Registry';
import { RegistryManager } from './RegistryManager';

export class TaskDispatcher {
  private registryManager: RegistryManager;

  constructor(registryManager: RegistryManager) {
    this.registryManager = registryManager;
  }

  /**
   * 分析任务需求
   */
  analyzeTask(task: Task): TaskRequirements {
    return {
      skills: task.skills,
      priority: this.getPriorityValue(task.priority),
      dependencies: task.dependencies,
      estimated_duration: this.parseEstimatedTime(task.estimated_time),
    };
  }

  /**
   * 查找最佳成员
   */
  async findBestMember(requirements: TaskRequirements): Promise<AgentMember | null> {
    const idleMembers = await this.registryManager.getIdleMembers();

    if (idleMembers.length === 0) {
      return null;
    }

    // 计算每个成员的匹配分数
    const scores = await Promise.all(
      idleMembers.map(async (member) => ({
        member,
        score: await this.calculateMatchScore(member, requirements),
      }))
    );

    // 返回分数最高的成员
    const best = scores.sort((a, b) => b.score - a.score)[0];
    return best.member;
  }

  /**
   * 检测任务依赖
   */
  async checkDependencies(task: Task, registry: Registry): Promise<boolean> {
    const taskMapping = registry.task_mapping;

    for (const depId of task.dependencies) {
      const dep = taskMapping[depId];
      if (!dep || dep.status !== 'done') {
        return false;
      }
    }

    return true;
  }

  /**
   * 批量分发任务
   */
  async dispatchBatch(tasks: Task[]): Promise<DispatchResult[]> {
    const results: DispatchResult[] = [];
    const registry = await this.registryManager.load();

    for (const task of tasks) {
      // 检查依赖
      const depsOk = await this.checkDependencies(task, registry);
      if (!depsOk) {
        results.push({
          task_id: task.id,
          member_id: '',
          success: false,
          reason: 'Dependencies not met',
        });
        continue;
      }

      // 分析任务
      const requirements = this.analyzeTask(task);

      // 查找最佳成员
      const member = await this.findBestMember(requirements);

      if (!member) {
        results.push({
          task_id: task.id,
          member_id: '',
          success: false,
          reason: 'No available members',
        });
        continue;
      }

      // 分配任务
      await this.registryManager.assignTask(member.name, task.id);

      results.push({
        task_id: task.id,
        member_id: member.name,
        success: true,
      });
    }

    return results;
  }

  /**
   * 计算匹配分数
   * 技能匹配(60%) + 负载均衡(30%) + 历史表现(10%)
   */
  private async calculateMatchScore(
    member: AgentMember,
    requirements: TaskRequirements
  ): Promise<number> {
    const skillScore = this.calculateSkillMatch(member.skills, requirements.skills);
    const loadScore = member.current_tasks.length === 0 ? 1.0 : 0.5;
    const historyScore = this.calculateHistoryScore(member);

    return skillScore * 0.6 + loadScore * 0.3 + historyScore * 0.1;
  }

  /**
   * 计算技能匹配分数
   */
  private calculateSkillMatch(memberSkills: string[], requiredSkills: string[]): number {
    if (requiredSkills.length === 0) return 1.0;

    const matched = requiredSkills.filter((skill) => memberSkills.includes(skill));
    const matchRatio = matched.length / requiredSkills.length;

    // 精确匹配 1.0，部分匹配 0.7，不匹配 0.0
    if (matchRatio === 1.0) return 1.0;
    if (matchRatio > 0) return 0.7;
    return 0.0;
  }

  /**
   * 计算历史表现分数
   */
  private calculateHistoryScore(member: AgentMember): number {
    const avgTime = this.parseEstimatedTime(member.stats.avg_completion_time);
    // 平均完成时间小于 4 小时为良好表现
    return avgTime <= 4 ? 1.0 : 0.7;
  }

  /**
   * 获取优先级数值
   */
  private getPriorityValue(priority: Task['priority']): number {
    const values = { low: 1, medium: 2, high: 3, critical: 4 };
    return values[priority];
  }

  /**
   * 解析预估时间
   */
  private parseEstimatedTime(time?: string): number {
    if (!time) return 2; // 默认 2 小时

    const match = time.match(/(\d+(?:\.\d+)?)\s*(h|hour|hours)/i);
    if (match) {
      return parseFloat(match[1]);
    }

    return 2;
  }
}
