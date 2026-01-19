"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initCommand = void 0;
const commander_1 = require("commander");
const inquirer_1 = __importDefault(require("inquirer"));
const chalk_1 = __importDefault(require("chalk"));
const ora_1 = __importDefault(require("ora"));
const fs = __importStar(require("fs/promises"));
const path = __importStar(require("path"));
const config_1 = require("../config");
exports.initCommand = new commander_1.Command('init')
    .description('Initialize agent-team configuration')
    .option('-d, --default', 'Use default configuration')
    .action(async (options) => {
    const spinner = (0, ora_1.default)('Initializing agent-team...').start();
    try {
        const configManager = new config_1.ConfigManager(process.cwd());
        let config;
        if (options.default) {
            config = await configManager.load();
            spinner.succeed('Using default configuration');
        }
        else {
            spinner.stop();
            const answers = await inquirer_1.default.prompt([
                {
                    type: 'input',
                    name: 'projectName',
                    message: 'Project name:',
                    default: path.basename(process.cwd()),
                },
                {
                    type: 'list',
                    name: 'projectType',
                    message: 'Project type:',
                    choices: ['fullstack', 'backend', 'frontend', 'microservice'],
                    default: 'fullstack',
                },
                {
                    type: 'checkbox',
                    name: 'agentTypes',
                    message: 'Select agent types:',
                    choices: [
                        { name: 'Backend Developer', value: 'backend', checked: true },
                        { name: 'Frontend Developer', value: 'frontend' },
                        { name: 'QA Engineer', value: 'qa' },
                        { name: 'SRE', value: 'sre' },
                    ],
                },
            ]);
            config = {
                project: {
                    name: answers.projectName,
                    type: answers.projectType,
                    version: '1.0.0',
                },
                team: [],
                plugins: [],
                adapters: {
                    registry: { type: 'json-file', config: { path: '.claude/team/registry.json' } },
                    git: { type: 'local-git', config: { repoPath: '.' } },
                    task: { type: 'none', config: {} },
                    notification: [{ type: 'console', enabled: true, config: {} }],
                },
            };
            spinner.start('Saving configuration...');
            await configManager.save(config);
        }
        await createDirectoryStructure();
        spinner.succeed(chalk_1.default.green('✓ Project initialized successfully!'));
        console.log('\nNext steps:');
        console.log(chalk_1.default.gray('  1. Review .agent-team.yml'));
        console.log(chalk_1.default.gray('  2. Run: agent-team add-agent <id> <name> <type> [skills...]'));
        console.log(chalk_1.default.gray('  3. Run: agent-team dispatch <task-id>'));
    }
    catch (error) {
        spinner.fail(chalk_1.default.red('Initialization failed'));
        console.error(error);
        process.exit(1);
    }
});
async function createDirectoryStructure() {
    const dirs = ['.claude/team', '.claude/team/.backups'];
    for (const dir of dirs) {
        await fs.mkdir(dir, { recursive: true });
    }
}
//# sourceMappingURL=init.js.map