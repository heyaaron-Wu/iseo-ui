export type TaskStatus = 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled';
export interface TaskSnapshot {
  readonly id: string;
  readonly label: string;
  readonly status: TaskStatus;
  readonly progress: number;
  readonly message: string;
}
export interface TaskState {
  snapshot(): readonly TaskSnapshot[];
  transition(id: string, status: TaskStatus, message?: string): void;
  setProgress(id: string, value: number): void;
  subscribe(listener: (next: readonly TaskSnapshot[]) => void): () => void;
  dispose(): void;
}
export declare function createTaskState(tasks: readonly { id: string; label: string }[]): TaskState;
export declare function mountTaskList(output: HTMLElement, state: TaskState, options?: { locale?: string }): { dispose(): void };
