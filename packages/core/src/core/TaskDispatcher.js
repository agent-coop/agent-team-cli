"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskDispatcher = void 0;
class TaskDispatcher {
    registryManager;
    constructor(registryManager) {
        this.registryManager = registryManager;
    }
    analyzeTask(task) {
        return {
            skills: task.skills,
            priority: this.getPriorityValue(task.priority),
            dependencies: task.dependencies,
            estimated_duration: this.parseEstimatedTime(task.estimated_time),
        };
    }
    async findBestMember(requirements) {
        const idleMembers = await this.registryManager.getIdleMembers();
        if (idleMembers.length === 0) {
            return null;
        }
        const scores = await Promise.all(idleMembers.map(async (member) => ({
            member,
            score: await this.calculateMatchScore(member, requirements),
        })));
        const best = scores.sort((a, b) => b.score - a.score)[0];
        return best.member;
    }
    async checkDependencies(task, registry) {
        const taskMapping = registry.task_mapping;
        for (const depId of task.dependencies) {
            const dep = taskMapping[depId];
            if (!dep || dep.status !== 'done') {
                return false;
            }
        }
        return true;
    }
    async dispatchBatch(tasks) {
        const results = [];
        const registry = await this.registryManager.load();
        for (const task of tasks) {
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
            const requirements = this.analyzeTask(task);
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
            await this.registryManager.assignTask(member.name, task.id);
            results.push({
                task_id: task.id,
                member_id: member.name,
                success: true,
            });
        }
        return results;
    }
    async calculateMatchScore(member, requirements) {
        const skillScore = this.calculateSkillMatch(member.skills, requirements.skills);
        const loadScore = member.current_tasks.length === 0 ? 1.0 : 0.5;
        const historyScore = this.calculateHistoryScore(member);
        return skillScore * 0.6 + loadScore * 0.3 + historyScore * 0.1;
    }
    calculateSkillMatch(memberSkills, requiredSkills) {
        if (requiredSkills.length === 0)
            return 1.0;
        const matched = requiredSkills.filter((skill) => memberSkills.includes(skill));
        const matchRatio = matched.length / requiredSkills.length;
        if (matchRatio === 1.0)
            return 1.0;
        if (matchRatio > 0)
            return 0.7;
        return 0.0;
    }
    calculateHistoryScore(member) {
        const avgTime = this.parseEstimatedTime(member.stats.avg_completion_time);
        return avgTime <= 4 ? 1.0 : 0.7;
    }
    getPriorityValue(priority) {
        const values = { low: 1, medium: 2, high: 3, critical: 4 };
        return values[priority];
    }
    parseEstimatedTime(time) {
        if (!time)
            return 2;
        const match = time.match(/(\d+(?:\.\d+)?)\s*(h|hour|hours)/i);
        if (match) {
            return parseFloat(match[1]);
        }
        return 2;
    }
}
exports.TaskDispatcher = TaskDispatcher;
//# sourceMappingURL=TaskDispatcher.js.map