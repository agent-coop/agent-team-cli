/**
 * 团队注册表数据模型
 */

export interface Registry {
  members: Record<string, AgentMember>;
  task_mapping: Record<string, TaskAssignment>;
  metadata: RegistryMetadata;
}

export interface AgentMember {
  name: string;
  name_display?: string;
  type: AgentType;
  status: AgentStatus;
  skills: string[];
  worktree_path: string;
  current_tasks: string[];
  completed_tasks: string[];
  stats: MemberStats;
  taskmaster_alias: string;
}

export type AgentType = 'backend' | 'frontend' | 'qa' | 'sre' | 'custom';

export type AgentStatus = 'idle' | 'in-progress' | 'offline';

export interface MemberStats {
  total_commits: number;
  tasks_completed: number;
  avg_completion_time: string;
  created_at: string;
}

export interface TaskAssignment {
  assigned_to: string;
  status: TaskStatus;
  started_at?: string;
  completed_at?: string;
}

export type TaskStatus = 'pending' | 'in-progress' | 'done' | 'blocked';

export interface RegistryMetadata {
  version: string;
  created_at: string;
  last_updated: string;
}

/**
 * 任务数据模型
 */
export interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  dependencies: string[];
  skills: string[];
  status: TaskStatus;
  estimated_time?: string;
}

/**
 * 任务需求分析结果
 */
export interface TaskRequirements {
  skills: string[];
  priority: number;
  dependencies: string[];
  estimated_duration: number;
}

/**
 * 分发结果
 */
export interface DispatchResult {
  task_id: string;
  member_id: string;
  success: boolean;
  reason?: string;
}

/**
 * 验证结果
 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}
