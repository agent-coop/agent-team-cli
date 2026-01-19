export interface GitAdapter {
    createWorktree(path: string, branch: string): Promise<void>;
    removeWorktree(path: string): Promise<void>;
    listWorktrees(): Promise<WorktreeInfo[]>;
    commit(path: string, message: string): Promise<string>;
    getStatus(path: string): Promise<WorktreeStatus>;
}
export interface WorktreeInfo {
    path: string;
    branch: string;
    commit: string;
    is_detached: boolean;
}
export interface WorktreeStatus {
    branch: string;
    ahead: number;
    behind: number;
    staged: number;
    unstaged: number;
    untracked: number;
}
//# sourceMappingURL=interface.d.ts.map