import { Registry, AgentMember, ValidationResult } from '../models/Registry';
import { RegistryStorage } from '../adapters/registry/interface';
export declare class RegistryManager {
    private storage;
    private registry?;
    constructor(storage: RegistryStorage);
    load(): Promise<Registry>;
    save(): Promise<void>;
    addMember(member: AgentMember): Promise<void>;
    updateStatus(memberId: string, status: AgentMember['status']): Promise<void>;
    assignTask(memberId: string, taskId: string): Promise<void>;
    completeTask(memberId: string, taskId: string): Promise<void>;
    getIdleMembers(): Promise<AgentMember[]>;
    getMembersBySkills(skills: string[]): Promise<AgentMember[]>;
    validate(): Promise<ValidationResult>;
}
//# sourceMappingURL=RegistryManager.d.ts.map