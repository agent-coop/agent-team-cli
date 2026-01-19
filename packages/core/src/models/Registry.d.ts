export interface Registry {
    members: Record<string, AgentMember>;
    task_mapping: Record<string, TaskAssignment>;
    metadata: RegistryMetadata;
}
export interface AgentMember {
    name: string;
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
export interface TaskRequirements {
    skills: string[];
    priority: number;
    dependencies: string[];
    estimated_duration: number;
}
export interface DispatchResult {
    task_id: string;
    member_id: string;
    success: boolean;
    reason?: string;
}
export interface ValidationResult {
    valid: boolean;
    errors: string[];
    warnings: string[];
}
//# sourceMappingURL=Registry.d.ts.map