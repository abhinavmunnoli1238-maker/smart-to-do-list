import { FormEvent, RefObject, useState } from 'react';
import { AlertCircle, Plus } from 'lucide-react';

interface TaskFormProps {
  onAddTask: (title: string, description: string) => void;
  titleInputRef: RefObject<HTMLInputElement | null>;
}

/**
 * Interactive composer for creating new tasks with required title validation
 * and an optional multi-line description.
 */
export function TaskForm({ onAddTask, titleInputRef }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Please enter a task title before adding.');
      titleInputRef.current?.focus();
      return;
    }

    onAddTask(trimmedTitle, description);
    setTitle('');
    setDescription('');
    setError(null);
    titleInputRef.current?.focus();
  };

  return (
    <section
      aria-labelledby="create-task-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
    >
      <div className="flex items-baseline justify-between gap-4 mb-4">
        <h2
          id="create-task-heading"
          className="text-base font-semibold text-slate-900"
        >
          Add a New Task
        </h2>
        <span className="text-xs text-slate-500">Title is required</span>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-4">
          {/* Task Title Field */}
          <div>
            <label
              htmlFor="new-task-title"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Task Title
            </label>
            <input
              ref={titleInputRef}
              id="new-task-title"
              name="title"
              type="text"
              value={title}
              maxLength={140}
              onChange={(event) => {
                setTitle(event.target.value);
                if (error && event.target.value.trim()) {
                  setError(null);
                }
              }}
              placeholder="e.g., Prepare weekly project summary"
              aria-invalid={error ? 'true' : 'false'}
              aria-describedby={error ? 'new-task-title-error' : undefined}
              className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:outline-none ${
                error
                  ? 'border-red-500 bg-red-50/30 focus:border-red-600 focus:ring-2 focus:ring-red-600/15'
                  : 'border-slate-300 bg-white hover:border-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15'
              }`}
            />

            {error && (
              <p
                id="new-task-title-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </p>
            )}
          </div>

          {/* Task Description Field */}
          <div>
            <label
              htmlFor="new-task-description"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Description{' '}
              <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <textarea
              id="new-task-description"
              name="description"
              rows={2}
              value={description}
              maxLength={500}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Add helpful context, steps, or notes..."
              className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 hover:border-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none transition-colors duration-150"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-slate-500">
            Tasks are saved immediately to your browser.
          </p>
          <button
            type="submit"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            Add Task
          </button>
        </div>
      </form>
    </section>
  );
}
