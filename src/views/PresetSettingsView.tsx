import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Plus, Search, Layers, ChevronRight, Copy, Check, Trash2, Edit2, Users, Settings as SettingsIcon } from 'lucide-react';
import { generateId } from '../lib/utils';
import { Preset } from '../types';

export function PresetSettingsView() {
  const { presets, characters, settings, addPreset, updatePreset, removePreset } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [editingPreset, setEditingPreset] = useState<Preset | null>(null);
  const [copied, setCopied] = useState(false);

  // For selection modals
  const [isSelectingCharacters, setIsSelectingCharacters] = useState(false);
  const [isSelectingSettings, setIsSelectingSettings] = useState(false);

  const filteredPresets = (presets || []).filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedPreset = (presets || []).find(p => p.id === selectedPresetId);

  const handleSavePreset = () => {
    if (!formData.name.trim()) return;
    if (editingPreset) {
      updatePreset(editingPreset.id, { ...formData });
    } else {
      addPreset({
        id: generateId(),
        name: formData.name,
        description: formData.description,
        characterIds: [],
        settingIds: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }
    setIsModalOpen(false);
  };

  const handleDeletePreset = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('确定要删除这个预制设定吗？')) {
      removePreset(id);
      if (selectedPresetId === id) {
        setSelectedPresetId(null);
      }
    }
  };

  const handleGeneratePrompt = () => {
    if (!selectedPreset) return;

    let prompt = `【预制设定：${selectedPreset.name}】\n`;
    if (selectedPreset.description) {
      prompt += `备注：${selectedPreset.description}\n\n`;
    }

    const selectedChars = characters.filter(c => selectedPreset.characterIds.includes(c.id));
    if (selectedChars.length > 0) {
      prompt += `=== 角色设定 ===\n`;
      selectedChars.forEach(char => {
        prompt += `[${char.name}]\n`;
        prompt += `${char.description}\n`;
        if (char.prompt) prompt += `提示词：${char.prompt}\n`;
        prompt += `\n`;
      });
    }

    const selectedSettings = settings.filter(s => selectedPreset.settingIds.includes(s.id));
    if (selectedSettings.length > 0) {
      prompt += `=== 世界设定 ===\n`;
      selectedSettings.forEach(setting => {
        prompt += `[${setting.name}]\n`;
        prompt += `${setting.content}\n\n`;
      });
    }

    navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleCharacterSelection = (charId: string) => {
    if (!selectedPreset) return;
    const newIds = selectedPreset.characterIds.includes(charId)
      ? selectedPreset.characterIds.filter(id => id !== charId)
      : [...selectedPreset.characterIds, charId];
    updatePreset(selectedPreset.id, { characterIds: newIds });
  };

  const toggleSettingSelection = (settingId: string) => {
    if (!selectedPreset) return;
    const newIds = selectedPreset.settingIds.includes(settingId)
      ? selectedPreset.settingIds.filter(id => id !== settingId)
      : [...selectedPreset.settingIds, settingId];
    updatePreset(selectedPreset.id, { settingIds: newIds });
  };

  return (
    <div className="flex h-full bg-zinc-950">
      {/* Left Panel - Preset List */}
      <div className="w-80 border-r border-zinc-800 flex flex-col bg-zinc-900/50">
        <div className="p-4 border-b border-zinc-800">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-zinc-100">预制设定</h2>
            <button
              onClick={() => {
                setEditingPreset(null);
                setFormData({ name: '', description: '' });
                setIsModalOpen(true);
              }}
              className="p-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg transition-colors"
              title="新建项目"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="搜索预制设定..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-9 pr-4 py-2 text-sm text-zinc-300 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {filteredPresets.map(preset => (
            <div
              key={preset.id}
              onClick={() => setSelectedPresetId(preset.id)}
              className={`p-3 rounded-xl cursor-pointer transition-all group ${
                selectedPresetId === preset.id
                  ? 'bg-indigo-500/10 border-indigo-500/50 border'
                  : 'bg-zinc-900 border border-zinc-800 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Layers className={`w-4 h-4 ${selectedPresetId === preset.id ? 'text-indigo-400' : 'text-zinc-500'}`} />
                  <h3 className="font-medium text-zinc-200">{preset.name}</h3>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingPreset(preset);
                      setFormData({ name: preset.name, description: preset.description });
                      setIsModalOpen(true);
                    }}
                    className="p-1 text-zinc-400 hover:text-indigo-400 transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => handleDeletePreset(preset.id, e)}
                    className="p-1 text-zinc-400 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              {preset.description && (
                <p className="text-xs text-zinc-500 mt-2 line-clamp-2">{preset.description}</p>
              )}
              <div className="flex gap-3 mt-3 text-xs text-zinc-500">
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  {preset.characterIds.length}
                </span>
                <span className="flex items-center gap-1">
                  <SettingsIcon className="w-3 h-3" />
                  {preset.settingIds.length}
                </span>
              </div>
            </div>
          ))}
          {filteredPresets.length === 0 && (
            <div className="text-center text-zinc-500 text-sm py-8">
              暂无预制设定
            </div>
          )}
        </div>
      </div>

      {/* Right Panel - Preset Details */}
      <div className="flex-1 flex flex-col bg-zinc-950">
        {selectedPreset ? (
          <>
            <div className="p-6 border-b border-zinc-800 flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold text-zinc-100 mb-2">{selectedPreset.name}</h2>
                <p className="text-zinc-400">{selectedPreset.description || '暂无备注'}</p>
              </div>
              <button
                onClick={handleGeneratePrompt}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg transition-colors font-medium"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? '已复制' : '一键输出提示词'}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* Characters Section */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-zinc-200 flex items-center gap-2">
                    <Users className="w-5 h-5 text-indigo-400" />
                    包含的角色
                  </h3>
                  <button
                    onClick={() => setIsSelectingCharacters(true)}
                    className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    添加角色
                  </button>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {selectedPreset.characterIds.map(id => {
                    const char = characters.find(c => c.id === id);
                    if (!char) return null;
                    return (
                      <div key={char.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 relative group">
                        <button
                          onClick={() => toggleCharacterSelection(char.id)}
                          className="absolute top-2 right-2 p-1.5 bg-red-500/10 text-red-400 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/20"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <div className="flex items-center gap-3 mb-2">
                          {char.avatar ? (
                            <img src={char.avatar} alt={char.name} className="w-10 h-10 rounded-lg object-cover" />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center">
                              <Users className="w-5 h-5 text-zinc-500" />
                            </div>
                          )}
                          <h4 className="font-medium text-zinc-200 truncate">{char.name}</h4>
                        </div>
                        <p className="text-xs text-zinc-500 line-clamp-2">{char.description}</p>
                      </div>
                    );
                  })}
                  {selectedPreset.characterIds.length === 0 && (
                    <div className="col-span-full text-center py-8 text-zinc-500 bg-zinc-900/50 rounded-xl border border-zinc-800 border-dashed">
                      尚未添加任何角色
                    </div>
                  )}
                </div>
              </section>

              {/* Settings Section */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-zinc-200 flex items-center gap-2">
                    <SettingsIcon className="w-5 h-5 text-indigo-400" />
                    包含的世界设定
                  </h3>
                  <button
                    onClick={() => setIsSelectingSettings(true)}
                    className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    添加设定
                  </button>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {selectedPreset.settingIds.map(id => {
                    const setting = settings.find(s => s.id === id);
                    if (!setting) return null;
                    return (
                      <div key={setting.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 relative group">
                        <button
                          onClick={() => toggleSettingSelection(setting.id)}
                          className="absolute top-2 right-2 p-1.5 bg-red-500/10 text-red-400 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/20"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <h4 className="font-medium text-zinc-200 mb-2 truncate">{setting.name}</h4>
                        <p className="text-xs text-zinc-500 line-clamp-2">{setting.content}</p>
                      </div>
                    );
                  })}
                  {selectedPreset.settingIds.length === 0 && (
                    <div className="col-span-full text-center py-8 text-zinc-500 bg-zinc-900/50 rounded-xl border border-zinc-800 border-dashed">
                      尚未添加任何世界设定
                    </div>
                  )}
                </div>
              </section>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-zinc-500">
            <Layers className="w-16 h-16 mb-4 opacity-20" />
            <p>选择一个预制设定或新建项目</p>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">
                {editingPreset ? '编辑预制设定' : '新建项目'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-white transition-colors">
                <Plus className="w-5 h-5 rotate-45" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1.5">项目名称</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-zinc-100 focus:outline-none focus:border-indigo-500 transition-colors"
                  placeholder="输入项目名称..."
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1.5">项目备注</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-zinc-100 focus:outline-none focus:border-indigo-500 transition-colors resize-none h-24"
                  placeholder="输入项目备注..."
                />
              </div>
            </div>
            <div className="p-4 border-t border-zinc-800 flex justify-end gap-3 bg-zinc-950/50">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSavePreset}
                disabled={!formData.name.trim()}
                className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Character Selection Modal */}
      {isSelectingCharacters && selectedPreset && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
            <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">选择角色</h3>
              <button onClick={() => setIsSelectingCharacters(false)} className="text-zinc-400 hover:text-white transition-colors">
                <Plus className="w-5 h-5 rotate-45" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
              {characters.map(char => {
                const isSelected = selectedPreset.characterIds.includes(char.id);
                return (
                  <div
                    key={char.id}
                    onClick={() => toggleCharacterSelection(char.id)}
                    className={`p-4 rounded-xl cursor-pointer border transition-all relative ${
                      isSelected 
                        ? 'bg-indigo-500/10 border-indigo-500' 
                        : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      {char.avatar ? (
                        <img src={char.avatar} alt={char.name} className="w-10 h-10 rounded-lg object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center">
                          <Users className="w-5 h-5 text-zinc-500" />
                        </div>
                      )}
                      <h4 className="font-medium text-zinc-200 truncate pr-6">{char.name}</h4>
                    </div>
                    {isSelected && (
                      <div className="absolute top-4 right-4 w-5 h-5 bg-indigo-500 rounded-full flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="p-4 border-t border-zinc-800 flex justify-end bg-zinc-950/50">
              <button
                onClick={() => setIsSelectingCharacters(false)}
                className="px-6 py-2 bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-medium rounded-lg transition-colors"
              >
                完成
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Setting Selection Modal */}
      {isSelectingSettings && selectedPreset && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
            <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">选择世界设定</h3>
              <button onClick={() => setIsSelectingSettings(false)} className="text-zinc-400 hover:text-white transition-colors">
                <Plus className="w-5 h-5 rotate-45" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
              {settings.map(setting => {
                const isSelected = selectedPreset.settingIds.includes(setting.id);
                return (
                  <div
                    key={setting.id}
                    onClick={() => toggleSettingSelection(setting.id)}
                    className={`p-4 rounded-xl cursor-pointer border transition-all relative ${
                      isSelected 
                        ? 'bg-indigo-500/10 border-indigo-500' 
                        : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                    }`}
                  >
                    <h4 className="font-medium text-zinc-200 mb-2 truncate pr-6">{setting.name}</h4>
                    <p className="text-xs text-zinc-500 line-clamp-2">{setting.content}</p>
                    {isSelected && (
                      <div className="absolute top-4 right-4 w-5 h-5 bg-indigo-500 rounded-full flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="p-4 border-t border-zinc-800 flex justify-end bg-zinc-950/50">
              <button
                onClick={() => setIsSelectingSettings(false)}
                className="px-6 py-2 bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-medium rounded-lg transition-colors"
              >
                完成
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
