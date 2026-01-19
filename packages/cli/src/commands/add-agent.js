"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.addAgentCommand = void 0;
const commander_1 = require("commander");
const inquirer_1 = __importDefault(require("inquirer"));
const chalk_1 = __importDefault(require("chalk"));
const ora_1 = __importDefault(require("ora"));
const config_1 = require("../config");
const core_1 = require("@agent-team/core");
exports.addAgentCommand = new commander_1.Command('add-agent')
    .description('Add a new agent to the team')
    .argument('[id]', 'Agent ID (e.g., alice-backend)')
    .argument('[name]', 'Agent display name')
    .argument('[type]', 'Agent type (backend/frontend/qa/sre)')
    .argument('[skills...]', 'Agent skills (space-separated)')
    .action(async (id, name, type, skills) => {
    try {
        if (!id || !name || !type) {
            const answers = await inquirer_1.default.prompt([
                { type: 'input', name: 'id', message: 'Agent ID:', default: 'alice-backend' },
                { type: 'input', name: 'name', message: 'Display name:', default: 'Alice Chen' },
                {
                    type: 'list',
                    name: 'type',
                    message: 'Agent type:',
                    choices: ['backend', 'frontend', 'qa', 'sre'],
                },
                {
                    type: 'input',
                    name: 'skills',
                    message: 'Skills (comma-separated):',
                    default: '',
                    filter: (input) => (input ? input.split(',').map((s) => s.trim()) : []),
                },
            ]);
            id = answers.id;
            name = answers.name;
            type = answers.type;
            skills = answers.skills;
        }
        const spinner = (0, ora_1.default)('Adding agent...').start();
        if (!/^[a-z0-9-]+$/.test(id)) {
            spinner.fail(chalk_1.default.red('Invalid agent ID. Use lowercase letters, numbers, and hyphens only.'));
            process.exit(1);
        }
        const configManager = new config_1.ConfigManager(process.cwd());
        const config = await configManager.load();
        const registryPath = config.adapters?.registry?.config?.path || '.claude/team/registry.json';
        const storage = new core_1.JsonFileStorage(registryPath);
        const manager = new core_1.RegistryManager(storage);
        const notification = new core_1.ConsoleNotificationAdapter();
        const member = {
            name: id,
            name_display: name,
            type: type,
            status: 'idle',
            skills: skills.length > 0 ? skills : ['general'],
            worktree_path: `.worktrees/${id}`,
            current_tasks: [],
            completed_tasks: [],
            stats: {
                total_commits: 0,
                tasks_completed: 0,
                avg_completion_time: '0h',
                created_at: new Date().toISOString(),
            },
            taskmaster_alias: id.replace(/-backend|-frontend|-qa|-sre$/, ''),
        };
        await manager.addMember(member);
        spinner.succeed(chalk_1.default.green(`✓ Agent added: ${id} (${name})`));
        console.log('\nAgent details:');
        console.log(`  ID: ${chalk_1.default.cyan(id)}`);
        console.log(`  Name: ${chalk_1.default.cyan(name)}`);
        console.log(`  Type: ${chalk_1.default.yellow(type)}`);
        console.log(`  Skills: ${skills.length > 0 ? skills.join(', ') : 'general'}`);
        console.log(`  Worktree: ${chalk_1.default.gray(member.worktree_path)}`);
        await notification.notify({
            type: 'agent_status_changed',
            member: { id, name },
            timestamp: new Date(),
        });
        console.log(chalk_1.default.gray('\nNext steps:'));
        console.log(chalk_1.default.gray(`  agent-team assign <task-id> to ${id}`));
    }
    catch (error) {
        console.error(chalk_1.default.red('Error adding agent:'), error);
        process.exit(1);
    }
});
//# sourceMappingURL=add-agent.js.map