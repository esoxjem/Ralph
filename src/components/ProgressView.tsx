import { useAppStore } from '../store';
import {
  BarChart3,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  TrendingUp,
  Zap,
  Calendar,
  FileText,
} from 'lucide-react';
import clsx from 'clsx';

export function ProgressView() {
  const { recentRuns, currentProject } = useAppStore();

  const projectRuns = currentProject
    ? recentRuns.filter((run) =>
        currentProject.prds.some((prd) => prd.id === run.prdId)
      )
    : recentRuns;

  const completedRuns = projectRuns.filter((r) => r.status === 'completed');
  const totalIterations = projectRuns.reduce(
    (acc, r) => acc + r.currentIteration,
    0
  );
  const totalStoriesCompleted = projectRuns.reduce(
    (acc, r) => acc + r.progress.filter((p) => p.status === 'completed').length,
    0
  );

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 border-b border-[var(--border-primary)] bg-[var(--bg-secondary)]/50">
        <div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">
            Progress & Analytics
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Track your Ralph Loop performance over time
          </p>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={Zap}
            label="Total Runs"
            value={projectRuns.length}
            color="var(--accent-primary)"
          />
          <StatCard
            icon={CheckCircle2}
            label="Completed"
            value={completedRuns.length}
            color="var(--success)"
          />
          <StatCard
            icon={TrendingUp}
            label="Total Iterations"
            value={totalIterations}
            color="var(--info)"
          />
          <StatCard
            icon={FileText}
            label="Stories Completed"
            value={totalStoriesCompleted}
            color="var(--warning)"
          />
        </div>

        {/* Recent Runs */}
        <div>
          <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
            Recent Runs
          </h3>
          {projectRuns.length > 0 ? (
            <div className="space-y-3">
              {projectRuns.map((run) => (
                <div
                  key={run.id}
                  className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl p-4"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={clsx(
                          'w-10 h-10 rounded-lg flex items-center justify-center',
                          run.status === 'completed'
                            ? 'bg-[var(--success)]/10'
                            : run.status === 'failed'
                            ? 'bg-[var(--error)]/10'
                            : run.status === 'running'
                            ? 'bg-[var(--accent-primary)]/10'
                            : 'bg-[var(--warning)]/10'
                        )}
                      >
                        {run.status === 'completed' ? (
                          <CheckCircle2 className="w-5 h-5 text-[var(--success)]" />
                        ) : run.status === 'failed' ? (
                          <XCircle className="w-5 h-5 text-[var(--error)]" />
                        ) : run.status === 'running' ? (
                          <Zap className="w-5 h-5 text-[var(--accent-primary)]" />
                        ) : (
                          <AlertCircle className="w-5 h-5 text-[var(--warning)]" />
                        )}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                          {run.prdName}
                        </h4>
                        <p className="text-xs text-[var(--text-tertiary)]">
                          {run.currentIteration} iterations
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className={clsx(
                          'inline-block px-2 py-1 rounded-full text-xs font-medium',
                          run.status === 'completed'
                            ? 'bg-[var(--success)]/10 text-[var(--success)]'
                            : run.status === 'failed'
                            ? 'bg-[var(--error)]/10 text-[var(--error)]'
                            : run.status === 'running'
                            ? 'bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]'
                            : 'bg-[var(--warning)]/10 text-[var(--warning)]'
                        )}
                      >
                        {run.status}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-[var(--text-tertiary)]">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(run.startedAt).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(run.startedAt).toLocaleTimeString()}
                    </span>
                    {run.endedAt && (
                      <span className="flex items-center gap-1">
                        Duration:{' '}
                        {Math.round(
                          (new Date(run.endedAt).getTime() -
                            new Date(run.startedAt).getTime()) /
                            1000
                        )}
                        s
                      </span>
                    )}
                  </div>

                  {/* Progress entries */}
                  {run.progress.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-[var(--border-primary)]">
                      <p className="text-xs font-medium text-[var(--text-secondary)] mb-2">
                        Progress Log
                      </p>
                      <div className="space-y-1">
                        {run.progress.slice(0, 5).map((entry, i) => (
                          <div
                            key={i}
                            className="flex items-center gap-2 text-xs"
                          >
                            <span
                              className={clsx(
                                'w-1.5 h-1.5 rounded-full',
                                entry.status === 'completed'
                                  ? 'bg-[var(--success)]'
                                  : entry.status === 'failed'
                                  ? 'bg-[var(--error)]'
                                  : 'bg-[var(--text-tertiary)]'
                              )}
                            />
                            <span className="text-[var(--text-tertiary)]">
                              #{entry.iteration}
                            </span>
                            <span className="text-[var(--text-secondary)] truncate">
                              {entry.storyTitle}
                            </span>
                          </div>
                        ))}
                        {run.progress.length > 5 && (
                          <p className="text-xs text-[var(--text-tertiary)]">
                            +{run.progress.length - 5} more entries
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl">
              <BarChart3 className="w-16 h-16 text-[var(--text-tertiary)] mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
                No Runs Yet
              </h4>
              <p className="text-sm text-[var(--text-secondary)] max-w-sm mx-auto">
                Run your first Ralph Loop to start tracking progress. Your run
                history and analytics will appear here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  label: string;
  value: number;
  color: string;
}

function StatCard({ icon: Icon, label, value, color }: StatCardProps) {
  return (
    <div className="bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl p-4">
      <div className="flex items-center gap-3 mb-2">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `${color}15` }}
        >
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
      </div>
      <p className="text-2xl font-bold text-[var(--text-primary)]">{value}</p>
      <p className="text-sm text-[var(--text-tertiary)]">{label}</p>
    </div>
  );
}
