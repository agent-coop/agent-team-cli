/**
 * agent-team init 命令
 * 初始化项目配置
 */

import { Command } from 'commander';
import inquirer from 'inquirer';
import chalk from 'chalk';
import ora from 'ora';
import * as fs from 'fs/promises';
import * as path from 'path';
import { ConfigManager } from '../config'';

export const initCommand = new Command('init')
  .description('Initialize agent-team configuration')
  .option('-d, --default', 'Use default configuration')
  .action(async (options) => {
    const spinner = ora('Initializing agent-team...').start();

    try {
      const configManager = new ConfigManager(process.cwd());
      let config;

      if (options.default) {
        // 使用默认配置
        config = await configManager.load();
        spinner.succeed('Using default configuration');
      } else {
        // 交互式配置
        spinner.stop();
        const answers = await inquirer.prompt([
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
            type: answers.projectType as 'fullstack' | 'backend' | 'frontend' | 'microservice',
            version: '1.0.0',
          },
          team: [],
          plugins: [],
          adapters: {
            registry: { type: 'json-file' as const, config: { path: '.claude/team/registry.json' } },
            git: { type: 'local-git' as const, config: { repoPath: '.' } },
            task: { type: 'none' as const, config: {} },
            notification: [{ type: 'console', enabled: true, config: {} }],
          },
        };

        // 保存配置
        spinner.start('Saving configuration...');
        await configManager.save(config);
      }

      // 创建目录结构
      await createDirectoryStructure();

      spinner.succeed(chalk.green('✓ Project initialized successfully!'));
      console.log('\nNext steps:');
      console.log(chalk.gray('  1. Review .agent-team.yml'));
      console.log(chalk.gray('  2. Run: agent-team add-agent <id> <name> <type> [skills...]'));
      console.log(chalk.gray('  3. Run: agent-team dispatch <task-id>'));
    } catch (error) {
      spinner.fail(chalk.red('Initialization failed'));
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
