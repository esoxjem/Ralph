import { useState, useEffect, useRef } from 'react';
import { useAppStore } from '../store';
import {
  Play,
  Square,
  RefreshCw,
  Terminal,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import clsx from 'clsx';

export function LoopRunner() {
  const {
    currentProject,
    currentPrd,
    activeRun,
    startRun,
    appendRunOutput,
    completeRun,
    updateRunProgress,
    setViewMode,
  } = useAppStore();

  const [isStarting, setIsStarting] = useState(false);
  const outputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [activeRun?.output]);

  if (!currentProject) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-[var(--text-secondary)]">
          Please select a project first
        </p>
      </div>
    );
  }

  if (!currentPrd) {
    return (
      <div className="h-full flex items-center justify-center flex-col gap-4">
        <AlertCircle className="w-16 h-16 text-[var(--text-tertiary)]" />
        <p className="text-[var(--text-secondary)]">
          Please select a PRD to run
        </p>
        <button
          onClick={() => setViewMode('prd-editor')}
          className="px-4 py-2 text-sm text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10 rounded-lg transition-colors"
        >
          Go to PRD Editor
        </button>
      </div>
    );
  }

  const handleStartLoop = async () => {
    if (!currentPrd || activeRun?.status === 'running') return;

    setIsStarting(true);
    const run = startRun(currentPrd);

    // Simulate starting the loop (in real implementation, this would call Tauri backend)
    appendRunOutput(run.id, `[${new Date().toLocaleTimeString()}] Starting Ralph Loop...`);
    appendRunOutput(run.id, `[${new Date().toLocaleTimeString()}] PRD: ${currentPrd.name}`);
    appendRunOutput(run.id, `[${new Date().toLocaleTimeString()}] Tool: ${currentPrd.tool}`);
    appendRunOutput(run.id, `[${new Date().toLocaleTimeString()}] Max Iterations: ${currentPrd.maxIterations}`);
    appendRunOutput(run.id, `[${new Date().toLocaleTimeString()}] Branch: ${currentPrd.branchName}`);
    appendRunOutput(run.id, '');
    appendRunOutput(run.id, `[${new Date().toLocaleTimeString()}] Checking for incomplete stories...`);

    const incompleteStories = currentPrd.stories.filter((s) => !s.passes);
    appendRunOutput(
      run.id,
      `[${new Date().toLocaleTimeString()}] Found ${incompleteStories.length} incomplete stories`
    );
    appendRunOutput(run.id, '');

    // Simulate the loop running
    for (let i = 0; i < Math.min(incompleteStories.length, 3); i++) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      const story = incompleteStories[i];
      appendRunOutput(
        run.id,
        `[${new Date().toLocaleTimeString()}] === Iteration ${i + 1} ===`
      );
      appendRunOutput(
        run.id,
        `[${new Date().toLocaleTimeString()}] Working on: ${story.title || 'Untitled Story'}`
      );
      appendRunOutput(
        run.id,
        `[${new Date().toLocaleTimeString()}] Spawning fresh AI instance...`
      );

      updateRunProgress(run.id, {
        timestamp: new Date().toISOString(),
        iteration: i + 1,
        storyId: story.id,
        storyTitle: story.title || 'Untitled Story',
        status: 'started',
        learnings: '',
        duration: 0,
      });

      await new Promise((resolve) => setTimeout(resolve, 2000));
      appendRunOutput(
        run.id,
        `[${new Date().toLocaleTimeString()}] Running quality checks...`
      );
      await new Promise((resolve) => setTimeout(resolve, 1000));
      appendRunOutput(
        run.id,
        `[${new Date().toLocaleTimeString()}] Story completed successfully`
      );
      appendRunOutput(run.id, '');
    }

    setIsStarting(false);
    appendRunOutput(
      run.id,
      `[${new Date().toLocaleTimeString()}] Loop completed. Check progress for details.`
    );
    completeRun(run.id, 'completed');
  };

  const handleStopLoop = () => {
    if (activeRun) {
      appendRunOutput(
        activeRun.id,
        `[${new Date().toLocaleTimeString()}] Loop cancelled by user`
      );
      completeRun(activeRun.id, 'cancelled');
    }
  };

  const incompleteStories = currentPrd.stories.filter((s) => !s.passes);
  const completedStories = currentPrd.stories.filter((s) => s.passes);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 border-b border-[var(--border-primary)] bg-[var(--bg-secondary)]/50">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">
              Loop Runner
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-0.5">
              {currentPrd.name} - {incompleteStories.length} stories remaining
            </p>
          </div>
          <div className="flex items-center gap-3">
            {activeRun?.status === 'running' ? (
              <button
                onClick={handleStopLoop}
                className="flex items-center gap-2 px-4 py-2 bg-[var(--error)] hover:bg-[var(--error)]/80 text-white rounded-lg text-sm font-medium transition-colors"
              >
                <Square className="w-4 h-4" />
                Stop Loop
              </button>
            ) : (
              <button
                onClick={handleStartLoop}
                disabled={isStarting || incompleteStories.length === 0}
                className="flex items-center gap-2 px-4 py-2 bg-[var(--success)] hover:bg-[var(--success)]/80 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg text-sm font-medium transition-colors"
              >
                {isStarting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                Start Loop
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Main Output */}
        <div className="flex-1 flex flex-col">
          {/* Stats Bar */}
          <div className="px-6 py-3 border-b border-[var(--border-primary)] flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div
                className={clsx(
                  'w-2 h-2 rounded-full',
                  activeRun?.status === 'running'
                    ? 'bg-[var(--success)] animate-pulse'
                    : activeRun?.status === 'completed'
                    ? 'bg-[var(--info)]'
                    : activeRun?.status === 'failed'
                    ? 'bg-[var(--error)]'
                    : 'bg-[var(--text-tertiary)]'
                )}
              />
              <span className="text-sm text-[var(--text-secondary)]">
                {activeRun?.status === 'running'
                  ? 'Running'
                  : activeRun?.status || 'Idle'}
              </span>
            </div>
            {activeRun && (
              <>
                <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                  <RefreshCw className="w-4 h-4" />
                  <span>
                    Iteration {activeRun.currentIteration} / {activeRun.maxIterations}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                  <Clock className="w-4 h-4" />
                  <span>
                    Started {new Date(activeRun.startedAt).toLocaleTimeString()}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Terminal Output */}
          <div
            ref={outputRef}
            className="flex-1 overflow-auto p-4 font-mono text-sm bg-[var(--bg-primary)]"
          >
            {activeRun?.output.map((line, i) => (
              <div
                key={i}
                className={clsx(
                  'py-0.5',
                  line.includes('error') || line.includes('Error')
                    ? 'text-[var(--error)]'
                    : line.includes('success') || line.includes('completed')
                    ? 'text-[var(--success)]'
                    : line.startsWith('[')
                    ? 'text-[var(--text-secondary)]'
                    : 'text-[var(--text-primary)]'
                )}
              >
                {line || '\u00A0'}
              </div>
            ))}
            {!activeRun && (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <Terminal className="w-16 h-16 text-[var(--text-tertiary)] mb-4" />
                <p className="text-[var(--text-secondary)] mb-2">
                  Ready to run Ralph Loop
                </p>
                <p className="text-sm text-[var(--text-tertiary)] max-w-md">
                  Click "Start Loop" to begin autonomous development. The AI will
                  iterate through your user stories until completion.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Stories Sidebar */}
        <div className="w-80 border-l border-[var(--border-primary)] flex flex-col bg-[var(--bg-secondary)]/30">
          <div className="p-4 border-b border-[var(--border-primary)]">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Stories Queue
            </h3>
            <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
              {completedStories.length} completed, {incompleteStories.length}{' '}
              remaining
            </p>
          </div>
          <div className="flex-1 overflow-auto p-3 space-y-2">
            {currentPrd.stories.map((story) => (
              <div
                key={story.id}
                className={clsx(
                  'p-3 rounded-lg border transition-all',
                  story.passes
                    ? 'bg-[var(--success)]/5 border-[var(--success)]/30'
                    : activeRun?.currentStoryId === story.id
                    ? 'bg-[var(--accent-primary)]/10 border-[var(--accent-primary)]/30'
                    : 'bg-[var(--bg-tertiary)] border-[var(--border-primary)]'
                )}
              >
                <div className="flex items-start gap-2">
                  {story.passes ? (
                    <CheckCircle2 className="w-4 h-4 text-[var(--success)] flex-shrink-0 mt-0.5" />
                  ) : activeRun?.currentStoryId === story.id ? (
                    <Loader2 className="w-4 h-4 text-[var(--accent-primary)] animate-spin flex-shrink-0 mt-0.5" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border-2 border-[var(--border-secondary)] flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p
                      className={clsx(
                        'text-sm font-medium truncate',
                        story.passes
                          ? 'text-[var(--success)] line-through'
                          : 'text-[var(--text-primary)]'
                      )}
                    >
                      {story.title || 'Untitled Story'}
                    </p>
                    <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                      Priority #{story.priority} • {story.estimatedComplexity}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            {currentPrd.stories.length === 0 && (
              <p className="text-sm text-[var(--text-tertiary)] text-center py-8">
                No stories defined. Add stories in the PRD Editor.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
