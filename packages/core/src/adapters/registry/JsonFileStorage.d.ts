import { Registry } from '../../models/Registry';
import { RegistryStorage } from './interface';
export declare class JsonFileStorage implements RegistryStorage {
    private filePath;
    private backupDir;
    constructor(filePath: string);
    load(): Promise<Registry>;
    save(registry: Registry): Promise<void>;
    watch(callback: (registry: Registry) => void): void;
    validate(): Promise<boolean>;
    private createBackup;
    private cleanupOldBackups;
    private createEmptyRegistry;
}
//# sourceMappingURL=JsonFileStorage.d.ts.map