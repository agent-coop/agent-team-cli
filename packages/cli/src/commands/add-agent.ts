/**
 * agent-team add-agent 命令
 * 添加新的团队成员
 */

import { Command } from 'commander';
import inquirer from 'inquirer';
import chalk from 'chalk';
import ora from 'ora';
import { ConfigManager } from '../config'';
import {
  RegistryManager,
  JsonFileStorage,
  AgentMember,
  NotificationAdapter,
  ConsoleNotificationAdapter,
} from '@agent-team/core'';

export const addAgentCommand = new Command('add-agent')
  .description('Add a new agent to the team')
  .argument('[id]', 'Agent ID (e.g., alice-backend)')
  .argument('[name]', 'Agent display name')
  .argument('[type]', 'Agent type (backend/frontend/qa/sre)')
  .argument('[skills...]', 'Agent skills (space-separated)')
  .action(async (id, name, type, skills) => {
    try {
      // 如果没有提供参数，使用交互式模式
      if (!id || !name || !type) {
        const answers = await inquirer.prompt([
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
            filter: (input: string) => (input ? input.split(',').map((s) => s.trim()) : []),
          },
        ]);

        id = answers.id;
        name = answers.name;
        type = answers.type;
        skills = answers.skills;
      }

      const spinner = ora('Adding agent...').start();

      // 验证输入
      if (!/^[a-z0-9-]+$/.test(id)) {
        spinner.fail(chalk.red('Invalid agent ID. Use lowercase letters, numbers, and hyphens only.'));
        process.exit(1);
      }

      // 加载配置
      const configManager = new ConfigManager(process.cwd());
      const config = await configManager.load();

      // 创建 storage 和 manager
      const registryPath = config.adapters?.registry?.config?.path || '.claude/team/registry.json';
      const storage = new JsonFileStorage(registryPath);
      const manager = new RegistryManager(storage);
      const notification: NotificationAdapter = new ConsoleNotificationAdapter();

      // 创建成员
      const member: AgentMember = {
        name: id,
        name_display: name,
        type: type as AgentMember['type'],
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

      // 添加成员
      await manager.addMember(member);

      spinner.succeed(chalk.green(`✓ Agent added: ${id} (${name})`));

      // 显示信息
      console.log('\nAgent details:');
      console.log(`  ID: ${chalk.cyan(id)}`);
      console.log(`  Name: ${chalk.cyan(name)}`);
      console.log(`  Type: ${chalk.yellow(type)}`);
      console.log(`  Skills: ${skills.length > 0 ? skills.join(', ') : 'general'}`);
      console.log(`  Worktree: ${chalk.gray(member.worktree_path)}`);

      // 添加成员
      await manager.addMember(member);

      spinner.succeed(chalk.green(`✓ Agent added: ${id} (${name})`));

      // 显示信息
      console.log('\nAgent details:');
      console.log(`  ID: ${chalk.cyan(id)}`);
      console.log(`  Name: ${chalk.cyan(name)}`);
      console.log(`  Type: ${chalk.yellow(type)}`);
      console.log(`  Skills: ${skills.length > 0 ? skills.join(', ') : 'general'}`);
      console.log(`  Worktree: ${chalk.gray(member.worktree_path)}`);

      // 发送通知
      await notification.notify({
        type: 'agent_status_changed',
        member: { id, name },
        timestamp: new Date(),
      });

      console.log(chalk.gray('\nNext steps:'));
      console.log(chalk.gray(`  agent-team assign <task-id> to ${id}`));
    } catch (error) {
      console.error(chalk.red('Error adding agent:'), error);
      process.exit(1);
    }
  });
