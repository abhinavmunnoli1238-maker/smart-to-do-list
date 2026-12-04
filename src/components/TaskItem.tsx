import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Pencil,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { Task, ViewMode } from '../types/task';
import { formatTaskTimestamp } from '../utils/formatDate';

interface TaskItemProps {
  task: Task;
  viewMode: ViewMode;
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

/**
 * Renders an individual task in either List or Card layout.
 * Includes direct Complete/Pending toggle, Edit, and safe inline Delete actions.
 */
export function TaskItem({
  task,
  viewMode,
  onToggleComplete,
  onEdit,
  onDelete,
}: TaskItemProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const createdLabel = formatTaskTimestamp(task.createdAt);
  const wasEdited = task.updatedAt !== task.createdAt;
  const updatedLabel = formatTaskTimestamp(task.updatedAt);

  const statusText = task.completed ? 'Completed' : 'Pending';
  const statusColor = task.completed ? 'text-emerald-700' : 'text-amber-700';

  const isCard = viewMode === 'cards';

  return (
    <article
      className={`group rounded-xl border transition-colors duration-150 ${
        task.completed
          ? 'border-slate-200 bg-slate-50/75'
          : 'border-slate-200 bg-white hover:border-slate-300'
      } ${isCard ? 'flex flex-col justify-between p-5' : 'p-4 sm:p-5'}`}
    >
      <div className={isCard ? 'flex flex-col gap-3' : 'flex items-start gap-3.5'}>
        {/* Top Row (Checkbox + Title/Description) */}
        <div className="flex items-start gap-3.5 flex-1 min-w-0">
          <button
            type="button"
            onClick={() => onToggleComplete(task.id)}
            aria-label={
              task.completed
                ? `Mark "${task.title}" as pending`
                : `Mark "${task.title}" as completed`
            }
            aria-pressed={task.completed}
            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors duration-150 ${
              task.completed
                ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700 hover:border-emerald-700'
                : 'border-slate-300 bg-white text-transparent hover:border-blue-600'
            }`}
          >
            <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
          </button>

          <div className="min-w-0 flex-1">
            <h3
              className={`text-base font-semibold leading-snug break-words transition-colors ${
                task.completed
                  ? 'text-slate-500 line-through decoration-slate-400'
                  : 'text-slate-900'
              }`}
            >
              {task.title}
            </h3>

            {task.description && (
              <p
                className={`mt-1.5 text-sm leading-relaxed break-words whitespace-pre-line ${
                  task.completed ? 'text-slate-500' : 'text-slate-600'
                }`}
              >
                {task.description}
              </p>
            )}

            {/* Clean unboxed metadata separated by typographic middle dots */}
            <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 tabular-nums">
              <span className={`font-medium ${statusColor}`}>{statusText}</span>
              {createdLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Added {createdLabel}</span>
                </>
              )}
              {wasEdited && updatedLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Updated {updatedLabel}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Explicit Action Bar: Complete/Pending, Edit, Delete */}
      <div
        className={`flex flex-wrap items-center gap-2 ${
          isCard
            ? 'mt-5 pt-4 border-t border-slate-200/80 justify-between'
            : 'mt-4 pt-3.5 border-t border-slate-100 sm:pl-9 justify-between'
        }`}
      >
        <button
          type="button"
          onClick={() => onToggleComplete(task.id)}
          className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
            task.completed
              ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900'
              : 'border border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100/80'
          }`}
        >
          {task.completed ? (
            <>
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Mark Pending
            </>
          ) : (
            <>
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Complete
            </>
          )}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(task)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Edit
          </button>

          {!confirmingDelete ? (
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-700 transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Delete
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onDelete(task.id)}
                className="inline-flex min-h-9 items-center rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Confirm Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="inline-flex min-h-9 items-center rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
