import { Registry } from '../../models/Registry';
export interface RegistryStorage {
    load(): Promise<Registry>;
    save(registry: Registry): Promise<void>;
    watch(callback: (registry: Registry) => void): void;
    validate(): Promise<boolean>;
}
export interface RegistryStorageConfig {
    type: 'json-file' | 'sqlite' | 'redis' | 'remote';
    config: Record<string, any>;
}
//# sourceMappingURL=interface.d.ts.map