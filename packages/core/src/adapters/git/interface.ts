/**
 * Git 操作适配器接口
 * 支持 Git、GitHub、GitLab 等多种 Git 服务
 */

export interface GitAdapter {
  /**
   * 创建 Git worktree
   */
  createWorktree(path: string, branch: string): Promise<void>;

  /**
   * 删除 Git worktree
   */
  removeWorktree(path: string): Promise<void>;

  /**
   * 列出所有 worktrees
   */
  listWorktrees(): Promise<WorktreeInfo[]>;

  /**
   * 提交更改
   */
  commit(path: string, message: string): Promise<string>;

  /**
   * 获取 worktree 状态
   */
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
