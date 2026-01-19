/**
 * Registry 存储适配器接口
 * 定义统一的注册表存储接口，支持多种存储后端
 */

import { Registry } from '../../models/Registry';

export interface RegistryStorage {
  /**
   * 加载注册表
   */
  load(): Promise<Registry>;

  /**
   * 保存注册表
   */
  save(registry: Registry): Promise<void>;

  /**
   * 监听注册表变更
   */
  watch(callback: (registry: Registry) => void): void;

  /**
   * 验证存储连接
   */
  validate(): Promise<boolean>;
}

/**
 * Registry 存储配置
 */
export interface RegistryStorageConfig {
  type: 'json-file' | 'sqlite' | 'redis' | 'remote';
  config: Record<string, any>;
}
