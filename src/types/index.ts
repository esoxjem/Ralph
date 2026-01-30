// Core data types for Ralph Loops

export interface Story {
  id: string;
  title: string;
  description: string;
  acceptanceCriteria: string[];
  priority: number;
  passes: boolean;
  estimatedComplexity: 'small' | 'medium' | 'large';
}

export interface PRD {
  id: string;
  name: string;
  description: string;
  branchName: string;
  stories: Story[];
  createdAt: string;
  updatedAt: string;
  tool: 'claude' | 'amp';
  maxIterations: number;
  completionPromise: string;
}

export interface ProgressEntry {
  timestamp: string;
  iteration: number;
  storyId: string;
  storyTitle: string;
  status: 'started' | 'completed' | 'failed' | 'skipped';
  learnings: string;
  duration: number; // in seconds
  errorMessage?: string;
}

export interface LoopRun {
  id: string;
  prdId: string;
  prdName: string;
  startedAt: string;
  endedAt?: string;
  status: 'running' | 'completed' | 'failed' | 'cancelled';
  currentIteration: number;
  maxIterations: number;
  currentStoryId?: string;
  progress: ProgressEntry[];
  output: string[];
}

export interface Project {
  id: string;
  name: string;
  path: string;
  lastOpened: string;
  prds: PRD[];
}

export type ViewMode = 'projects' | 'prd-editor' | 'loop-runner' | 'progress' | 'settings';

export interface AppState {
  viewMode: ViewMode;
  currentProject: Project | null;
  currentPrd: PRD | null;
  activeRun: LoopRun | null;
  projects: Project[];
  recentRuns: LoopRun[];
  isLoading: boolean;
  error: string | null;
}

// Helper to generate unique IDs
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Default PRD template
export function createDefaultPRD(name: string): PRD {
  return {
    id: generateId(),
    name,
    description: '',
    branchName: `feature/${name.toLowerCase().replace(/\s+/g, '-')}`,
    stories: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    tool: 'claude',
    maxIterations: 50,
    completionPromise: 'COMPLETE',
  };
}

// Default Story template
export function createDefaultStory(priority: number): Story {
  return {
    id: generateId(),
    title: '',
    description: '',
    acceptanceCriteria: [],
    priority,
    passes: false,
    estimatedComplexity: 'small',
  };
}
