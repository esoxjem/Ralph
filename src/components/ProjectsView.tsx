import { useState } from 'react';
import { useAppStore } from '../store';
import type { Project } from '../types';
import { generateId } from '../types';
import {
  FolderOpen,
  Plus,
  Trash2,
  Clock,
  FileText,
  ChevronRight,
  FolderPlus,
} from 'lucide-react';

export function ProjectsView() {
  const {
    projects,
    addProject,
    removeProject,
    setCurrentProject,
    setViewMode,
  } = useAppStore();
  const [isCreating, setIsCreating] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectPath, setNewProjectPath] = useState('');

  const handleCreateProject = () => {
    if (newProjectName.trim() && newProjectPath.trim()) {
      const project: Project = {
        id: generateId(),
        name: newProjectName.trim(),
        path: newProjectPath.trim(),
        lastOpened: new Date().toISOString(),
        prds: [],
      };
      addProject(project);
      setNewProjectName('');
      setNewProjectPath('');
      setIsCreating(false);
    }
  };

  const handleOpenProject = (project: Project) => {
    setCurrentProject({
      ...project,
      lastOpened: new Date().toISOString(),
    });
    setViewMode('prd-editor');
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 border-b border-[var(--border-primary)] bg-[var(--bg-secondary)]/50 drag-region">
        <div className="flex items-center justify-between no-drag">
          <div>
            <h2 className="text-xl font-semibold text-[var(--text-primary)]">
              Projects
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-0.5">
              Manage your Ralph Loop projects
            </p>
          </div>
          <button
            onClick={() => setIsCreating(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-secondary)] text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Project
          </button>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {/* Create Project Modal */}
        {isCreating && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
            <div className="bg-[var(--bg-secondary)] rounded-xl p-6 w-full max-w-md shadow-2xl border border-[var(--border-primary)] animate-slide-up">
              <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-4">
                Create New Project
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                    Project Name
                  </label>
                  <input
                    type="text"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    placeholder="My Awesome Project"
                    className="w-full px-4 py-2.5 bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded-lg text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:border-[var(--accent-primary)] focus:ring-1 focus:ring-[var(--accent-primary)] outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
                    Project Path
                  </label>
                  <input
                    type="text"
                    value={newProjectPath}
                    onChange={(e) => setNewProjectPath(e.target.value)}
                    placeholder="/path/to/your/project"
                    className="w-full px-4 py-2.5 bg-[var(--bg-tertiary)] border border-[var(--border-primary)] rounded-lg text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:border-[var(--accent-primary)] focus:ring-1 focus:ring-[var(--accent-primary)] outline-none transition-colors"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => {
                    setIsCreating(false);
                    setNewProjectName('');
                    setNewProjectPath('');
                  }}
                  className="px-4 py-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-sm font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateProject}
                  disabled={!newProjectName.trim() || !newProjectPath.trim()}
                  className="px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-secondary)] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg text-sm font-medium transition-colors"
                >
                  Create Project
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Projects Grid */}
        {projects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project) => (
              <div
                key={project.id}
                className="group bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-xl p-5 hover:border-[var(--accent-primary)]/50 transition-all duration-200 cursor-pointer"
                onClick={() => handleOpenProject(project)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center">
                    <FolderOpen className="w-6 h-6 text-[var(--accent-primary)]" />
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm('Delete this project?')) {
                        removeProject(project.id);
                      }
                    }}
                    className="opacity-0 group-hover:opacity-100 p-2 text-[var(--text-tertiary)] hover:text-[var(--error)] rounded-lg hover:bg-[var(--error)]/10 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="text-base font-semibold text-[var(--text-primary)] mb-1 truncate">
                  {project.name}
                </h3>
                <p className="text-sm text-[var(--text-tertiary)] truncate mb-3">
                  {project.path}
                </p>
                <div className="flex items-center gap-4 text-xs text-[var(--text-tertiary)]">
                  <span className="flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" />
                    {project.prds.length} PRD
                    {project.prds.length !== 1 ? 's' : ''}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {new Date(project.lastOpened).toLocaleDateString()}
                  </span>
                </div>
                <div className="mt-4 pt-3 border-t border-[var(--border-primary)] flex items-center justify-between">
                  <span className="text-xs text-[var(--text-secondary)]">
                    Click to open
                  </span>
                  <ChevronRight className="w-4 h-4 text-[var(--text-tertiary)] group-hover:text-[var(--accent-primary)] transition-colors" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-primary)] flex items-center justify-center mb-4">
              <FolderPlus className="w-10 h-10 text-[var(--text-tertiary)]" />
            </div>
            <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
              No Projects Yet
            </h3>
            <p className="text-sm text-[var(--text-secondary)] max-w-sm mb-4">
              Create your first project to start building with Ralph Loops. Each
              project can have multiple PRDs with user stories.
            </p>
            <button
              onClick={() => setIsCreating(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-secondary)] text-white rounded-lg text-sm font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create Your First Project
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
