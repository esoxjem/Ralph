import { useState } from 'react';
import {
  Settings,
  Terminal,
  FolderOpen,
  Keyboard,
  Info,
  ExternalLink,
  Github,
  Heart,
} from 'lucide-react';
import clsx from 'clsx';

interface SettingSection {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const sections: SettingSection[] = [
  { id: 'general', label: 'General', icon: Settings },
  { id: 'tools', label: 'AI Tools', icon: Terminal },
  { id: 'paths', label: 'Paths', icon: FolderOpen },
  { id: 'shortcuts', label: 'Shortcuts', icon: Keyboard },
  { id: 'about', label: 'About', icon: Info },
];

export function SettingsView() {
  const [activeSection, setActiveSection] = useState('general');
  const [claudePath, setClaudePath] = useState('claude');
  const [ampPath, setAmpPath] = useState('amp');
  const [defaultTool, setDefaultTool] = useState<'claude' | 'amp'>('claude');
  const [defaultMaxIterations, setDefaultMaxIterations] = useState(50);
  const [autoGitCommit, setAutoGitCommit] = useState(true);
  const [showNotifications, setShowNotifications] = useState(true);

  return (
    <div className="h-full flex">
      {/* Settings Sidebar */}
      <div className="w-56 border-r border-[var(--border-primary)] flex flex-col bg-[var(--bg-secondary)]/30">
        <div className="p-4 border-b border-[var(--border-primary)]">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Settings
          </h3>
        </div>
        <nav className="flex-1 p-2 space-y-1">
          {sections.map((section) => {
            const Icon = section.icon;
            const isActive = activeSection === section.id;
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={clsx(
                  'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all',
                  isActive
                    ? 'bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]'
                )}
              >
                <Icon className="w-4 h-4" />
                {section.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Settings Content */}
      <div className="flex-1 overflow-auto p-6">
        {activeSection === 'general' && (
          <div className="max-w-2xl space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
                General Settings
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      Default Tool
                    </p>
                    <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                      Choose which AI tool to use by default
                    </p>
                  </div>
                  <select
                    value={defaultTool}
                    onChange={(e) =>
                      setDefaultTool(e.target.value as 'claude' | 'amp')
                    }
                    className="px-4 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded-lg text-sm text-[var(--text-primary)]"
                  >
                    <option value="claude">Claude Code</option>
                    <option value="amp">Amp</option>
                  </select>
                </div>

                <div className="flex items-center justify-between p-4 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      Default Max Iterations
                    </p>
                    <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                      Maximum iterations for new PRDs
                    </p>
                  </div>
                  <input
                    type="number"
                    value={defaultMaxIterations}
                    onChange={(e) =>
                      setDefaultMaxIterations(parseInt(e.target.value) || 50)
                    }
                    min={1}
                    max={100}
                    className="w-24 px-4 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded-lg text-sm text-[var(--text-primary)] text-center"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      Auto Git Commit
                    </p>
                    <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                      Automatically commit after each successful story
                    </p>
                  </div>
                  <button
                    onClick={() => setAutoGitCommit(!autoGitCommit)}
                    className={clsx(
                      'w-12 h-6 rounded-full transition-colors relative',
                      autoGitCommit
                        ? 'bg-[var(--accent-primary)]'
                        : 'bg-[var(--bg-tertiary)]'
                    )}
                  >
                    <div
                      className={clsx(
                        'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                        autoGitCommit ? 'left-7' : 'left-1'
                      )}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl">
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      Show Notifications
                    </p>
                    <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                      Display desktop notifications for loop events
                    </p>
                  </div>
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className={clsx(
                      'w-12 h-6 rounded-full transition-colors relative',
                      showNotifications
                        ? 'bg-[var(--accent-primary)]'
                        : 'bg-[var(--bg-tertiary)]'
                    )}
                  >
                    <div
                      className={clsx(
                        'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                        showNotifications ? 'left-7' : 'left-1'
                      )}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'tools' && (
          <div className="max-w-2xl space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
                AI Tools Configuration
              </h3>
              <div className="space-y-4">
                <div className="p-4 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl">
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                    Claude Code Path
                  </label>
                  <input
                    type="text"
                    value={claudePath}
                    onChange={(e) => setClaudePath(e.target.value)}
                    placeholder="/usr/local/bin/claude"
                    className="w-full px-4 py-2.5 bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded-lg text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:border-[var(--accent-primary)] outline-none"
                  />
                  <p className="text-xs text-[var(--text-tertiary)] mt-2">
                    Path to your Claude Code CLI installation
                  </p>
                </div>

                <div className="p-4 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl">
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                    Amp Path
                  </label>
                  <input
                    type="text"
                    value={ampPath}
                    onChange={(e) => setAmpPath(e.target.value)}
                    placeholder="/usr/local/bin/amp"
                    className="w-full px-4 py-2.5 bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded-lg text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:border-[var(--accent-primary)] outline-none"
                  />
                  <p className="text-xs text-[var(--text-tertiary)] mt-2">
                    Path to your Amp CLI installation
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'paths' && (
          <div className="max-w-2xl space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
                Path Settings
              </h3>
              <div className="space-y-4">
                <div className="p-4 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl">
                  <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                    Default Projects Directory
                  </label>
                  <input
                    type="text"
                    placeholder="~/Projects"
                    className="w-full px-4 py-2.5 bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded-lg text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:border-[var(--accent-primary)] outline-none"
                  />
                  <p className="text-xs text-[var(--text-tertiary)] mt-2">
                    Default directory when creating new projects
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeSection === 'shortcuts' && (
          <div className="max-w-2xl space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
                Keyboard Shortcuts
              </h3>
              <div className="space-y-2">
                <ShortcutRow label="Start Loop" shortcut="Cmd + Enter" />
                <ShortcutRow label="Stop Loop" shortcut="Cmd + ." />
                <ShortcutRow label="New PRD" shortcut="Cmd + N" />
                <ShortcutRow label="Save" shortcut="Cmd + S" />
                <ShortcutRow label="Settings" shortcut="Cmd + ," />
                <ShortcutRow label="Switch View" shortcut="Cmd + 1-5" />
              </div>
            </div>
          </div>
        )}

        {activeSection === 'about' && (
          <div className="max-w-2xl space-y-6">
            <div className="text-center py-8">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-lg">
                <span className="text-3xl">R</span>
              </div>
              <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-2">
                Ralph Loops
              </h3>
              <p className="text-sm text-[var(--text-secondary)] mb-1">
                Version 1.0.0
              </p>
              <p className="text-sm text-[var(--text-tertiary)]">
                Autonomous AI Development Made Easy
              </p>
            </div>

            <div className="p-4 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl">
              <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
                About Ralph
              </h4>
              <p className="text-sm text-[var(--text-secondary)] mb-4">
                Ralph is an autonomous AI agent loop pattern created by Geoffrey
                Huntley. It runs AI coding tools repeatedly until all PRD items are
                complete, with each iteration starting fresh to avoid context
                accumulation issues.
              </p>
              <div className="flex items-center gap-4">
                <a
                  href="https://ghuntley.com/ralph/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-[var(--accent-primary)] hover:underline"
                >
                  <ExternalLink className="w-4 h-4" />
                  Learn More
                </a>
                <a
                  href="https://github.com/snarktank/ralph"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-[var(--accent-primary)] hover:underline"
                >
                  <Github className="w-4 h-4" />
                  GitHub
                </a>
              </div>
            </div>

            <div className="text-center text-sm text-[var(--text-tertiary)]">
              <p className="flex items-center justify-center gap-1">
                Made with <Heart className="w-4 h-4 text-red-500" /> for the AI
                development community
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface ShortcutRowProps {
  label: string;
  shortcut: string;
}

function ShortcutRow({ label, shortcut }: ShortcutRowProps) {
  return (
    <div className="flex items-center justify-between p-3 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-lg">
      <span className="text-sm text-[var(--text-primary)]">{label}</span>
      <kbd className="px-3 py-1 bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded text-xs font-mono text-[var(--text-secondary)]">
        {shortcut}
      </kbd>
    </div>
  );
}
