import { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  LayoutList,
  Trash2,
  X,
} from 'lucide-react';
import { TaskFilter, TaskStats } from '../types/task';

interface SidebarProps {
  activeFilter: TaskFilter;
  onSelectFilter: (filter: TaskFilter) => void;
  stats: TaskStats;
  onClearCompleted: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: TaskFilter;
  label: string;
  count: number;
  icon: typeof LayoutList;
}

/**
 * Primary workspace navigation sidebar.
 * Renders fixed on desktop (lg+) and as an accessible slide-over drawer on mobile.
 */
export function Sidebar({
  activeFilter,
  onSelectFilter,
  stats,
  onClearCompleted,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  const navItems: NavItem[] = [
    { id: 'all', label: 'All Tasks', count: stats.total, icon: LayoutList },
    { id: 'pending', label: 'Pending Tasks', count: stats.pending, icon: Circle },
    {
      id: 'completed',
      label: 'Completed Tasks',
      count: stats.completed,
      icon: CheckCircle2,
    },
  ];

  const handleSelect = (filter: TaskFilter) => {
    onSelectFilter(filter);
    onCloseMobile();
  };

  const handleClearCompleted = () => {
    onClearCompleted();
    setConfirmClear(false);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      {/* Brand Mark */}
      <div className="flex h-16 items-center justify-between px-6 border-b border-slate-200">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-blue-600 text-white"
            aria-hidden="true"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M3.25 8.5L6.25 11.5L12.75 4.75"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="font-[var(--font-display)] text-base font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
            Smart To-Do List
          </span>
        </div>

        {/* Mobile drawer close control */}
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary Filter Views */}
      <nav aria-label="Task views" className="flex-1 px-4 py-6">
        <p className="px-2.5 pb-2.5 text-xs font-medium text-slate-500">
          Views
        </p>
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeFilter === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5 whitespace-nowrap">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-blue-600' : 'text-slate-400'
                      }`}
                    />
                    {item.label}
                  </span>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isActive ? 'font-semibold text-blue-700' : 'text-slate-500'
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Progress Overview */}
        <div className="mt-8 pt-6 border-t border-slate-200 px-2.5">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium text-slate-600">
              Completion Progress
            </span>
            <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
              {stats.completionRate}%
            </span>
          </div>

          <div
            className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuenow={stats.completionRate}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Overall task completion percentage"
          >
            <div
              className="h-full rounded-full bg-emerald-600 transition-transform duration-200 origin-left"
              style={{
                transform: `scaleX(${stats.completionRate / 100})`,
              }}
            />
          </div>

          <p className="mt-2.5 text-xs text-slate-500 tabular-nums">
            {stats.completed} of {stats.total}{' '}
            {stats.total === 1 ? 'task' : 'tasks'} completed
          </p>
        </div>
      </nav>

      {/* Footer Actions & Persistence Notice */}
      <div className="border-t border-slate-200 px-5 py-4 space-y-3">
        {stats.completed > 0 && (
          <div>
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-red-700 hover:border-red-200 transition-colors whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5 shrink-0" />
                Clear Completed ({stats.completed})
              </button>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-slate-600">
                  Remove {stats.completed} completed{' '}
                  {stats.completed === 1 ? 'task' : 'tasks'}?
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleClearCompleted}
                    className="flex-1 rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 transition-colors whitespace-nowrap"
                  >
                    Remove
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="flex-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <p className="text-xs text-slate-500">
          Saved automatically in browser storage
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over navigation drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw]">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
