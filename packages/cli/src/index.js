#!/usr/bin/env node
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const commander_1 = require("commander");
const chalk_1 = __importDefault(require("chalk"));
const init_1 = require("./commands/init");
const add_agent_1 = require("./commands/add-agent");
const status_1 = require("./commands/status");
const program = new commander_1.Command();
program
    .name('agent-team')
    .description('Multi-Agent Orchestration CLI Tool')
    .version('0.1.0');
program.addCommand(init_1.initCommand);
program.addCommand(add_agent_1.addAgentCommand);
program.addCommand(status_1.statusCommand);
program.parseAsync(process.argv).catch((error) => {
    console.error(chalk_1.default.red('Error:'), error.message);
    process.exit(1);
});
//# sourceMappingURL=index.js.map