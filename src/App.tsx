/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutGrid,
  List,
  Menu,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { EditTaskModal } from './components/EditTaskModal';
import { EmptyState } from './components/EmptyState';
import { Sidebar } from './components/Sidebar';
import { StatsStrip } from './components/StatsStrip';
import { TaskForm } from './components/TaskForm';
import { TaskItem } from './components/TaskItem';
import { useTasks } from './hooks/useTasks';
import { Task, TaskFilter, ViewMode } from './types/task';
import { formatTodayLabel } from './utils/formatDate';

const FILTER_LABELS: Record<TaskFilter, string> = {
  all: 'All Tasks',
  pending: 'Pending Tasks',
  completed: 'Completed Tasks',
};

export default function App() {
  const {
    tasks,
    stats,
    addTask,
    updateTask,
    toggleTaskStatus,
    deleteTask,
    clearCompletedTasks,
  } = useTasks();

  const [activeFilter, setActiveFilter] = useState<TaskFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const titleInputRef = useRef<HTMLInputElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const todayLabel = useMemo(() => formatTodayLabel(), []);

  /** Show a brief, unobtrusive feedback banner after task actions */
  const showNotice = (message: string) => {
    setNotice(message);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
      noticeTimerRef.current = null;
    }, 2800);
  };

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  /** Focus the search input when pressing '/' outside form fields */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      const tagName = target?.tagName;
      if (
        tagName === 'INPUT' ||
        tagName === 'TEXTAREA' ||
        target?.isContentEditable
      ) {
        return;
      }
      event.preventDefault();
      searchInputRef.current?.focus();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  /** Scroll to and focus the task creation input */
  const focusAddForm = () => {
    titleInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 150);
  };

  /** Filter and search tasks dynamically */
  const visibleTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tasks.filter((task) => {
      if (activeFilter === 'pending' && task.completed) return false;
      if (activeFilter === 'completed' && !task.completed) return false;

      if (query) {
        const matchesTitle = task.title.toLowerCase().includes(query);
        const matchesDesc = task.description.toLowerCase().includes(query);
        return matchesTitle || matchesDesc;
      }

      return true;
    });
  }, [tasks, activeFilter, searchQuery]);

  const handleAddTask = (title: string, description: string) => {
    const created = addTask(title, description);
    if (created) {
      // Switch to All Tasks if the user adds a task while viewing Completed Tasks
      if (activeFilter === 'completed') {
        setActiveFilter('all');
      }
      showNotice(`Added "${created.title}"`);
    }
  };

  const handleSaveTask = (
    id: string,
    updates: { title: string; description: string; completed: boolean }
  ) => {
    const updated = updateTask(id, updates);
    if (updated) {
      showNotice('Task changes saved');
    }
  };

  const handleToggleComplete = (id: string) => {
    const target = tasks.find((item) => item.id === id);
    toggleTaskStatus(id);
    if (target) {
      showNotice(
        target.completed
          ? `Moved "${target.title}" to Pending`
          : `Completed "${target.title}"`
      );
    }
  };

  const handleDeleteTask = (id: string) => {
    const target = tasks.find((item) => item.id === id);
    deleteTask(id);
    if (target) {
      showNotice(`Deleted "${target.title}"`);
    }
  };

  const handleClearCompleted = () => {
    const count = stats.completed;
    clearCompletedTasks();
    showNotice(
      `Removed ${count} completed ${count === 1 ? 'task' : 'tasks'}`
    );
  };

  const handleResetFilters = () => {
    setActiveFilter('all');
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Persistent Desktop Sidebar + Mobile Drawer */}
      <Sidebar
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
        stats={stats}
        onClearCompleted={handleClearCompleted}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Application Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Header */}
        <header className="h-16 border-b border-slate-200 bg-white px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-[var(--font-display)] font-semibold text-slate-900 lg:hidden whitespace-nowrap truncate">
                Smart To-Do List
              </span>
              <span className="hidden lg:inline text-slate-500 whitespace-nowrap">
                Workspace
              </span>
              <span
                className="hidden lg:inline text-slate-300"
                aria-hidden="true"
              >
                /
              </span>
              <span className="hidden lg:inline font-medium text-slate-900 whitespace-nowrap">
                {FILTER_LABELS[activeFilter]}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={focusAddForm}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            New Task
          </button>
        </header>

        {/* Main Content Container */}
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
          {/* Page Heading & Contextual Date */}
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {FILTER_LABELS[activeFilter]}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {todayLabel} · Plan, edit, and track your tasks in one place.
              </p>
            </div>

            {notice && (
              <div
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 self-start sm:self-auto"
              >
                <span>{notice}</span>
              </div>
            )}
          </div>

          {/* Total / Pending / Completed Statistics Strip */}
          <StatsStrip
            stats={stats}
            activeFilter={activeFilter}
            onSelectFilter={setActiveFilter}
          />

          {/* Add New Task Composer */}
          <TaskForm onAddTask={handleAddTask} titleInputRef={titleInputRef} />

          {/* Filter, Search, and Layout Toolbar */}
          <section
            aria-label="Filter and search tasks"
            className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2"
          >
            {/* Interactive Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter tasks by status"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 p-1 self-start overflow-x-auto max-w-full"
            >
              {(
                [
                  { id: 'all', label: 'All Tasks', count: stats.total },
                  { id: 'pending', label: 'Pending', count: stats.pending },
                  {
                    id: 'completed',
                    label: 'Completed',
                    count: stats.completed,
                  },
                ] as const
              ).map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(tab.id)}
                    className={`inline-flex min-h-9 items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        isActive ? 'text-blue-600 font-semibold' : 'text-slate-500'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search Input & View Layout Toggle */}
            <div className="flex items-center gap-2.5 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search tasks... (press /)"
                  aria-label="Search tasks by title or description"
                  aria-keyshortcuts="/"
                  className="w-full min-h-10 rounded-lg border border-slate-200 bg-white pl-9 pr-8 py-2 text-sm text-slate-900 placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:outline-none transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* List / Card View Switcher */}
              <div
                className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 shrink-0"
                role="group"
                aria-label="Task display layout"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-pressed={viewMode === 'list'}
                  aria-label="List layout"
                  title="List layout"
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                    viewMode === 'list'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('cards')}
                  aria-pressed={viewMode === 'cards'}
                  aria-label="Card grid layout"
                  title="Card grid layout"
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                    viewMode === 'cards'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>

          {/* Task List / Grid Region */}
          <section aria-label="Task list">
            {visibleTasks.length === 0 ? (
              <EmptyState
                totalTasks={stats.total}
                activeFilter={activeFilter}
                searchQuery={searchQuery}
                onFocusAddForm={focusAddForm}
                onResetFilters={handleResetFilters}
              />
            ) : (
              <div
                className={
                  viewMode === 'cards'
                    ? 'grid grid-cols-1 md:grid-cols-2 gap-4'
                    : 'space-y-3'
                }
              >
                {visibleTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    viewMode={viewMode}
                    onToggleComplete={handleToggleComplete}
                    onEdit={setEditingTask}
                    onDelete={handleDeleteTask}
                  />
                ))}
              </div>
            )}
          </section>
        </main>
      </div>

      {/* Edit Task Modal */}
      <EditTaskModal
        task={editingTask}
        onClose={() => setEditingTask(null)}
        onSave={handleSaveTask}
      />
    </div>
  );
}
