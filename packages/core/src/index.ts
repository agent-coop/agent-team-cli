/**
 * @agent-team/core
 *
 * Core engine for multi-agent orchestration
 */

// Models
export * from './models/Registry';

// Core
export { RegistryManager } from './core/RegistryManager';
export { TaskDispatcher } from './core/TaskDispatcher';

// Adapters - Registry
export { RegistryStorage } from './adapters/registry/interface';
export { JsonFileStorage } from './adapters/registry/JsonFileStorage';

// Adapters - Git
export { GitAdapter } from './adapters/git/interface';

// Adapters - Task
export { TaskAdapter, NoOpTaskAdapter } from './adapters/task/interface';

// Adapters - Notification
export { NotificationAdapter, ConsoleNotificationAdapter } from './adapters/notification/interface';
