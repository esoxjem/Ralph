import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppState, Project, PRD, LoopRun, ViewMode, Story, ProgressEntry } from '../types';
import { generateId, createDefaultPRD, createDefaultStory } from '../types';

interface AppStore extends AppState {
  // Navigation
  setViewMode: (mode: ViewMode) => void;

  // Project management
  setCurrentProject: (project: Project | null) => void;
  addProject: (project: Project) => void;
  removeProject: (projectId: string) => void;
  updateProject: (project: Project) => void;

  // PRD management
  setCurrentPrd: (prd: PRD | null) => void;
  createPrd: (name: string) => PRD;
  updatePrd: (prd: PRD) => void;
  deletePrd: (prdId: string) => void;

  // Story management
  addStory: (prdId: string) => void;
  updateStory: (prdId: string, story: Story) => void;
  deleteStory: (prdId: string, storyId: string) => void;
  reorderStories: (prdId: string, stories: Story[]) => void;
  toggleStoryPasses: (prdId: string, storyId: string) => void;

  // Loop run management
  setActiveRun: (run: LoopRun | null) => void;
  startRun: (prd: PRD) => LoopRun;
  updateRunProgress: (runId: string, entry: ProgressEntry) => void;
  appendRunOutput: (runId: string, output: string) => void;
  completeRun: (runId: string, status: 'completed' | 'failed' | 'cancelled') => void;

  // UI state
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // Initial state
      viewMode: 'projects',
      currentProject: null,
      currentPrd: null,
      activeRun: null,
      projects: [],
      recentRuns: [],
      isLoading: false,
      error: null,

      // Navigation
      setViewMode: (mode) => set({ viewMode: mode }),

      // Project management
      setCurrentProject: (project) => set({ currentProject: project }),

      addProject: (project) => set((state) => ({
        projects: [...state.projects, project],
      })),

      removeProject: (projectId) => set((state) => ({
        projects: state.projects.filter((p) => p.id !== projectId),
        currentProject: state.currentProject?.id === projectId ? null : state.currentProject,
      })),

      updateProject: (project) => set((state) => ({
        projects: state.projects.map((p) => p.id === project.id ? project : p),
        currentProject: state.currentProject?.id === project.id ? project : state.currentProject,
      })),

      // PRD management
      setCurrentPrd: (prd) => set({ currentPrd: prd }),

      createPrd: (name) => {
        const prd = createDefaultPRD(name);
        const state = get();
        if (state.currentProject) {
          const updatedProject = {
            ...state.currentProject,
            prds: [...state.currentProject.prds, prd],
          };
          set({
            currentProject: updatedProject,
            projects: state.projects.map((p) =>
              p.id === updatedProject.id ? updatedProject : p
            ),
            currentPrd: prd,
          });
        }
        return prd;
      },

      updatePrd: (prd) => {
        const state = get();
        const updatedPrd = { ...prd, updatedAt: new Date().toISOString() };
        if (state.currentProject) {
          const updatedProject = {
            ...state.currentProject,
            prds: state.currentProject.prds.map((p) =>
              p.id === prd.id ? updatedPrd : p
            ),
          };
          set({
            currentProject: updatedProject,
            projects: state.projects.map((p) =>
              p.id === updatedProject.id ? updatedProject : p
            ),
            currentPrd: state.currentPrd?.id === prd.id ? updatedPrd : state.currentPrd,
          });
        }
      },

      deletePrd: (prdId) => {
        const state = get();
        if (state.currentProject) {
          const updatedProject = {
            ...state.currentProject,
            prds: state.currentProject.prds.filter((p) => p.id !== prdId),
          };
          set({
            currentProject: updatedProject,
            projects: state.projects.map((p) =>
              p.id === updatedProject.id ? updatedProject : p
            ),
            currentPrd: state.currentPrd?.id === prdId ? null : state.currentPrd,
          });
        }
      },

