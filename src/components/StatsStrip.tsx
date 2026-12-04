import { CheckCircle2, Clock, Layers } from 'lucide-react';
import { TaskFilter, TaskStats } from '../types/task';

interface StatsStripProps {
  stats: TaskStats;
  activeFilter: TaskFilter;
  onSelectFilter: (filter: TaskFilter) => void;
}

/**
 * Single-elevation 3-column summary bar displaying Total, Pending, and Completed
 * task counts with tabular numeral alignment and clickable filter shortcuts.
 */
export function StatsStrip({
  stats,
  activeFilter,
  onSelectFilter,
}: StatsStripProps) {
  const metrics: Array<{
    id: TaskFilter;
    label: string;
    value: number;
    helper: string;
    icon: typeof Layers;
    accentText: string;
  }> = [
    {
      id: 'all',
      label: 'Total Tasks',
      value: stats.total,
      helper: stats.total === 1 ? '1 item tracked' : `${stats.total} items tracked`,
      icon: Layers,
      accentText: 'text-slate-700',
    },
    {
      id: 'pending',
      label: 'Pending Tasks',
      value: stats.pending,
      helper: stats.pending === 0 ? 'All caught up' : 'Ready for action',
      icon: Clock,
      accentText: 'text-amber-700',
    },
    {
      id: 'completed',
      label: 'Completed Tasks',
      value: stats.completed,
      helper: `${stats.completionRate}% completion rate`,
      icon: CheckCircle2,
      accentText: 'text-emerald-700',
    },
  ];

  return (
    <section
      aria-label="Task statistics"
      className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 rounded-xl border border-slate-200 bg-white overflow-hidden"
    >
      {metrics.map((metric) => {
        const Icon = metric.icon;
        const isSelected = activeFilter === metric.id;

        return (
          <button
            key={metric.id}
            type="button"
            onClick={() => onSelectFilter(metric.id)}
            className={`group flex flex-col justify-between p-5 text-left transition-colors duration-150 ${
              isSelected ? 'bg-slate-50/90' : 'bg-white hover:bg-slate-50/60'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-600">
                {metric.label}
              </span>
              <Icon
                className={`h-4 w-4 shrink-0 ${metric.accentText}`}
                aria-hidden="true"
              />
            </div>

            <div className="mt-3 flex items-baseline justify-between gap-3">
              <span className="font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
                {metric.value}
              </span>
              <span className={`text-xs font-medium tabular-nums ${metric.accentText}`}>
                {metric.helper}
              </span>
            </div>
          </button>
        );
      })}
    </section>
  );
}
