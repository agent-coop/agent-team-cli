#!/usr/bin/env node
/**
 * @agent-team/cli
 *
 * Main CLI entry point
 */

import { Command } from 'commander';
import chalk from 'chalk';
import { initCommand } from './commands/init';
import { addAgentCommand } from './commands/add-agent';
import { statusCommand } from './commands/status';

const program = new Command();

program
  .name('agent-team')
  .description('Multi-Agent Orchestration CLI Tool')
  .version('0.1.0');

// Register commands
program.addCommand(initCommand);
program.addCommand(addAgentCommand);
program.addCommand(statusCommand);

// Parse arguments
program.parseAsync(process.argv).catch((error) => {
  console.error(chalk.red('Error:'), error.message);
  process.exit(1);
});