      // Story management
      addStory: (prdId) => {
        const state = get();
        const prd = state.currentProject?.prds.find((p) => p.id === prdId);
        if (prd) {
          const newStory = createDefaultStory(prd.stories.length + 1);
          const updatedPrd = {
            ...prd,
            stories: [...prd.stories, newStory],
            updatedAt: new Date().toISOString(),
          };
          get().updatePrd(updatedPrd);
        }
      },

      updateStory: (prdId, story) => {
        const state = get();
        const prd = state.currentProject?.prds.find((p) => p.id === prdId);
        if (prd) {
          const updatedPrd = {
            ...prd,
            stories: prd.stories.map((s) => s.id === story.id ? story : s),
            updatedAt: new Date().toISOString(),
          };
          get().updatePrd(updatedPrd);
        }
      },

      deleteStory: (prdId, storyId) => {
        const state = get();
        const prd = state.currentProject?.prds.find((p) => p.id === prdId);
        if (prd) {
          const updatedPrd = {
            ...prd,
            stories: prd.stories
              .filter((s) => s.id !== storyId)
              .map((s, i) => ({ ...s, priority: i + 1 })),
            updatedAt: new Date().toISOString(),
          };
          get().updatePrd(updatedPrd);
        }
      },

      reorderStories: (prdId, stories) => {
        const state = get();
        const prd = state.currentProject?.prds.find((p) => p.id === prdId);
        if (prd) {
          const updatedPrd = {
            ...prd,
            stories: stories.map((s, i) => ({ ...s, priority: i + 1 })),
            updatedAt: new Date().toISOString(),
          };
          get().updatePrd(updatedPrd);
        }
      },

      toggleStoryPasses: (prdId, storyId) => {
        const state = get();
        const prd = state.currentProject?.prds.find((p) => p.id === prdId);
        if (prd) {
          const updatedPrd = {
            ...prd,
            stories: prd.stories.map((s) =>
              s.id === storyId ? { ...s, passes: !s.passes } : s
            ),
            updatedAt: new Date().toISOString(),
          };
          get().updatePrd(updatedPrd);
        }
      },

      // Loop run management
      setActiveRun: (run) => set({ activeRun: run }),

      startRun: (prd) => {
        const run: LoopRun = {
          id: generateId(),
          prdId: prd.id,
          prdName: prd.name,
          startedAt: new Date().toISOString(),
          status: 'running',
          currentIteration: 0,
          maxIterations: prd.maxIterations,
          progress: [],
          output: [],
        };
        set((state) => ({
          activeRun: run,
          recentRuns: [run, ...state.recentRuns].slice(0, 20),
        }));
        return run;
      },

      updateRunProgress: (runId, entry) => set((state) => {
        const updateRun = (run: LoopRun) => ({
          ...run,
          currentIteration: entry.iteration,
          currentStoryId: entry.storyId,
          progress: [...run.progress, entry],
        });

        return {
          activeRun: state.activeRun?.id === runId
            ? updateRun(state.activeRun)
            : state.activeRun,
          recentRuns: state.recentRuns.map((r) =>
            r.id === runId ? updateRun(r) : r
          ),
        };
      }),

      appendRunOutput: (runId, output) => set((state) => {
        const updateRun = (run: LoopRun) => ({
          ...run,
          output: [...run.output, output],
        });

        return {
          activeRun: state.activeRun?.id === runId
            ? updateRun(state.activeRun)
            : state.activeRun,
          recentRuns: state.recentRuns.map((r) =>
            r.id === runId ? updateRun(r) : r
          ),
        };
      }),

      completeRun: (runId, status) => set((state) => {
        const updateRun = (run: LoopRun) => ({
          ...run,
          status,
          endedAt: new Date().toISOString(),
        });

        return {
          activeRun: state.activeRun?.id === runId
            ? updateRun(state.activeRun)
            : state.activeRun,
          recentRuns: state.recentRuns.map((r) =>
            r.id === runId ? updateRun(r) : r
          ),
        };
      }),

      // UI state
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),
      clearError: () => set({ error: null }),
    }),
    {
      name: 'ralph-loops-storage',
      partialize: (state) => ({
        projects: state.projects,
        recentRuns: state.recentRuns,
      }),
    }
  )
);
