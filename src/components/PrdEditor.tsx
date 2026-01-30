import { useState } from 'react';
import { useAppStore } from '../store';
import type { Story, PRD } from '../types';
import {
  Plus,
  Trash2,
  Check,
  X,
  FileText,
  Play,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import clsx from 'clsx';

export function PrdEditor() {
  const {
    currentProject,
    currentPrd,
    setCurrentPrd,
    createPrd,
    updatePrd,
    deletePrd,
    addStory,
    updateStory,
    deleteStory,
    toggleStoryPasses,
    setViewMode,
  } = useAppStore();

  const [isCreatingPrd, setIsCreatingPrd] = useState(false);
  const [newPrdName, setNewPrdName] = useState('');
  const [expandedStories, setExpandedStories] = useState<Set<string>>(
    new Set()
  );

  if (!currentProject) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-[var(--text-secondary)]">
          Please select a project first
        </p>
      </div>
    );
  }

  const handleCreatePrd = () => {
    if (newPrdName.trim()) {
      createPrd(newPrdName.trim());
      setNewPrdName('');
      setIsCreatingPrd(false);
    }
  };

  const toggleStoryExpanded = (storyId: string) => {
    const newExpanded = new Set(expandedStories);
    if (newExpanded.has(storyId)) {
      newExpanded.delete(storyId);
    } else {
      newExpanded.add(storyId);
    }
    setExpandedStories(newExpanded);
  };

  const updatePrdField = (field: keyof PRD, value: any) => {
    if (currentPrd) {
      updatePrd({ ...currentPrd, [field]: value });
    }
  };

  const updateStoryField = (story: Story, field: keyof Story, value: any) => {
    if (currentPrd) {
      updateStory(currentPrd.id, { ...story, [field]: value });
    }
  };

  const completedStories = currentPrd?.stories.filter((s) => s.passes).length || 0;
  const totalStories = currentPrd?.stories.length || 0;

  return (
    <div className="h-full flex">
      {/* PRD List Sidebar */}
      <div className="w-72 border-r border-[var(--border-primary)] flex flex-col bg-[var(--bg-secondary)]/30">
        <div className="p-4 border-b border-[var(--border-primary)]">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              PRDs
            </h3>
            <button
              onClick={() => setIsCreatingPrd(true)}
              className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--accent-primary)] hover:bg-[var(--bg-tertiary)] rounded-md transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          {isCreatingPrd && (
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                value={newPrdName}
                onChange={(e) => setNewPrdName(e.target.value)}
                placeholder="PRD Name"
                autoFocus
                className="flex-1 px-3 py-1.5 bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded-md text-sm text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:border-[var(--accent-primary)] outline-none"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCreatePrd();
                  if (e.key === 'Escape') {
                    setIsCreatingPrd(false);
                    setNewPrdName('');
                  }
                }}
              />
              <button
                onClick={handleCreatePrd}
                className="p-1.5 text-[var(--success)] hover:bg-[var(--success)]/10 rounded-md"
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setIsCreatingPrd(false);
                  setNewPrdName('');
                }}
                className="p-1.5 text-[var(--text-tertiary)] hover:text-[var(--error)] hover:bg-[var(--error)]/10 rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
        <div className="flex-1 overflow-auto p-2 space-y-1">
          {currentProject.prds.map((prd) => (
            <button
              key={prd.id}
              onClick={() => setCurrentPrd(prd)}
              className={clsx(
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all',
                currentPrd?.id === prd.id
                  ? 'bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/30'
                  : 'hover:bg-[var(--bg-tertiary)]'
              )}
            >
              <FileText
                className={clsx(
                  'w-4 h-4 flex-shrink-0',
                  currentPrd?.id === prd.id
                    ? 'text-[var(--accent-primary)]'
                    : 'text-[var(--text-tertiary)]'
                )}
              />
              <div className="flex-1 min-w-0">
                <p
                  className={clsx(
                    'text-sm font-medium truncate',
                    currentPrd?.id === prd.id
                      ? 'text-[var(--accent-primary)]'
                      : 'text-[var(--text-primary)]'
                  )}
                >
                  {prd.name}
                </p>
                <p className="text-xs text-[var(--text-tertiary)]">
                  {prd.stories.filter((s) => s.passes).length}/{prd.stories.length} stories
                </p>
              </div>
            </button>
          ))}
          {currentProject.prds.length === 0 && !isCreatingPrd && (
            <p className="text-sm text-[var(--text-tertiary)] text-center py-8">
              No PRDs yet. Create one to get started.
            </p>
          )}
        </div>
      </div>

      {/* PRD Editor Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {currentPrd ? (
          <>
            {/* Header */}
            <header className="px-6 py-4 border-b border-[var(--border-primary)] bg-[var(--bg-secondary)]/50">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <input
                    type="text"
                    value={currentPrd.name}
                    onChange={(e) => updatePrdField('name', e.target.value)}
                    className="text-xl font-semibold bg-transparent border-none outline-none text-[var(--text-primary)] w-full"
                  />
                  <div className="flex items-center gap-4 mt-1">
                    <span className="text-sm text-[var(--text-secondary)]">
                      {completedStories}/{totalStories} stories complete
                    </span>
                    {totalStories > 0 && (
                      <div className="w-32 h-1.5 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[var(--success)] transition-all duration-300"
                          style={{
                            width: `${(completedStories / totalStories) * 100}%`,
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (confirm('Delete this PRD?')) {
                        deletePrd(currentPrd.id);
                      }
                    }}
                    className="p-2 text-[var(--text-tertiary)] hover:text-[var(--error)] hover:bg-[var(--error)]/10 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setViewMode('loop-runner')}
                    className="flex items-center gap-2 px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-secondary)] text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    <Play className="w-4 h-4" />
                    Run Loop
                  </button>
                </div>
              </div>
            </header>

            {/* Content */}
            <div className="flex-1 overflow-auto p-6 space-y-6">
              {/* PRD Settings */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                    Branch Name
                  </label>
                  <input
                    type="text"
                    value={currentPrd.branchName}
                    onChange={(e) => updatePrdField('branchName', e.target.value)}
                    className="w-full px-4 py-2.5 bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded-lg text-[var(--text-primary)] focus:border-[var(--accent-primary)] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                    Tool
                  </label>
                  <select
                    value={currentPrd.tool}
                    onChange={(e) =>
                      updatePrdField('tool', e.target.value as 'claude' | 'amp')
                    }
                    className="w-full px-4 py-2.5 bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded-lg text-[var(--text-primary)] focus:border-[var(--accent-primary)] outline-none"
                  >
                    <option value="claude">Claude Code</option>
                    <option value="amp">Amp</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                    Max Iterations
                  </label>
                  <input
                    type="number"
                    value={currentPrd.maxIterations}
                    onChange={(e) =>
                      updatePrdField('maxIterations', parseInt(e.target.value) || 50)
                    }
                    min={1}
                    max={100}
                    className="w-full px-4 py-2.5 bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded-lg text-[var(--text-primary)] focus:border-[var(--accent-primary)] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                    Completion Promise
                  </label>
                  <input
                    type="text"
                    value={currentPrd.completionPromise}
                    onChange={(e) =>
                      updatePrdField('completionPromise', e.target.value)
                    }
                    placeholder="COMPLETE"
                    className="w-full px-4 py-2.5 bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded-lg text-[var(--text-primary)] focus:border-[var(--accent-primary)] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                  Description
                </label>
                <textarea
                  value={currentPrd.description}
                  onChange={(e) => updatePrdField('description', e.target.value)}
                  placeholder="Describe the overall goals and context for this PRD..."
                  rows={3}
                  className="w-full px-4 py-2.5 bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded-lg text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:border-[var(--accent-primary)] outline-none resize-none"
                />
              </div>

              {/* Stories */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                    User Stories
                  </h3>
                  <button
                    onClick={() => addStory(currentPrd.id)}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10 rounded-lg transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add Story
                  </button>
                </div>

                <div className="space-y-3">
                  {currentPrd.stories.map((story) => (
                    <div
                      key={story.id}
                      className={clsx(
                        'border rounded-xl overflow-hidden transition-all',
                        story.passes
                          ? 'bg-[var(--success)]/5 border-[var(--success)]/30'
                          : 'bg-[var(--bg-secondary)] border-[var(--border-primary)]'
                      )}
                    >
                      <div
                        className="flex items-center gap-3 px-4 py-3 cursor-pointer"
                        onClick={() => toggleStoryExpanded(story.id)}
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleStoryPasses(currentPrd.id, story.id);
                          }}
                          className={clsx(
                            'w-6 h-6 rounded-full flex items-center justify-center transition-colors',
                            story.passes
                              ? 'bg-[var(--success)] text-white'
                              : 'border-2 border-[var(--border-secondary)] hover:border-[var(--accent-primary)]'
                          )}
                        >
                          {story.passes && <Check className="w-4 h-4" />}
                        </button>
                        <span className="text-sm font-medium text-[var(--text-tertiary)] w-8">
                          #{story.priority}
                        </span>
                        <input
                          type="text"
                          value={story.title}
                          onChange={(e) =>
                            updateStoryField(story, 'title', e.target.value)
                          }
                          onClick={(e) => e.stopPropagation()}
                          placeholder="Story title..."
                          className={clsx(
                            'flex-1 bg-transparent border-none outline-none text-sm font-medium',
                            story.passes
                              ? 'text-[var(--success)] line-through'
                              : 'text-[var(--text-primary)]'
                          )}
                        />
                        <select
                          value={story.estimatedComplexity}
                          onChange={(e) =>
                            updateStoryField(
                              story,
                              'estimatedComplexity',
                              e.target.value
                            )
                          }
                          onClick={(e) => e.stopPropagation()}
                          className="px-2 py-1 bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded text-xs text-[var(--text-secondary)]"
                        >
                          <option value="small">Small</option>
                          <option value="medium">Medium</option>
                          <option value="large">Large</option>
                        </select>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (confirm('Delete this story?')) {
                              deleteStory(currentPrd.id, story.id);
                            }
                          }}
                          className="p-1.5 text-[var(--text-tertiary)] hover:text-[var(--error)] rounded transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        {expandedStories.has(story.id) ? (
                          <ChevronDown className="w-4 h-4 text-[var(--text-tertiary)]" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-[var(--text-tertiary)]" />
                        )}
                      </div>

                      {expandedStories.has(story.id) && (
                        <div className="px-4 pb-4 pt-2 border-t border-[var(--border-primary)] space-y-3">
                          <div>
                            <label className="block text-xs font-medium text-[var(--text-tertiary)] mb-1">
                              Description
                            </label>
                            <textarea
                              value={story.description}
                              onChange={(e) =>
                                updateStoryField(story, 'description', e.target.value)
                              }
                              placeholder="Describe what needs to be implemented..."
                              rows={2}
                              className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded-lg text-sm text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:border-[var(--accent-primary)] outline-none resize-none"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-[var(--text-tertiary)] mb-1">
                              Acceptance Criteria
                            </label>
                            <textarea
                              value={story.acceptanceCriteria.join('\n')}
                              onChange={(e) =>
                                updateStoryField(
                                  story,
                                  'acceptanceCriteria',
                                  e.target.value.split('\n').filter((c) => c.trim())
                                )
                              }
                              placeholder="One criterion per line..."
                              rows={3}
                              className="w-full px-3 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded-lg text-sm text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:border-[var(--accent-primary)] outline-none resize-none font-mono"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}

                  {currentPrd.stories.length === 0 && (
                    <div className="text-center py-12 bg-[var(--bg-secondary)] border border-[var(--border-primary)] border-dashed rounded-xl">
                      <FileText className="w-12 h-12 text-[var(--text-tertiary)] mx-auto mb-3" />
                      <p className="text-sm text-[var(--text-secondary)] mb-3">
                        No stories yet. Add user stories to define your requirements.
                      </p>
                      <button
                        onClick={() => addStory(currentPrd.id)}
                        className="flex items-center gap-2 px-4 py-2 mx-auto text-sm text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10 rounded-lg transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        Add First Story
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <FileText className="w-16 h-16 text-[var(--text-tertiary)] mx-auto mb-4" />
              <p className="text-[var(--text-secondary)] mb-2">
                Select or create a PRD to get started
              </p>
              <button
                onClick={() => setIsCreatingPrd(true)}
                className="flex items-center gap-2 px-4 py-2 mx-auto text-sm text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                Create New PRD
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
