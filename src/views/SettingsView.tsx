import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Plus, Search, Filter, Check, Globe, Type, Gamepad2, Folder as FolderIcon, ArrowLeft, Edit, Trash2, X } from 'lucide-react';
import { cn, generateId } from '../lib/utils';
import { Setting, SettingCategory } from '../types';

export function SettingsView() {
  const { settings, folders, tags, basket, toggleBasketSetting, addSetting, updateSetting, removeSetting, addFolder, removeFolder, addTag } = useAppStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<SettingCategory | 'all'>('all');
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);

  // Setting Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSetting, setEditingSetting] = useState<Setting | null>(null);
  const [formData, setFormData] = useState<{name: string, content: string, category: SettingCategory, tags: string[]}>({ 
    name: '', content: '', category: 'world', tags: [] 
  });
  const [newTagInput, setNewTagInput] = useState('');

  // Folder Modal
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [folderName, setFolderName] = useState('');

  const currentFolders = folders.filter(f => f.type === 'setting' && f.parentId === currentFolderId);
  const currentSettings = settings.filter(s => s.folderId === currentFolderId);

  const filteredSettings = currentSettings.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          s.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'all' || s.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const handleOpenModal = (setting?: Setting) => {
    if (setting) {
      setEditingSetting(setting);
      setFormData({ name: setting.name, content: setting.content, category: setting.category, tags: setting.tags });
    } else {
      setEditingSetting(null);
      setFormData({ name: '', content: '', category: activeCategory === 'all' ? 'world' : activeCategory, tags: [] });
    }
    setIsModalOpen(true);
  };

  const handleSaveSetting = () => {
    if (!formData.name.trim()) return;
    if (editingSetting) {
      updateSetting(editingSetting.id, { ...formData });
    } else {
      addSetting({
        id: generateId(),
        folderId: currentFolderId,
        name: formData.name,
        content: formData.content,
        category: formData.category,
        tags: formData.tags,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }
    setIsModalOpen(false);
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newTagInput.trim()) {
      e.preventDefault();
      const tagName = newTagInput.trim();
      let tag = tags.find(t => t.name === tagName);
      if (!tag) {
        tag = { id: generateId(), name: tagName, color: '#10b981' };
        addTag(tag);
      }
      if (!formData.tags.includes(tag.id)) {
        setFormData(prev => ({ ...prev, tags: [...prev.tags, tag!.id] }));
      }
      setNewTagInput('');
    }
  };

  const handleRemoveTag = (tagId: string) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(id => id !== tagId) }));
  };

  const handleCreateFolder = () => {
    if (!folderName.trim()) return;
    addFolder({
      id: generateId(),
      parentId: currentFolderId,
      name: folderName,
      type: 'setting'
    });
    setFolderName('');
    setIsFolderModalOpen(false);
  };

  // Drag and Drop
  const handleDragStart = (e: React.DragEvent, id: string, type: 'setting' | 'folder') => {
    e.dataTransfer.setData('application/json', JSON.stringify({ id, type }));
  };

  const handleDrop = (e: React.DragEvent, targetFolderId: string | null) => {
    e.preventDefault();
    try {
      const data = JSON.parse(e.dataTransfer.getData('application/json'));
      if (data.type === 'setting') {
        updateSetting(data.id, { folderId: targetFolderId });
      }
    } catch (err) {
      // Ignore
    }
  };

  const categories = [
    { id: 'all', label: '全部', icon: null },
    { id: 'world', label: '世界观', icon: Globe },
    { id: 'style', label: '文风设定', icon: Type },
    { id: 'mode', label: '交互模式', icon: Gamepad2 },
  ] as const;

  return (
    <div className="flex flex-col h-full bg-zinc-950 relative">
      <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {currentFolderId && (
            <button 
              onClick={() => {
                const current = folders.find(f => f.id === currentFolderId);
                setCurrentFolderId(current?.parentId || null);
              }}
              className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                const current = folders.find(f => f.id === currentFolderId);
                handleDrop(e, current?.parentId || null);
              }}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div>
            <h1 className="text-2xl font-bold text-white">
              {currentFolderId ? folders.find(f => f.id === currentFolderId)?.name : '世界设定'}
            </h1>
            <p className="text-zinc-500 text-sm mt-1">管理背景、文风与交互模式</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsFolderModalOpen(true)}
            className="bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
          >
            <FolderIcon className="w-4 h-4" />
            <span>新建文件夹</span>
          </button>
          <button 
            onClick={() => handleOpenModal()}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>新建设定</span>
          </button>
        </div>
      </div>

      <div className="p-6 flex flex-col gap-4">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {categories.map(cat => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id as any)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap",
                  isActive 
                    ? "bg-zinc-100 text-zinc-900" 
                    : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                )}
              >
                {Icon && <Icon className="w-4 h-4" />}
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
          <input 
            type="text" 
            placeholder="搜索设定名称或内容..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-2.5 pl-10 pr-4 text-zinc-200 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 pt-0">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Render Folders */}
          {currentFolders.map(folder => (
            <div 
              key={folder.id} 
              onClick={() => setCurrentFolderId(folder.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, folder.id)}
              className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 flex items-center gap-4 cursor-pointer hover:border-emerald-500/50 hover:bg-zinc-900 transition-all group"
            >
              <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-400">
                <FolderIcon className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-medium text-zinc-200">{folder.name}</h3>
                <p className="text-xs text-zinc-500">{settings.filter(s => s.folderId === folder.id).length} 个设定</p>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); removeFolder(folder.id); }}
                className="opacity-0 group-hover:opacity-100 p-2 text-zinc-500 hover:text-red-400 transition-opacity"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

          {/* Render Settings */}
          {filteredSettings.map(setting => {
            const inBasket = basket.settingIds.includes(setting.id);
            const CatIcon = categories.find(c => c.id === setting.category)?.icon || Globe;
            
            return (
              <div 
                key={setting.id} 
                draggable
                onDragStart={(e) => handleDragStart(e, setting.id, 'setting')}
                className={cn(
                  "bg-zinc-900 border rounded-2xl overflow-hidden transition-all group flex flex-col cursor-grab active:cursor-grabbing",
                  inBasket ? "border-emerald-500 ring-1 ring-emerald-500" : "border-zinc-800 hover:border-zinc-700"
                )}
              >
                <div className="p-5 flex-1 flex flex-col relative">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-2 text-emerald-400 bg-emerald-400/10 px-2.5 py-1 rounded-md text-xs font-medium">
                      <CatIcon className="w-3.5 h-3.5" />
                      {categories.find(c => c.id === setting.category)?.label}
                    </div>
                    
                    {/* Selection Checkbox */}
                    <button 
                      onClick={(e) => { e.stopPropagation(); toggleBasketSetting(setting.id); }}
                      className={cn(
                        "w-6 h-6 rounded-md border flex items-center justify-center transition-all",
                        inBasket 
                          ? "bg-emerald-500 border-emerald-500 text-white" 
                          : "bg-zinc-800 border-zinc-600 text-transparent hover:border-white"
                      )}
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <h3 className="text-lg font-bold text-zinc-100 mb-2 pr-12">{setting.name}</h3>
                  <p className="text-sm text-zinc-400 line-clamp-3 flex-1">{setting.content}</p>
                  
                  <div className="mt-4 flex flex-wrap gap-1">
                    {setting.tags.map(tagId => {
                      const tag = tags.find(t => t.id === tagId);
                      if (!tag) return null;
                      return (
                        <span key={tagId} className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300">
                          {tag.name}
                        </span>
                      );
                    })}
                  </div>

                  {/* Edit/Delete Actions */}
                  <div className="absolute top-14 right-5 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={(e) => { e.stopPropagation(); handleOpenModal(setting); }} className="p-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-md">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); removeSetting(setting.id); }} className="p-1.5 bg-zinc-800 hover:bg-red-500/20 text-red-400 rounded-md">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {currentFolders.length === 0 && filteredSettings.length === 0 && (
          <div className="text-center py-20 text-zinc-500">
            此文件夹为空
          </div>
        )}
      </div>

      {/* Setting Modal */}
      {isModalOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-2xl flex flex-col max-h-full shadow-2xl">
            <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
              <h2 className="text-xl font-bold">{editingSetting ? '编辑设定' : '新建设定'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-500 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-zinc-400 mb-1">设定名称</label>
                  <input 
                    type="text" 
                    value={formData.name} 
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
                    placeholder="输入设定名称"
                  />
                </div>
                <div className="w-48">
                  <label className="block text-sm font-medium text-zinc-400 mb-1">分类</label>
                  <select 
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value as SettingCategory})}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none appearance-none"
                  >
                    <option value="world">世界观</option>
                    <option value="style">文风设定</option>
                    <option value="mode">交互模式</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1">设定内容</label>
                <textarea 
                  value={formData.content} 
                  onChange={e => setFormData({...formData, content: e.target.value})}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none resize-none h-40 font-mono text-sm"
                  placeholder="输入详细的设定内容或提示词..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1">标签</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.tags.map(tagId => {
                    const tag = tags.find(t => t.id === tagId);
                    if (!tag) return null;
                    return (
                      <span key={tagId} className="flex items-center gap-1 bg-zinc-800 text-zinc-200 px-2 py-1 rounded-md text-sm">
                        {tag.name}
                        <button onClick={() => handleRemoveTag(tagId)} className="text-zinc-500 hover:text-red-400"><X className="w-3 h-3" /></button>
                      </span>
                    );
                  })}
                </div>
                <input 
                  type="text" 
                  value={newTagInput} 
                  onChange={e => setNewTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
                  placeholder="输入标签名称并按回车添加"
                />
              </div>
            </div>
            <div className="p-6 border-t border-zinc-800 flex justify-end gap-3">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg text-zinc-400 hover:text-white transition-colors">取消</button>
              <button onClick={handleSaveSetting} className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg transition-colors">保存</button>
            </div>
          </div>
        </div>
      )}

      {/* Folder Modal */}
      {isFolderModalOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md shadow-2xl">
            <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
              <h2 className="text-xl font-bold">新建文件夹</h2>
              <button onClick={() => setIsFolderModalOpen(false)} className="text-zinc-500 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <input 
                type="text" 
                value={folderName} 
                onChange={e => setFolderName(e.target.value)}
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleCreateFolder()}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 focus:border-emerald-500 focus:outline-none"
                placeholder="输入文件夹名称"
              />
            </div>
            <div className="p-6 border-t border-zinc-800 flex justify-end gap-3">
              <button onClick={() => setIsFolderModalOpen(false)} className="px-4 py-2 rounded-lg text-zinc-400 hover:text-white transition-colors">取消</button>
              <button onClick={handleCreateFolder} className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg transition-colors">创建</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

