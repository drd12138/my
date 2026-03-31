import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Play, Copy, Trash2, CheckCircle2, X } from 'lucide-react';
import { generateId } from '../lib/utils';
import { Project } from '../types';
import { ViewType } from './Sidebar';

export function SelectionPanel({ onNavigate }: { onNavigate: (view: ViewType) => void }) {
  const { basket, characters, settings, clearBasket, toggleBasketCharacter, toggleBasketSetting, addProject } = useAppStore();
  const [copied, setCopied] = useState(false);

  const selectedCharacters = characters.filter(c => basket.characterIds.includes(c.id));
  const selectedSettings = settings.filter(s => basket.settingIds.includes(s.id));

  const generatePrompt = () => {
    let prompt = '';
    if (selectedCharacters.length > 0) {
      prompt += '【角色设定】\n';
      selectedCharacters.forEach(c => {
        prompt += `角色名：${c.name}\n设定：${c.prompt}\n\n`;
      });
    }
    if (selectedSettings.length > 0) {
      prompt += '【世界观与规则设定】\n';
      selectedSettings.forEach(s => {
        prompt += `[${s.category === 'world' ? '世界观' : s.category === 'style' ? '文风' : '交互模式'}] ${s.name}：\n${s.content}\n\n`;
      });
    }
    return prompt.trim();
  };

  const handleCopy = () => {
    const prompt = generatePrompt();
    if (prompt) {
      navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleStartProject = () => {
    if (selectedCharacters.length === 0 && selectedSettings.length === 0) return;
    const newProject: Project = {
      id: generateId(),
      name: `新故事 ${new Date().toLocaleDateString()}`,
      characterIds: basket.characterIds,
      settingIds: basket.settingIds,
      messages: [],
      summaries: [],
      lastModified: Date.now(),
    };
    addProject(newProject);
    clearBasket();
    onNavigate('workspace');
  };

  return (
    <div className="w-80 h-full bg-zinc-900 border-l border-zinc-800 flex flex-col flex-shrink-0 shadow-2xl">
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50">
        <h2 className="font-bold text-zinc-100 flex items-center gap-2">
          已选内容
          <span className="bg-indigo-500 text-white text-xs px-2 py-0.5 rounded-full">
            {selectedCharacters.length + selectedSettings.length}
          </span>
        </h2>
        <button onClick={clearBasket} className="text-zinc-500 hover:text-red-400 p-1" title="清空">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {selectedCharacters.length > 0 && (
          <section>
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3">角色</h3>
            <div className="space-y-2">
              {selectedCharacters.map(char => (
                <div key={char.id} className="bg-zinc-800/50 border border-zinc-700/50 p-2.5 rounded-lg flex items-center justify-between group">
                  <span className="text-sm font-medium text-zinc-200 truncate pr-2">{char.name}</span>
                  <button onClick={() => toggleBasketCharacter(char.id)} className="text-zinc-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {selectedSettings.length > 0 && (
          <section>
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3">设定</h3>
            <div className="space-y-2">
              {selectedSettings.map(setting => (
                <div key={setting.id} className="bg-zinc-800/50 border border-zinc-700/50 p-2.5 rounded-lg flex items-center justify-between group">
                  <span className="text-sm font-medium text-zinc-200 truncate pr-2">{setting.name}</span>
                  <button onClick={() => toggleBasketSetting(setting.id)} className="text-zinc-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="pt-4 border-t border-zinc-800">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">生成的提示词</h3>
            <button onClick={handleCopy} className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1 text-xs">
              {copied ? <CheckCircle2 className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {copied ? '已复制' : '复制'}
            </button>
          </div>
          <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 h-48 overflow-y-auto">
            <pre className="text-xs text-zinc-400 whitespace-pre-wrap font-mono leading-relaxed">
              {generatePrompt()}
            </pre>
          </div>
        </section>
      </div>

      <div className="p-4 border-t border-zinc-800 bg-zinc-900">
        <button 
          onClick={handleStartProject}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors font-medium"
        >
          <Play className="w-4 h-4" />
          <span>开启沉浸工作台</span>
        </button>
      </div>
    </div>
  );
}
