import React from 'react';
import { ViewType } from '../components/Sidebar';
import { useAppStore } from '../store/useAppStore';
import { Users, Settings, BookOpen, Plus } from 'lucide-react';

export function DashboardView({ onNavigate }: { onNavigate: (view: ViewType) => void }) {
  const { characters, settings, projects } = useAppStore();

  return (
    <div className="p-8 h-full overflow-y-auto bg-zinc-950">
      <h1 className="text-3xl font-bold mb-8">项目总览</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div 
          onClick={() => onNavigate('characters')}
          className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl cursor-pointer hover:border-indigo-500/50 transition-colors group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500 group-hover:text-white transition-colors">
              <Users className="w-6 h-6" />
            </div>
            <span className="text-3xl font-light text-zinc-500">{characters.length}</span>
          </div>
          <h3 className="text-lg font-medium text-zinc-200">角色卡</h3>
          <p className="text-sm text-zinc-500 mt-1">管理你的互动角色</p>
        </div>

        <div 
          onClick={() => onNavigate('settings')}
          className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl cursor-pointer hover:border-emerald-500/50 transition-colors group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
              <Settings className="w-6 h-6" />
            </div>
            <span className="text-3xl font-light text-zinc-500">{settings.length}</span>
          </div>
          <h3 className="text-lg font-medium text-zinc-200">世界设定</h3>
          <p className="text-sm text-zinc-500 mt-1">管理背景、文风与模式</p>
        </div>

        <div 
          onClick={() => onNavigate('workspace')}
          className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl cursor-pointer hover:border-amber-500/50 transition-colors group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-400 group-hover:bg-amber-500 group-hover:text-white transition-colors">
              <BookOpen className="w-6 h-6" />
            </div>
            <span className="text-3xl font-light text-zinc-500">{projects.length}</span>
          </div>
          <h3 className="text-lg font-medium text-zinc-200">进行中的项目</h3>
          <p className="text-sm text-zinc-500 mt-1">沉浸式创作工作台</p>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-xl font-bold mb-4">最近项目</h2>
        {projects.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-zinc-800 rounded-2xl">
            <p className="text-zinc-500 mb-4">还没有进行中的项目</p>
            <button 
              onClick={() => onNavigate('characters')}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              去勾选角色和设定创建一个
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map(project => (
              <div key={project.id} className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
                <h3 className="font-medium text-zinc-200 mb-2">{project.name}</h3>
                <div className="text-xs text-zinc-500 flex justify-between">
                  <span>{project.messages.length} 条对话</span>
                  <span>{new Date(project.lastModified).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
