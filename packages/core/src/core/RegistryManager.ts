/**
 * Registry 管理器
 * 负责管理团队注册表的生命周期
 */

import { Registry, AgentMember, ValidationResult } from '../models/Registry';
import { RegistryStorage } from '../adapters/registry/interface';

export class RegistryManager {
  private storage: RegistryStorage;
  private registry?: Registry;

  constructor(storage: RegistryStorage) {
    this.storage = storage;
  }

  /**
   * 加载注册表
   */
  async load(): Promise<Registry> {
    if (!this.registry) {
      this.registry = await this.storage.load();
    }
    return this.registry;
  }

  /**
   * 保存注册表
   */
  async save(): Promise<void> {
    if (!this.registry) {
      throw new Error('Registry not loaded');
    }
    await this.storage.save(this.registry);
    this.registry.metadata.last_updated = new Date().toISOString();
  }

  /**
   * 添加成员
   */
  async addMember(member: AgentMember): Promise<void> {
    const registry = await this.load();

    if (registry.members[member.name]) {
      throw new Error(`Member ${member.name} already exists`);
    }

    registry.members[member.name] = member;
    await this.save();
  }

  /**
   * 更新成员状态
   */
  async updateStatus(memberId: string, status: AgentMember['status']): Promise<void> {
    const registry = await this.load();
    const member = registry.members[memberId];

    if (!member) {
      throw new Error(`Member ${memberId} not found`);
    }

    member.status = status;
    await this.save();
  }

  /**
   * 分配任务
   */
  async assignTask(memberId: string, taskId: string): Promise<void> {
    const registry = await this.load();
    const member = registry.members[memberId];

    if (!member) {
      throw new Error(`Member ${memberId} not found`);
    }

    member.current_tasks.push(taskId);
    registry.task_mapping[taskId] = {
      assigned_to: memberId,
      status: 'in-progress',
      started_at: new Date().toISOString(),
    };

    await this.save();
  }

  /**
   * 完成任务
   */
  async completeTask(memberId: string, taskId: string): Promise<void> {
    const registry = await this.load();
    const member = registry.members[memberId];

    if (!member) {
      throw new Error(`Member ${memberId} not found`);
    }

    // 移动任务从 current_tasks 到 completed_tasks
    member.current_tasks = member.current_tasks.filter((t) => t !== taskId);
    member.completed_tasks.push(taskId);
    member.stats.tasks_completed += 1;

    // 更新任务映射
    if (registry.task_mapping[taskId]) {
      registry.task_mapping[taskId].status = 'done';
      registry.task_mapping[taskId].completed_at = new Date().toISOString();
    }

    // 更新成员状态为空闲
    member.status = 'idle';

    await this.save();
  }

  /**
   * 获取空闲成员
   */
  async getIdleMembers(): Promise<AgentMember[]> {
    const registry = await this.load();
    return Object.values(registry.members).filter((m) => m.status === 'idle');
  }

  /**
   * 按技能查询成员
   */
  async getMembersBySkills(skills: string[]): Promise<AgentMember[]> {
    const registry = await this.load();
    return Object.values(registry.members).filter((member) =>
      skills.some((skill) => member.skills.includes(skill))
    );
  }

  /**
   * 验证注册表
   */
  async validate(): Promise<ValidationResult> {
    const registry = await this.load();
    const errors: string[] = [];
    const warnings: string[] = [];

    // 检查必需字段
    if (!registry.metadata.version) {
      errors.push('Missing metadata.version');
    }

    // 检查成员数据完整性
    for (const [id, member] of Object.entries(registry.members)) {
      if (!member.name) {
        errors.push(`Member ${id} missing name`);
      }
      if (!member.type) {
        errors.push(`Member ${id} missing type`);
      }
      if (member.skills.length === 0) {
        warnings.push(`Member ${id} has no skills`);
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
    };
  }
}
