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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigManager = exports.AgentTeamConfigSchema = void 0;
const fs = __importStar(require("fs/promises"));
const path = __importStar(require("path"));
const yaml = __importStar(require("yaml"));
const zod_1 = require("zod");
exports.AgentTeamConfigSchema = zod_1.z.object({
    project: zod_1.z.object({
        name: zod_1.z.string(),
        type: zod_1.z.enum(['fullstack', 'backend', 'frontend', 'microservice']).default('fullstack'),
        version: zod_1.z.string().default('1.0.0'),
    }),
    team: zod_1.z.array(zod_1.z.object({
        id: zod_1.z.string(),
        name: zod_1.z.string(),
        type: zod_1.z.enum(['backend', 'frontend', 'qa', 'sre']),
        skills: zod_1.z.array(zod_1.z.string()),
        enabled: zod_1.z.boolean().default(true),
    })).default([]),
    plugins: zod_1.z.array(zod_1.z.string()).default([]),
    dispatch: zod_1.z.object({
        strategy: zod_1.z.enum(['smart', 'round-robin', 'manual']).default('smart'),
        load_balance: zod_1.z.object({
            max_parallel: zod_1.z.number().default(4),
            max_tasks_per_agent: zod_1.z.number().default(2),
        }),
    }).optional(),
    adapters: zod_1.z.object({
        registry: zod_1.z.object({
            type: zod_1.z.enum(['json-file', 'sqlite', 'redis', 'remote']).default('json-file'),
            config: zod_1.z.record(zod_1.z.any()).default({}),
        }).default({}),
        git: zod_1.z.object({
            type: zod_1.z.enum(['local-git', 'github', 'gitlab']).default('local-git'),
            config: zod_1.z.record(zod_1.z.any()).default({}),
        }).default({}),
        task: zod_1.z.object({
            type: zod_1.z.enum(['none', 'taskmaster', 'github', 'linear']).default('none'),
            config: zod_1.z.record(zod_1.z.any()).default({}),
        }).default({}),
        notification: zod_1.z.array(zod_1.z.object({
            type: zod_1.z.string(),
            enabled: zod_1.z.boolean().default(false),
            config: zod_1.z.record(zod_1.z.any()).default({}),
        })).default([{ type: 'console', enabled: true }]),
    }).optional(),
});
class ConfigManager {
    configPath;
    config;
    constructor(projectRoot) {
        this.configPath = path.join(projectRoot, '.agent-team.yml');
    }
    async load() {
        if (this.config) {
            return this.config;
        }
        try {
            const content = await fs.readFile(this.configPath, 'utf-8');
            const parsed = yaml.parse(content);
            this.config = exports.AgentTeamConfigSchema.parse(parsed);
            return this.config;
        }
        catch (error) {
            if (error.code === 'ENOENT') {
                this.config = this.getDefaultConfig();
                return this.config;
            }
            throw error;
        }
    }
    async save(config) {
        const content = yaml.stringify(config);
        await fs.writeFile(this.configPath, content, 'utf-8');
        this.config = config;
    }
    getDefaultConfig() {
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
exports.ConfigManager = ConfigManager;
//# sourceMappingURL=config.js.map