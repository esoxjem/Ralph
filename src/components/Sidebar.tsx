import { useAppStore } from '../store';
import type { ViewMode } from '../types';
import {
  FolderOpen,
  FileText,
  Play,
  BarChart3,
  Settings,
  Repeat,
} from 'lucide-react';
import clsx from 'clsx';

interface NavItem {
  id: ViewMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navItems: NavItem[] = [
  { id: 'projects', label: 'Projects', icon: FolderOpen },
  { id: 'prd-editor', label: 'PRD Editor', icon: FileText },
  { id: 'loop-runner', label: 'Run Loop', icon: Play },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const { viewMode, setViewMode, activeRun, currentProject } = useAppStore();

  return (
    <aside className="w-64 h-full bg-[var(--bg-secondary)] border-r border-[var(--border-primary)] flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-[var(--border-primary)] drag-region">
        <div className="flex items-center gap-3 no-drag">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
            <Repeat className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-[var(--text-primary)]">
              Ralph Loops
            </h1>
            <p className="text-xs text-[var(--text-tertiary)]">
              Autonomous AI Development
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = viewMode === item.id;
          const isDisabled =
            (item.id === 'prd-editor' || item.id === 'loop-runner') &&
            !currentProject;

          return (
            <button
              key={item.id}
              onClick={() => !isDisabled && setViewMode(item.id)}
              disabled={isDisabled}
              className={clsx(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-[var(--accent-primary)] text-white shadow-md'
                  : isDisabled
                  ? 'text-[var(--text-tertiary)] cursor-not-allowed opacity-50'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]'
              )}
            >
              <Icon
                className={clsx(
                  'w-5 h-5',
                  isActive ? 'text-white' : 'text-current'
                )}
              />
              <span>{item.label}</span>
              {item.id === 'loop-runner' && activeRun?.status === 'running' && (
                <span className="ml-auto w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Current Project */}
      {currentProject && (
        <div className="p-3 border-t border-[var(--border-primary)]">
          <div className="p-3 rounded-lg bg-[var(--bg-tertiary)]">
            <p className="text-xs text-[var(--text-tertiary)] mb-1">
              Current Project
            </p>
            <p className="text-sm font-medium text-[var(--text-primary)] truncate">
              {currentProject.name}
            </p>
            <p className="text-xs text-[var(--text-tertiary)] truncate mt-0.5">
              {currentProject.prds.length} PRD
              {currentProject.prds.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
      )}

      {/* Active Run Status */}
      {activeRun && activeRun.status === 'running' && (
        <div className="p-3 border-t border-[var(--border-primary)]">
          <div className="p-3 rounded-lg bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <p className="text-xs font-medium text-[var(--text-primary)]">
                Loop Running
              </p>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Iteration {activeRun.currentIteration} / {activeRun.maxIterations}
            </p>
            <div className="mt-2 h-1.5 bg-[var(--bg-primary)] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300"
                style={{
                  width: `${
                    (activeRun.currentIteration / activeRun.maxIterations) * 100
                  }%`,
                }}
              />
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
