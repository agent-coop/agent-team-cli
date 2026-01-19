import { Task, TaskStatus } from '../../models/Registry';
export interface TaskAdapter {
    syncTask(task: Task, memberId: string): Promise<void>;
    updateStatus(taskId: string, status: TaskStatus): Promise<void>;
    getTask(taskId: string): Promise<Task | null>;
    createTask(task: TaskCreateParams): Promise<string>;
    closeTask(taskId: string): Promise<void>;
}
export interface TaskCreateParams {
    title: string;
    description: string;
    priority: string;
    labels: string[];
}
export declare class NoOpTaskAdapter implements TaskAdapter {
    syncTask(): Promise<void>;
    updateStatus(): Promise<void>;
    getTask(): Promise<Task | null>;
    createTask(): Promise<string>;
    closeTask(): Promise<void>;
}
//# sourceMappingURL=interface.d.ts.map