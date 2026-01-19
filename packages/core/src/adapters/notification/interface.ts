/**
 * 通知适配器接口
 * 支持多种通知渠道：控制台、Slack、Discord、Email 等
 */

export interface NotificationAdapter {
  /**
   * 发送通知
   */
  notify(event: NotificationEvent): Promise<void>;
}

export interface NotificationEvent {
  type: 'task_assigned' | 'task_completed' | 'task_failed' | 'agent_status_changed';
  task?: {
    id: string;
    title: string;
  };
  member?: {
    id: string;
    name: string;
  };
  timestamp: Date;
  metadata?: Record<string, any>;
}

/**
 * 控制台通知适配器（默认）
 */
export class ConsoleNotificationAdapter implements NotificationAdapter {
  async notify(event: NotificationEvent): Promise<void> {
    const timestamp = event.timestamp.toISOString();
    const message = this.formatMessage(event);
    console.log(`[${timestamp}] ${message}`);
  }

  private formatMessage(event: NotificationEvent): string {
    switch (event.type) {
      case 'task_assigned':
        return `📋 Task ${event.task?.id} assigned to ${event.member?.name}`;
      case 'task_completed':
        return `✅ Task ${event.task?.id} completed by ${event.member?.name}`;
      case 'task_failed':
        return `❌ Task ${event.task?.id} failed`;
      case 'agent_status_changed':
        return `🔄 Agent ${event.member?.id} status changed`;
      default:
        return 'Unknown event';
    }
  }
}
