/**
 * JSON 文件存储适配器
 * 默认的注册表存储实现
 */

import * as fs from 'fs/promises';
import * as fsSync from 'fs';
import * as path from 'path';
import { Registry } from '../../models/Registry';
import { RegistryStorage } from './interface';

export class JsonFileStorage implements RegistryStorage {
  private filePath: string;
  private backupDir: string;

  constructor(filePath: string) {
    this.filePath = path.resolve(filePath);
    this.backupDir = path.join(path.dirname(this.filePath), '.backups');
  }

  async load(): Promise<Registry> {
    try {
      const content = await fs.readFile(this.filePath, 'utf-8');
      return JSON.parse(content);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        // 文件不存在，返回空注册表
        return this.createEmptyRegistry();
      }
      throw error;
    }
  }

  async save(registry: Registry): Promise<void> {
    // 创建备份
    await this.createBackup();

    // 确保目录存在
    const dir = path.dirname(this.filePath);
    await fs.mkdir(dir, { recursive: true });

    // 写入文件
    const content = JSON.stringify(registry, null, 2);
    await fs.writeFile(this.filePath, content, 'utf-8');

    // 更新时间戳
    registry.metadata.last_updated = new Date().toISOString();
  }

  watch(callback: (registry: Registry) => void): void {
    fsSync.watchFile(this.filePath, { interval: 1000 }, async () => {
      try {
        const registry = await this.load();
        callback(registry);
      } catch (error) {
        // Ignore errors during watch
      }
    });
  }

  async validate(): Promise<boolean> {
    try {
      await fs.access(this.filePath);
      return true;
    } catch {
      return false;
    }
  }

  private async createBackup(): Promise<void> {
    try {
      await fs.mkdir(this.backupDir, { recursive: true });
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupPath = path.join(this.backupDir, `registry-${timestamp}.json`);

      // 检查源文件是否存在
      try {
        await fs.copyFile(this.filePath, backupPath);
      } catch {
        // 源文件不存在，跳过备份
      }

      // 清理旧备份（保留最近 10 个）
      await this.cleanupOldBackups();
    } catch {
      // 备份失败不影响主流程
    }
  }

  private async cleanupOldBackups(): Promise<void> {
    try {
      const files = await fs.readdir(this.backupDir);
      const backups = files
        .filter((f) => f.startsWith('registry-') && f.endsWith('.json'))
        .sort()
        .reverse();

      // 删除超过 10 个的旧备份
      for (const backup of backups.slice(10)) {
        await fs.unlink(path.join(this.backupDir, backup));
      }
    } catch {
      // 清理失败不影响主流程
    }
  }

  private createEmptyRegistry(): Registry {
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
