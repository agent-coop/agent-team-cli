import { z } from 'zod';
export declare const AgentTeamConfigSchema: z.ZodObject<{
    project: z.ZodObject<{
        name: z.ZodString;
        type: z.ZodDefault<z.ZodEnum<["fullstack", "backend", "frontend", "microservice"]>>;
        version: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        type: "fullstack" | "backend" | "frontend" | "microservice";
        name: string;
        version: string;
    }, {
        name: string;
        type?: "fullstack" | "backend" | "frontend" | "microservice" | undefined;
        version?: string | undefined;
    }>;
    team: z.ZodDefault<z.ZodArray<z.ZodObject<{
        id: z.ZodString;
        name: z.ZodString;
        type: z.ZodEnum<["backend", "frontend", "qa", "sre"]>;
        skills: z.ZodArray<z.ZodString, "many">;
        enabled: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        type: "backend" | "frontend" | "qa" | "sre";
        name: string;
        id: string;
        skills: string[];
        enabled: boolean;
    }, {
        type: "backend" | "frontend" | "qa" | "sre";
        name: string;
        id: string;
        skills: string[];
        enabled?: boolean | undefined;
    }>, "many">>;
    plugins: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    dispatch: z.ZodOptional<z.ZodObject<{
        strategy: z.ZodDefault<z.ZodEnum<["smart", "round-robin", "manual"]>>;
        load_balance: z.ZodObject<{
            max_parallel: z.ZodDefault<z.ZodNumber>;
            max_tasks_per_agent: z.ZodDefault<z.ZodNumber>;
        }, "strip", z.ZodTypeAny, {
            max_parallel: number;
            max_tasks_per_agent: number;
        }, {
            max_parallel?: number | undefined;
            max_tasks_per_agent?: number | undefined;
        }>;
    }, "strip", z.ZodTypeAny, {
        strategy: "smart" | "round-robin" | "manual";
        load_balance: {
            max_parallel: number;
            max_tasks_per_agent: number;
        };
    }, {
        load_balance: {
            max_parallel?: number | undefined;
            max_tasks_per_agent?: number | undefined;
        };
        strategy?: "smart" | "round-robin" | "manual" | undefined;
    }>>;
    adapters: z.ZodOptional<z.ZodObject<{
        registry: z.ZodDefault<z.ZodObject<{
            type: z.ZodDefault<z.ZodEnum<["json-file", "sqlite", "redis", "remote"]>>;
            config: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodAny>>;
        }, "strip", z.ZodTypeAny, {
            type: "json-file" | "sqlite" | "redis" | "remote";
            config: Record<string, any>;
        }, {
            type?: "json-file" | "sqlite" | "redis" | "remote" | undefined;
            config?: Record<string, any> | undefined;
        }>>;
        git: z.ZodDefault<z.ZodObject<{
            type: z.ZodDefault<z.ZodEnum<["local-git", "github", "gitlab"]>>;
            config: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodAny>>;
        }, "strip", z.ZodTypeAny, {
            type: "local-git" | "github" | "gitlab";
            config: Record<string, any>;
        }, {
            type?: "local-git" | "github" | "gitlab" | undefined;
            config?: Record<string, any> | undefined;
        }>>;
        task: z.ZodDefault<z.ZodObject<{
            type: z.ZodDefault<z.ZodEnum<["none", "taskmaster", "github", "linear"]>>;
            config: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodAny>>;
        }, "strip", z.ZodTypeAny, {
            type: "github" | "none" | "taskmaster" | "linear";
            config: Record<string, any>;
        }, {
            type?: "github" | "none" | "taskmaster" | "linear" | undefined;
            config?: Record<string, any> | undefined;
        }>>;
        notification: z.ZodDefault<z.ZodArray<z.ZodObject<{
            type: z.ZodString;
            enabled: z.ZodDefault<z.ZodBoolean>;
            config: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodAny>>;
        }, "strip", z.ZodTypeAny, {
            type: string;
            enabled: boolean;
            config: Record<string, any>;
        }, {
            type: string;
            enabled?: boolean | undefined;
            config?: Record<string, any> | undefined;
        }>, "many">>;
    }, "strip", z.ZodTypeAny, {
        registry: {
            type: "json-file" | "sqlite" | "redis" | "remote";
            config: Record<string, any>;
        };
        git: {
            type: "local-git" | "github" | "gitlab";
            config: Record<string, any>;
        };
        task: {
            type: "github" | "none" | "taskmaster" | "linear";
            config: Record<string, any>;
        };
        notification: {
            type: string;
            enabled: boolean;
            config: Record<string, any>;
        }[];
    }, {
        registry?: {
            type?: "json-file" | "sqlite" | "redis" | "remote" | undefined;
            config?: Record<string, any> | undefined;
        } | undefined;
        git?: {
            type?: "local-git" | "github" | "gitlab" | undefined;
            config?: Record<string, any> | undefined;
        } | undefined;
        task?: {
            type?: "github" | "none" | "taskmaster" | "linear" | undefined;
            config?: Record<string, any> | undefined;
        } | undefined;
        notification?: {
            type: string;
            enabled?: boolean | undefined;
            config?: Record<string, any> | undefined;
        }[] | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    project: {
        type: "fullstack" | "backend" | "frontend" | "microservice";
        name: string;
        version: string;
    };
    team: {
        type: "backend" | "frontend" | "qa" | "sre";
        name: string;
        id: string;
        skills: string[];
        enabled: boolean;
    }[];
    plugins: string[];
    dispatch?: {
        strategy: "smart" | "round-robin" | "manual";
        load_balance: {
            max_parallel: number;
            max_tasks_per_agent: number;
        };
    } | undefined;
    adapters?: {
        registry: {
            type: "json-file" | "sqlite" | "redis" | "remote";
            config: Record<string, any>;
        };
        git: {
            type: "local-git" | "github" | "gitlab";
            config: Record<string, any>;
        };
        task: {
            type: "github" | "none" | "taskmaster" | "linear";
            config: Record<string, any>;
        };
        notification: {
            type: string;
            enabled: boolean;
            config: Record<string, any>;
        }[];
    } | undefined;
}, {
    project: {
        name: string;
        type?: "fullstack" | "backend" | "frontend" | "microservice" | undefined;
        version?: string | undefined;
    };
    team?: {
        type: "backend" | "frontend" | "qa" | "sre";
        name: string;
        id: string;
        skills: string[];
        enabled?: boolean | undefined;
    }[] | undefined;
    plugins?: string[] | undefined;
    dispatch?: {
        load_balance: {
            max_parallel?: number | undefined;
            max_tasks_per_agent?: number | undefined;
        };
        strategy?: "smart" | "round-robin" | "manual" | undefined;
    } | undefined;
    adapters?: {
        registry?: {
            type?: "json-file" | "sqlite" | "redis" | "remote" | undefined;
            config?: Record<string, any> | undefined;
        } | undefined;
        git?: {
            type?: "local-git" | "github" | "gitlab" | undefined;
            config?: Record<string, any> | undefined;
        } | undefined;
        task?: {
            type?: "github" | "none" | "taskmaster" | "linear" | undefined;
            config?: Record<string, any> | undefined;
        } | undefined;
        notification?: {
            type: string;
            enabled?: boolean | undefined;
            config?: Record<string, any> | undefined;
        }[] | undefined;
    } | undefined;
}>;
export type AgentTeamConfig = z.infer<typeof AgentTeamConfigSchema>;
export declare class ConfigManager {
    private configPath;
    private config?;
    constructor(projectRoot: string);
    load(): Promise<AgentTeamConfig>;
    save(config: AgentTeamConfig): Promise<void>;
    private getDefaultConfig;
}
//# sourceMappingURL=config.d.ts.map