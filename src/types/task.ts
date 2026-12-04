/**
 * Core data models for Smart To-Do List.
 */

export interface Task {
  /** Unique identifier generated when a task is created */
  id: string;
  /** Short, required headline describing the task */
  title: string;
  /** Optional extended notes or acceptance criteria */
  description: string;
  /** Completion status: true = Completed, false = Pending */
  completed: boolean;
  /** ISO timestamp of initial creation */
  createdAt: string;
  /** ISO timestamp of most recent edit or status toggle */
  updatedAt: string;
}

/** Supported filter views for the task collection */
export type TaskFilter = 'all' | 'pending' | 'completed';

/** Layout display mode for tasks */
export type ViewMode = 'list' | 'cards';

/** Aggregate statistics derived from the task list */
export interface TaskStats {
  total: number;
  pending: number;
  completed: number;
  completionRate: number;
}
