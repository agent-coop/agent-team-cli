export interface NotificationAdapter {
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
export declare class ConsoleNotificationAdapter implements NotificationAdapter {
    notify(event: NotificationEvent): Promise<void>;
    private formatMessage;
}
//# sourceMappingURL=interface.d.ts.map