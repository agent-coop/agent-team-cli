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
exports.JsonFileStorage = void 0;
const fs = __importStar(require("fs/promises"));
const path = __importStar(require("path"));
class JsonFileStorage {
    filePath;
    backupDir;
    constructor(filePath) {
        this.filePath = path.resolve(filePath);
        this.backupDir = path.join(path.dirname(this.filePath), '.backups');
    }
    async load() {
        try {
            const content = await fs.readFile(this.filePath, 'utf-8');
            return JSON.parse(content);
        }
        catch (error) {
            if (error.code === 'ENOENT') {
                return this.createEmptyRegistry();
            }
            throw error;
        }
    }
    async save(registry) {
        await this.createBackup();
        const dir = path.dirname(this.filePath);
        await fs.mkdir(dir, { recursive: true });
        const content = JSON.stringify(registry, null, 2);
        await fs.writeFile(this.filePath, content, 'utf-8');
        registry.metadata.last_updated = new Date().toISOString();
    }
    watch(callback) {
        fs.watch(this.filePath, async () => {
            const registry = await this.load();
            callback(registry);
        });
    }
    async validate() {
        try {
            await fs.access(this.filePath);
            return true;
        }
        catch {
            return false;
        }
    }
    async createBackup() {
        try {
            await fs.mkdir(this.backupDir, { recursive: true });
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const backupPath = path.join(this.backupDir, `registry-${timestamp}.json`);
            try {
                await fs.copyFile(this.filePath, backupPath);
            }
            catch {
            }
            await this.cleanupOldBackups();
        }
        catch {
        }
    }
    async cleanupOldBackups() {
        try {
            const files = await fs.readdir(this.backupDir);
            const backups = files
                .filter((f) => f.startsWith('registry-') && f.endsWith('.json'))
                .sort()
                .reverse();
            for (const backup of backups.slice(10)) {
                await fs.unlink(path.join(this.backupDir, backup));
            }
        }
        catch {
        }
    }
    createEmptyRegistry() {
        return {
            members: {},
            task_mapping: {},
            metadata: {
                version: '1.0.0',
                created_at: new Date().toISOString(),
                last_updated: new Date().toISOString(),
            },
        };
    }
}
exports.JsonFileStorage = JsonFileStorage;
//# sourceMappingURL=JsonFileStorage.js.map