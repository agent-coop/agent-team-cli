/**
 * 配置管理
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import * as yaml from 'yaml';
import { z } from 'zod';

/**
 * 配置文件 Schema
 */
export const AgentTeamConfigSchema = z.object({
  project: z.object({
    name: z.string(),
    type: z.enum(['fullstack', 'backend', 'frontend', 'microservice']).default('fullstack'),
    version: z.string().default('1.0.0'),
  }),
  team: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      type: z.enum(['backend', 'frontend', 'qa', 'sre']),
      skills: z.array(z.string()),
      enabled: z.boolean().default(true),
    })
  ).default([]),
  plugins: z.array(z.string()).default([]),
  dispatch: z.object({
    strategy: z.enum(['smart', 'round-robin', 'manual']).default('smart'),
    load_balance: z.object({
      max_parallel: z.number().default(4),
      max_tasks_per_agent: z.number().default(2),
    }),
  }).optional(),
  adapters: z.object({
    registry: z.object({
      type: z.enum(['json-file', 'sqlite', 'redis', 'remote']).default('json-file'),
      config: z.record(z.any()).default({}),
    }).default({}),
    git: z.object({
      type: z.enum(['local-git', 'github', 'gitlab']).default('local-git'),
      config: z.record(z.any()).default({}),
    }).default({}),
    task: z.object({
      type: z.enum(['none', 'taskmaster', 'github', 'linear']).default('none'),
      config: z.record(z.any()).default({}),
    }).default({}),
    notification: z.array(
      z.object({
        type: z.string(),
        enabled: z.boolean().default(false),
        config: z.record(z.any()).default({}),
      })
    ).default([{ type: 'console', enabled: true }]),
  }).optional(),
});

export type AgentTeamConfig = z.infer<typeof AgentTeamConfigSchema>;

export class ConfigManager {
  private configPath: string;
  private config?: AgentTeamConfig;

  constructor(projectRoot: string) {
    this.configPath = path.join(projectRoot, '.agent-team.yml');
  }

  async load(): Promise<AgentTeamConfig> {
    if (this.config) {
      return this.config;
    }

    try {
      const content = await fs.readFile(this.configPath, 'utf-8');
      const parsed = yaml.parse(content);
      this.config = AgentTeamConfigSchema.parse(parsed);
      return this.config;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        // 配置文件不存在，返回默认配置
        this.config = this.getDefaultConfig();
        return this.config;
      }
      throw error;
    }
  }

  async save(config: AgentTeamConfig): Promise<void> {
    const content = yaml.stringify(config);
    await fs.writeFile(this.configPath, content, 'utf-8');
    this.config = config;
  }

  private getDefaultConfig(): AgentTeamConfig {
    return {
      project: {
        name: 'my-project',
        type: 'fullstack',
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
  }
}
