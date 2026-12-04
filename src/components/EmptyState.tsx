import { Plus, RotateCcw } from 'lucide-react';
import { TaskFilter } from '../types/task';

interface EmptyStateProps {
  totalTasks: number;
  activeFilter: TaskFilter;
  searchQuery: string;
  onFocusAddForm: () => void;
  onResetFilters: () => void;
}

/**
 * Displays a friendly, helpful message whenever there are no tasks overall
 * or when the current filter/search yields zero matching tasks.
 */
export function EmptyState({
  totalTasks,
  activeFilter,
  searchQuery,
  onFocusAddForm,
  onResetFilters,
}: EmptyStateProps) {
  const hasSearch = searchQuery.trim().length > 0;

  let heading = 'Your task list is clear';
  let body =
    'Add your first task above with a title and optional notes to start organizing your day.';
  let showReset = false;

  if (totalTasks > 0 && hasSearch) {
    heading = 'No matching tasks found';
    body = `We couldn’t find any tasks matching "${searchQuery.trim()}". Try a different keyword or reset your filters.`;
    showReset = true;
  } else if (totalTasks > 0 && activeFilter === 'pending') {
    heading = 'All caught up — no pending tasks';
    body =
      'Every task on your list is complete. Add a new task or review your completed items.';
    showReset = true;
  } else if (totalTasks > 0 && activeFilter === 'completed') {
    heading = 'No completed tasks yet';
    body =
      'Mark any pending task as complete and it will appear here to track your progress.';
    showReset = true;
  }

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      {/* Minimalist geometric checklist illustration */}
      <div
        className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500"
        aria-hidden="true"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="4"
            y="4"
            width="16"
            height="16"
            rx="3"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path
            d="M8.5 12.25L10.75 14.5L15.75 9.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <h3 className="text-base font-semibold text-slate-900">{heading}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-600">
        {body}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {showReset ? (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            Show All Tasks
          </button>
        ) : (
          <button
            type="button"
            onClick={onFocusAddForm}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            Add Your First Task
          </button>
        )}
      </div>
    </div>
  );
}
