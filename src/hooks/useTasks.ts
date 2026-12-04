import { useCallback, useEffect, useMemo, useState } from 'react';
import { Task, TaskStats } from '../types/task';

/** Browser localStorage key used to persist tasks across page reloads */
const STORAGE_KEY = 'smart_todo_list_tasks_v1';

/**
 * Generates a collision-resistant ID without external dependencies.
 */
function generateTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Initial starter tasks shown only on a user's very first visit
 * (when localStorage has never been initialized). Deleting all tasks
 * saves an empty array `[]` and displays the friendly empty state.
 */
function createStarterTasks(): Task[] {
  const now = Date.now();
  return [
    {
      id: generateTaskId(),
      title: 'Finalize quarterly roadmap milestones',
      description:
        'Confirm scope, owner assignments, and key delivery dates with design and engineering before Friday afternoon.',
      completed: false,
      createdAt: new Date(now - 1000 * 60 * 145).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 145).toISOString(),
    },
    {
      id: generateTaskId(),
      title: 'Prepare customer onboarding checklist',
      description:
        'Draft a clear 5-step welcome guide covering account setup, billing preferences, and team invitations.',
      completed: false,
      createdAt: new Date(now - 1000 * 60 * 95).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 95).toISOString(),
    },
    {
      id: generateTaskId(),
      title: 'Review mobile navigation accessibility',
      description:
        'Verify keyboard focus order, touch target sizes, and color contrast across smaller viewport breakpoints.',
      completed: true,
      createdAt: new Date(now - 1000 * 60 * 280).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 40).toISOString(),
    },
  ];
}

/**
 * Safely reads tasks from localStorage, validating structure to prevent
 * runtime crashes from corrupted storage values.
 */
function loadInitialTasks(): Task[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const starters = createStarterTasks();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(starters));
      return starters;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter((item): item is Task => {
      if (typeof item !== 'object' || item === null) return false;
      const candidate = item as Record<string, unknown>;
      return (
        typeof candidate.id === 'string' &&
        typeof candidate.title === 'string' &&
        typeof candidate.description === 'string' &&
        typeof candidate.completed === 'boolean' &&
        typeof candidate.createdAt === 'string' &&
        typeof candidate.updatedAt === 'string'
      );
    });
  } catch {
    return [];
  }
}

/**
 * Custom hook providing complete CRUD operations and localStorage persistence
 * for Smart To-Do List tasks.
 */
export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>(() => loadInitialTasks());

  // Synchronize any task mutation to browser localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Gracefully ignore storage quota or privacy-mode errors
    }
  }, [tasks]);

  /** Create a new task and prepend it to the top of the list */
  const addTask = useCallback((title: string, description: string): Task | null => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      return null;
    }

    const timestamp = new Date().toISOString();
    const newTask: Task = {
      id: generateTaskId(),
      title: trimmedTitle,
      description: description.trim(),
      completed: false,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    setTasks((prev) => [newTask, ...prev]);
    return newTask;
  }, []);

  /** Update title, description, or completion status of an existing task */
  const updateTask = useCallback(
    (
      id: string,
      updates: { title: string; description: string; completed?: boolean }
    ): boolean => {
      const trimmedTitle = updates.title.trim();
      if (!trimmedTitle) {
        return false;
      }

      const timestamp = new Date().toISOString();
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id
            ? {
                ...task,
                title: trimmedTitle,
                description: updates.description.trim(),
                completed:
                  typeof updates.completed === 'boolean'
                    ? updates.completed
                    : task.completed,
                updatedAt: timestamp,
              }
            : task
        )
      );
      return true;
    },
    []
  );

  /** Toggle a task between Pending and Completed states */
  const toggleTaskStatus = useCallback((id: string) => {
    const timestamp = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              completed: !task.completed,
              updatedAt: timestamp,
            }
          : task
      )
    );
  }, []);

  /** Permanently delete a task by ID */
  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }, []);

  /** Remove all completed tasks in one action */
  const clearCompletedTasks = useCallback(() => {
    setTasks((prev) => prev.filter((task) => !task.completed));
  }, []);

  /** Derived summary metrics for dashboard counters */
  const stats: TaskStats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((task) => task.completed).length;
    const pending = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      total,
      pending,
      completed,
      completionRate,
    };
  }, [tasks]);

  return {
    tasks,
    stats,
    addTask,
    updateTask,
    toggleTaskStatus,
    deleteTask,
    clearCompletedTasks,
  };
}
