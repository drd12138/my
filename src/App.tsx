import React, { useEffect, useState } from 'react';
import { Sidebar, ViewType } from './components/Sidebar';
import { useAppStore } from './store/useAppStore';
import { CharactersView } from './views/CharactersView';
import { SettingsView } from './views/SettingsView';
import { WorkspaceView } from './views/WorkspaceView';
import { DashboardView } from './views/DashboardView';
import { PresetSettingsView } from './views/PresetSettingsView';

export default function App() {
  const { isLoaded, loadData } = useAppStore();
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p>正在加载本地数据...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-zinc-950 text-zinc-100 overflow-hidden font-sans">
      <Sidebar
        currentView={currentView}
        onChangeView={setCurrentView}
      />
      <main className="flex-1 overflow-hidden relative flex">
        <div className="flex-1 overflow-hidden relative">
          {currentView === 'dashboard' && <DashboardView onNavigate={setCurrentView} />}
          {currentView === 'characters' && <CharactersView />}
          {currentView === 'settings' && <SettingsView />}
          {currentView === 'presets' && <PresetSettingsView />}
          {currentView === 'workspace' && <WorkspaceView />}
        </div>
      </main>
    </div>
  );
}
