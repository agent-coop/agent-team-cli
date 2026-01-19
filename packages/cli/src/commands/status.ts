/**
 * agent-team status 命令
 * 显示团队状态
 */

import { Command } from 'commander';
import chalk from 'chalk';
import Table from 'cli-table3';
import { ConfigManager } from '../config';
import { RegistryManager, JsonFileStorage, AgentStatus } from '@agent-team/core';

export const statusCommand = new Command('status')
  .description('Show team status')
  .option('-v, --verbose', 'Show detailed information')
  .action(async (options) => {
    try {
      const configManager = new ConfigManager(process.cwd());
      const config = await configManager.load();

      const registryPath = config.adapters?.registry?.config?.path || '.claude/team/registry.json';
      const storage = new JsonFileStorage(registryPath);
      const manager = new RegistryManager(storage);
      const registry = await manager.load();

      // 显示项目信息
      console.log(chalk.bold(`\n📊 Team Status - ${config.project.name}\n`));

      // 统计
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

      // 成员表格
      if (members.length > 0) {
        const memberTable = new Table({
          head: [chalk.cyan('Agent'), chalk.cyan('Status'), chalk.cyan('Tasks'), chalk.cyan('Commits')],
          colWidths: [25, 15, 20, 10],
        });

        members.forEach((member) => {
          const statusIcon = getStatusIcon(member.status);
          const statusText = formatStatus(member.status);
          const tasksText = member.current_tasks.length > 0 ? member.current_tasks.join(', ') : 'None';

          memberTable.push([
            `${member.name_display || member.name}\n${chalk.gray(member.type)}`,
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
        console.log(
          `Total: ${chalk.bold(stats.total)} | ${chalk.green(stats.idle + ' idle')} | ${chalk.yellow(
            stats.inProgress + ' busy'
          )} | ${chalk.blue(stats.offline + ' offline')}\n`
        );
      } else {
        console.log(chalk.yellow('No agents found.'));
        console.log(chalk.gray('Add an agent: agent-team add-agent <id> <name> <type>\n'));
      }

      // 任务统计
      if (tasks.length > 0) {
        console.log(chalk.bold('Tasks:'));
        console.log(
          `  Total: ${chalk.bold(taskStats.total)} | ${chalk.green(taskStats.done + ' done')} | ${chalk.yellow(
            taskStats.inProgress + ' in-progress'
          )} | ${chalk.gray(taskStats.pending + ' pending')}\n`
        );
      }

      // 性能指标
      if (members.length > 0) {
        const totalCompleted = members.reduce((sum, m) => sum + m.stats.tasks_completed, 0);
        const avgTime = calculateAvgTime(members);
        const completionRate = taskStats.total > 0 ? (taskStats.done / taskStats.total) * 100 : 0;

        console.log(chalk.bold('Performance:'));
        console.log(`  Completion Rate: ${chalk.bold(completionRate.toFixed(1) + '%')}`);
        console.log(`  Avg Task Time: ${chalk.bold(avgTime + 'h')}`);
        console.log(`  Total Completed: ${chalk.bold(total)}\n`);
      }
    } catch (error) {
      console.error(chalk.red('Error loading status:'), error);
      process.exit(1);
    }
  });

function getStatusIcon(status: AgentStatus): string {
  const icons = {
    idle: '🟢',
    'in-progress': '🟡',
    offline: '⚪',
  };
  return icons[status] || '❓';
}

function formatStatus(status: AgentStatus): string {
  const colors = {
    idle: chalk.green,
    'in-progress': chalk.yellow,
    offline: chalk.blue,
  };
  return colors[status] ? colors[status](status) : status;
}

function calculateAvgTime(members: any[]): number {
  const times = members
    .filter((m) => m.stats.tasks_completed > 0)
    .map((m) => parseFloat(m.stats.avg_completion_time) || 0);

  if (times.length === 0) return 0;
  return times.reduce((sum, t) => sum + t, 0) / times.length;
}
