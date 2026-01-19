"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NoOpTaskAdapter = void 0;
class NoOpTaskAdapter {
    async syncTask() { }
    async updateStatus() { }
    async getTask() { return null; }
    async createTask() { return ''; }
    async closeTask() { }
}
exports.NoOpTaskAdapter = NoOpTaskAdapter;
//# sourceMappingURL=interface.js.map