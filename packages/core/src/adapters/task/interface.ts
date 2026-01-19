/**
 * 任务管理适配器接口
 * 支持多种任务管理工具：Taskmaster、GitHub Issues、Jira、Linear 等
 */

import { Task, TaskStatus } from '../../models/Registry';

export interface TaskAdapter {
  /**
   * 同步任务到外部系统
   */
  syncTask(task: Task, memberId: string): Promise<void>;

  /**
   * 更新任务状态
   */
  updateStatus(taskId: string, status: TaskStatus): Promise<void>;

  /**
   * 查询任务
   */
  getTask(taskId: string): Promise<Task | null>;

  /**
   * 创建任务
   */
  createTask(task: TaskCreateParams): Promise<string>;

  /**
   * 关闭任务
   */
  closeTask(taskId: string): Promise<void>;
}

export interface TaskCreateParams {
  title: string;
  description: string;
  priority: string;
  labels: string[];
}

/**
 * 无操作适配器（不使用外部任务管理）
 */
export class NoOpTaskAdapter implements TaskAdapter {
  async syncTask(): Promise<void> {}
  async updateStatus(): Promise<void> {}
  async getTask(): Promise<Task | null> { return null; }
  async createTask(): Promise<string> { return ''; }
  async closeTask(): Promise<void> {}
}
