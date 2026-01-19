"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RegistryManager = void 0;
class RegistryManager {
    storage;
    registry;
    constructor(storage) {
        this.storage = storage;
    }
    async load() {
        if (!this.registry) {
            this.registry = await this.storage.load();
        }
        return this.registry;
    }
    async save() {
        if (!this.registry) {
            throw new Error('Registry not loaded');
        }
        await this.storage.save(this.registry);
        this.registry.metadata.last_updated = new Date().toISOString();
    }
    async addMember(member) {
        const registry = await this.load();
        if (registry.members[member.name]) {
            throw new Error(`Member ${member.name} already exists`);
        }
        registry.members[member.name] = member;
        await this.save();
    }
    async updateStatus(memberId, status) {
        const registry = await this.load();
        const member = registry.members[memberId];
        if (!member) {
            throw new Error(`Member ${memberId} not found`);
        }
        member.status = status;
        await this.save();
    }
    async assignTask(memberId, taskId) {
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
    async completeTask(memberId, taskId) {
        const registry = await this.load();
        const member = registry.members[memberId];
        if (!member) {
            throw new Error(`Member ${memberId} not found`);
        }
        member.current_tasks = member.current_tasks.filter((t) => t !== taskId);
        member.completed_tasks.push(taskId);
        member.stats.tasks_completed += 1;
        if (registry.task_mapping[taskId]) {
            registry.task_mapping[taskId].status = 'done';
            registry.task_mapping[taskId].completed_at = new Date().toISOString();
        }
        member.status = 'idle';
        await this.save();
    }
    async getIdleMembers() {
        const registry = await this.load();
        return Object.values(registry.members).filter((m) => m.status === 'idle');
    }
    async getMembersBySkills(skills) {
        const registry = await this.load();
        return Object.values(registry.members).filter((member) => skills.some((skill) => member.skills.includes(skill)));
    }
    async validate() {
        const registry = await this.load();
        const errors = [];
        const warnings = [];
        if (!registry.metadata.version) {
            errors.push('Missing metadata.version');
        }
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
exports.RegistryManager = RegistryManager;
//# sourceMappingURL=RegistryManager.js.map