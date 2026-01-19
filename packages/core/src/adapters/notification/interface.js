"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConsoleNotificationAdapter = void 0;
class ConsoleNotificationAdapter {
    async notify(event) {
        const timestamp = event.timestamp.toISOString();
        const message = this.formatMessage(event);
        console.log(`[${timestamp}] ${message}`);
    }
    formatMessage(event) {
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
exports.ConsoleNotificationAdapter = ConsoleNotificationAdapter;
//# sourceMappingURL=interface.js.map