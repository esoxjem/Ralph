import { useAppStore } from './store';
import { Sidebar } from './components/Sidebar';
import { ProjectsView } from './components/ProjectsView';
import { PrdEditor } from './components/PrdEditor';
import { LoopRunner } from './components/LoopRunner';
import { ProgressView } from './components/ProgressView';
import { SettingsView } from './components/SettingsView';
import { Toaster } from './components/Toaster';

function App() {
  const { viewMode, error, clearError } = useAppStore();

  return (
    <div className="flex h-full w-full bg-[var(--bg-primary)]">
      <Sidebar />
      <main className="flex-1 overflow-hidden">
        {viewMode === 'projects' && <ProjectsView />}
        {viewMode === 'prd-editor' && <PrdEditor />}
        {viewMode === 'loop-runner' && <LoopRunner />}
        {viewMode === 'progress' && <ProgressView />}
        {viewMode === 'settings' && <SettingsView />}
      </main>
      <Toaster message={error} onClose={clearError} />
    </div>
  );
}

export default App;
