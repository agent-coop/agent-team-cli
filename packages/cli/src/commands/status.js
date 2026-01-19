"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.statusCommand = void 0;
const commander_1 = require("commander");
const chalk_1 = __importDefault(require("chalk"));
const cli_table3_1 = __importDefault(require("cli-table3"));
const config_1 = require("../config");
const core_1 = require("@agent-team/core");
exports.statusCommand = new commander_1.Command('status')
    .description('Show team status')
    .option('-v, --verbose', 'Show detailed information')
    .action(async (options) => {
    try {
        const configManager = new config_1.ConfigManager(process.cwd());
        const config = await configManager.load();
        const registryPath = config.adapters?.registry?.config?.path || '.claude/team/registry.json';
        const storage = new core_1.JsonFileStorage(registryPath);
        const manager = new core_1.RegistryManager(storage);
        const registry = await manager.load();
        console.log(chalk_1.default.bold(`\n📊 Team Status - ${config.project.name}\n`));
        const members = Object.values(registry.members);
        const stats = {
            total: members.length,
            idle: members.filter((m) => m.status === 'idle').length,
            inProgress: members.filter((m) => m.status === 'in-progress').length,
            offline: members.filter((m) => m.status === 'offline').length,
        };
        const tasks = Object.values(registry.task_mapping);
        const taskStats = {
            total: tasks.length,
            pending: tasks.filter((t) => t.status === 'pending').length,
            inProgress: tasks.filter((t) => t.status === 'in-progress').length,
            done: tasks.filter((t) => t.status === 'done').length,
        };
        if (members.length > 0) {
            const memberTable = new cli_table3_1.default({
                head: [chalk_1.default.cyan('Agent'), chalk_1.default.cyan('Status'), chalk_1.default.cyan('Tasks'), chalk_1.default.cyan('Commits')],
                colWidths: [25, 15, 20, 10],
            });
            members.forEach((member) => {
                const statusIcon = getStatusIcon(member.status);
                const statusText = formatStatus(member.status);
                const tasksText = member.current_tasks.length > 0 ? member.current_tasks.join(', ') : 'None';
                memberTable.push([
                    `${member.name_display || member.name}\n${chalk_1.default.gray(member.type)}`,
                    statusText,
                    tasksText,
                    member.stats.total_commits,
                ]);
                if (options.verbose) {
                    memberTable.push([
                        '',
                        `Skills: ${member.skills.join(', ')}`,
                        `Done: ${member.stats.tasks_completed}`,
                        `Avg: ${member.stats.avg_completion_time}`,
                    ]);
                }
            });
            console.log(memberTable.toString());
            console.log(`Total: ${chalk_1.default.bold(stats.total)} | ${chalk_1.default.green(stats.idle + ' idle')} | ${chalk_1.default.yellow(stats.inProgress + ' busy')} | ${chalk_1.default.blue(stats.offline + ' offline')}\n`);
        }
        else {
            console.log(chalk_1.default.yellow('No agents found.'));
            console.log(chalk_1.default.gray('Add an agent: agent-team add-agent <id> <name> <type>\n'));
        }
        if (tasks.length > 0) {
            console.log(chalk_1.default.bold('Tasks:'));
            console.log(`  Total: ${chalk_1.default.bold(taskStats.total)} | ${chalk_1.default.green(taskStats.done + ' done')} | ${chalk_1.default.yellow(taskStats.inProgress + ' in-progress')} | ${chalk_1.default.gray(taskStats.pending + ' pending')}\n`);
        }
        if (members.length > 0) {
            const totalCompleted = members.reduce((sum, m) => sum + m.stats.tasks_completed, 0);
            const avgTime = calculateAvgTime(members);
            const completionRate = taskStats.total > 0 ? (taskStats.done / taskStats.total) * 100 : 0;
            console.log(chalk_1.default.bold('Performance:'));
            console.log(`  Completion Rate: ${chalk_1.default.bold(completionRate.toFixed(1) + '%')}`);
            console.log(`  Avg Task Time: ${chalk_1.default.bold(avgTime + 'h')}`);
            console.log(`  Total Completed: ${chalk_1.default.bold(total)}\n`);
        }
    }
    catch (error) {
        console.error(chalk_1.default.red('Error loading status:'), error);
        process.exit(1);
    }
});
function getStatusIcon(status) {
    const icons = {
        idle: '🟢',
        'in-progress': '🟡',
        offline: '⚪',
    };
    return icons[status] || '❓';
}
function formatStatus(status) {
    const colors = {
        idle: chalk_1.default.green,
        'in-progress': chalk_1.default.yellow,
        offline: chalk_1.default.blue,
    };
    return colors[status] ? colors[status](status) : status;
}
function calculateAvgTime(members) {
    const times = members
        .filter((m) => m.stats.tasks_completed > 0)
        .map((m) => parseFloat(m.stats.avg_completion_time) || 0);
    if (times.length === 0)
        return 0;
    return times.reduce((sum, t) => sum + t, 0) / times.length;
}
//# sourceMappingURL=status.js.map