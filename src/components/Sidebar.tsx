import React from 'react';
import { BookOpen, Users, Settings, LayoutDashboard, Layers } from 'lucide-react';
import { cn } from '../lib/utils';

export type ViewType = 'dashboard' | 'characters' | 'settings' | 'workspace' | 'presets';

interface SidebarProps {
  currentView: ViewType;
  onChangeView: (view: ViewType) => void;
}

export function Sidebar({ currentView, onChangeView }: SidebarProps) {
  const navItems = [
    { id: 'dashboard', label: '项目总览', icon: LayoutDashboard },
    { id: 'characters', label: '角色管理', icon: Users },
    { id: 'settings', label: '世界设定', icon: Settings },
    { id: 'presets', label: '预制设定', icon: Layers },
    { id: 'workspace', label: '沉浸工作台', icon: BookOpen },
  ] as const;

  return (
    <div className="w-64 h-screen bg-zinc-900 text-zinc-300 flex flex-col flex-shrink-0 border-r border-zinc-800">
      <div className="p-6">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-indigo-400" />
          <span>互动控制台</span>
        </h1>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id as ViewType)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-sm font-medium",
                isActive
                  ? "bg-indigo-500/10 text-indigo-400"
                  : "hover:bg-zinc-800/50 hover:text-white"
              )}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 text-xs text-zinc-500 text-center border-t border-zinc-800">
        本地化存储 · 隐私安全
      </div>
    </div>
  );
}
