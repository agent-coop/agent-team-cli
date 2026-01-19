import { Registry, AgentMember, Task, TaskRequirements, DispatchResult } from '../models/Registry';
import { RegistryManager } from './RegistryManager';
export declare class TaskDispatcher {
    private registryManager;
    constructor(registryManager: RegistryManager);
    analyzeTask(task: Task): TaskRequirements;
    findBestMember(requirements: TaskRequirements): Promise<AgentMember | null>;
    checkDependencies(task: Task, registry: Registry): Promise<boolean>;
    dispatchBatch(tasks: Task[]): Promise<DispatchResult[]>;
    private calculateMatchScore;
    private calculateSkillMatch;
    private calculateHistoryScore;
    private getPriorityValue;
    private parseEstimatedTime;
}
//# sourceMappingURL=TaskDispatcher.d.ts.map