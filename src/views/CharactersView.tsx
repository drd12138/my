import React, { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Plus, Search, Filter, Check, Image as ImageIcon, Folder as FolderIcon, ArrowLeft, Edit, Trash2, X, Upload } from 'lucide-react';
import { cn, generateId } from '../lib/utils';
import { Character, Folder } from '../types';

export function CharactersView() {
  const { characters, folders, tags, basket, toggleBasketCharacter, addCharacter, updateCharacter, removeCharacter, addFolder, removeFolder, addTag } = useAppStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);

  // Character Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingChar, setEditingChar] = useState<Character | null>(null);
  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    prompt: string;
    tags: string[];
    avatar?: string;
    images: { id: string; url: string; tags: string[]; note: string }[];
  }>({ name: '', description: '', prompt: '', tags: [], avatar: '', images: [] });
  const [newTagInput, setNewTagInput] = useState('');

  // Folder Modal
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [folderName, setFolderName] = useState('');

  const currentFolders = folders.filter(f => f.type === 'character' && f.parentId === currentFolderId);
  const currentCharacters = characters.filter(c => c.folderId === currentFolderId);

  const filteredCharacters = currentCharacters.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTags = selectedTags.length === 0 || selectedTags.every(tagId => c.tags.includes(tagId));
    return matchesSearch && matchesTags;
  });

  const handleOpenModal = (char?: Character) => {
    if (char) {
      setEditingChar(char);
      setFormData({ 
        name: char.name, 
        description: char.description, 
        prompt: char.prompt, 
        tags: char.tags,
        avatar: char.avatar || '',
        images: char.images || []
      });
    } else {
      setEditingChar(null);
      setFormData({ name: '', description: '', prompt: '', tags: [], avatar: '', images: [] });
    }
    setIsModalOpen(true);
  };

  const handleSaveCharacter = () => {
    if (!formData.name.trim()) return;
    if (editingChar) {
      updateCharacter(editingChar.id, { ...formData });
    } else {
      addCharacter({
        id: generateId(),
        folderId: currentFolderId,
        name: formData.name,
        description: formData.description,
        prompt: formData.prompt,
        tags: formData.tags,
        avatar: formData.avatar,
        images: formData.images,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
    }
    setIsModalOpen(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, callback: (base64: string) => void) => {
    const files = Array.from(e.target.files || []) as File[];
    if (files.length > 0) {
      files.forEach((file) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          callback(event.target?.result as string);
        };
        reader.readAsDataURL(file);
      });
    }
    e.target.value = '';
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newTagInput.trim()) {
      e.preventDefault();
      const tagName = newTagInput.trim();
      let tag = tags.find(t => t.name === tagName);
      if (!tag) {
        tag = { id: generateId(), name: tagName, color: '#4f46e5' };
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
      type: 'character'
    });
    setFolderName('');
    setIsFolderModalOpen(false);
  };

  // Drag and Drop
  const handleDragStart = (e: React.DragEvent, id: string, type: 'character' | 'folder') => {
    e.dataTransfer.setData('application/json', JSON.stringify({ id, type }));
  };

  const handleDrop = (e: React.DragEvent, targetFolderId: string | null) => {
    e.preventDefault();
    try {
      const data = JSON.parse(e.dataTransfer.getData('application/json'));
      if (data.type === 'character') {
        updateCharacter(data.id, { folderId: targetFolderId });
      }
      // Note: Moving folders into folders can be added here if needed
    } catch (err) {
      // Ignore
    }
  };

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
              {currentFolderId ? folders.find(f => f.id === currentFolderId)?.name : '角色管理'}
            </h1>
            <p className="text-zinc-500 text-sm mt-1">管理你的互动角色卡片</p>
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
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>新建角色</span>
          </button>
        </div>
      </div>

      <div className="p-6 flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
          <input 
            type="text" 
            placeholder="搜索角色名称或简介..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-2.5 pl-10 pr-4 text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 pt-0">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {/* Render Folders */}
          {currentFolders.map(folder => (
            <div 
              key={folder.id} 
              onClick={() => setCurrentFolderId(folder.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, folder.id)}
              className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 flex items-center gap-4 cursor-pointer hover:border-indigo-500/50 hover:bg-zinc-900 transition-all group"
            >
              <div className="w-12 h-12 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400">
                <FolderIcon className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-medium text-zinc-200">{folder.name}</h3>
                <p className="text-xs text-zinc-500">{characters.filter(c => c.folderId === folder.id).length} 个角色</p>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); removeFolder(folder.id); }}
                className="opacity-0 group-hover:opacity-100 p-2 text-zinc-500 hover:text-red-400 transition-opacity"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

          {/* Render Characters */}
          {filteredCharacters.map(char => {
            const inBasket = basket.characterIds.includes(char.id);
            return (
              <div 
                key={char.id} 
                draggable
                onDragStart={(e) => handleDragStart(e, char.id, 'character')}
                className={cn(
                  "bg-zinc-900 border rounded-2xl overflow-hidden transition-all group flex flex-col cursor-grab active:cursor-grabbing",
                  inBasket ? "border-indigo-500 ring-1 ring-indigo-500" : "border-zinc-800 hover:border-zinc-700"
                )}
              >
                <div className="aspect-square bg-zinc-800 relative flex items-center justify-center">
                  {char.avatar ? (
                    <img src={char.avatar} alt={char.name} className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="w-12 h-12 text-zinc-700" />
                  )}
                  
                  {/* Selection Checkbox */}
                  <button 
                    onClick={(e) => { e.stopPropagation(); toggleBasketCharacter(char.id); }}
                    className={cn(
                      "absolute top-3 left-3 w-6 h-6 rounded-md border flex items-center justify-center transition-all shadow-lg",
                      inBasket 
                        ? "bg-indigo-500 border-indigo-500 text-white" 
                        : "bg-black/50 border-zinc-500 text-transparent opacity-0 group-hover:opacity-100 hover:border-white"
                    )}
                  >
                    <Check className="w-4 h-4" />
                  </button>

                  {/* Edit/Delete Actions */}
                  <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={(e) => { e.stopPropagation(); handleOpenModal(char); }} className="p-1.5 bg-black/50 hover:bg-black/80 text-white rounded-md backdrop-blur-sm">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); removeCharacter(char.id); }} className="p-1.5 bg-black/50 hover:bg-red-500/80 text-white rounded-md backdrop-blur-sm">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="text-lg font-bold text-zinc-100 truncate">{char.name}</h3>
                  <p className="text-sm text-zinc-400 mt-1 line-clamp-2 flex-1">{char.description}</p>
                  <div className="mt-4 flex flex-wrap gap-1">
                    {char.tags.map(tagId => {
                      const tag = tags.find(t => t.id === tagId);
                      if (!tag) return null;
                      return (
                        <span key={tagId} className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300">
                          {tag.name}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        {currentFolders.length === 0 && filteredCharacters.length === 0 && (
          <div className="text-center py-20 text-zinc-500">
            此文件夹为空
          </div>
        )}
      </div>

      {/* Character Modal */}
      {isModalOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-2xl flex flex-col max-h-full shadow-2xl">
            <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
              <h2 className="text-xl font-bold">{editingChar ? '编辑角色' : '新建角色'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-500 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              <div className="flex gap-4">
                <div className="w-32 h-32 bg-zinc-950 border border-zinc-800 rounded-xl flex-shrink-0 relative overflow-hidden group">
                  {formData.avatar ? (
                    <img src={formData.avatar} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-zinc-500">
                      <ImageIcon className="w-8 h-8 mb-2" />
                      <span className="text-xs">添加封面</span>
                    </div>
                  )}
                  <label className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                    <Upload className="w-6 h-6 text-white" />
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, (base64) => setFormData({ ...formData, avatar: base64 }))} />
                  </label>
                  {formData.avatar && (
                    <button onClick={() => setFormData({ ...formData, avatar: '' })} className="absolute top-1 right-1 p-1 bg-black/50 text-white rounded-md opacity-0 group-hover:opacity-100">
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <div className="flex-1 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">角色名称</label>
                    <input 
                      type="text" 
                      value={formData.name} 
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 focus:border-indigo-500 focus:outline-none"
                      placeholder="输入角色名称"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">角色简介</label>
                    <textarea 
                      value={formData.description} 
                      onChange={e => setFormData({...formData, description: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 focus:border-indigo-500 focus:outline-none resize-none h-14"
                      placeholder="简短描述该角色..."
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1">提示词 (Prompt)</label>
                <textarea 
                  value={formData.prompt} 
                  onChange={e => setFormData({...formData, prompt: e.target.value})}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 focus:border-indigo-500 focus:outline-none resize-none h-40 font-mono text-sm"
                  placeholder="输入用于 AI 的详细设定提示词..."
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
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 focus:border-indigo-500 focus:outline-none"
                  placeholder="输入标签名称并按回车添加"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-zinc-400">角色图集 (含标签与备注)</label>
                  <label className="cursor-pointer bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 transition-colors">
                    <Plus className="w-3 h-3" />
                    添加图片
                    <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleImageUpload(e, (base64) => {
                      setFormData(prev => ({
                        ...prev,
                        images: [...prev.images, { id: generateId(), url: base64, tags: [], note: '' }]
                      }));
                    })} />
                  </label>
                </div>
                <div className="space-y-3">
                  {formData.images.map((img, index) => (
                    <div key={img.id} className="flex gap-3 bg-zinc-950 border border-zinc-800 p-3 rounded-xl relative group">
                      <img src={img.url} className="w-20 h-20 object-cover rounded-lg bg-zinc-900" alt="gallery" />
                      <div className="flex-1 space-y-2">
                        <input 
                          type="text" 
                          placeholder="图片备注 (例如: 战斗形态)" 
                          value={img.note}
                          onChange={(e) => {
                            const newImages = [...formData.images];
                            newImages[index].note = e.target.value;
                            setFormData({ ...formData, images: newImages });
                          }}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-2 py-1.5 text-sm text-zinc-200 focus:border-indigo-500 focus:outline-none"
                        />
                        <div className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-2 py-1.5 flex flex-wrap gap-1.5 items-center focus-within:border-indigo-500 transition-colors">
                          {img.tags.map((tag, tagIndex) => (
                            <span key={tagIndex} className="inline-flex items-center gap-1 bg-zinc-800 border border-zinc-700 text-zinc-300 px-1.5 py-0.5 rounded text-xs">
                              {tag}
                              <button 
                                onClick={() => {
                                  const newImages = [...formData.images];
                                  newImages[index].tags = newImages[index].tags.filter((_, i) => i !== tagIndex);
                                  setFormData({ ...formData, images: newImages });
                                }}
                                className="hover:text-red-400"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                          <input 
                            type="text" 
                            placeholder={img.tags.length === 0 ? "添加标签 (回车)" : ""} 
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                                e.preventDefault();
                                const newTag = e.currentTarget.value.trim();
                                const newImages = [...formData.images];
                                if (!newImages[index].tags.includes(newTag)) {
                                  newImages[index].tags.push(newTag);
                                  setFormData({ ...formData, images: newImages });
                                }
                                e.currentTarget.value = '';
                              }
                            }}
                            className="flex-1 min-w-[80px] bg-transparent border-none text-xs text-zinc-200 focus:outline-none placeholder:text-zinc-600"
                          />
                        </div>
                      </div>
                      <button 
                        onClick={() => {
                          const newImages = [...formData.images];
                          newImages.splice(index, 1);
                          setFormData({ ...formData, images: newImages });
                        }} 
                        className="absolute top-2 right-2 p-1.5 bg-red-500/10 text-red-400 rounded-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/20"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {formData.images.length === 0 && (
                    <div className="text-center py-6 text-zinc-600 text-sm border border-dashed border-zinc-800 rounded-xl">
                      暂无图片，点击上方按钮添加
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-zinc-800 flex justify-end gap-3">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg text-zinc-400 hover:text-white transition-colors">取消</button>
              <button onClick={handleSaveCharacter} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg transition-colors">保存</button>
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
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-zinc-100 focus:border-indigo-500 focus:outline-none"
                placeholder="输入文件夹名称"
              />
            </div>
            <div className="p-6 border-t border-zinc-800 flex justify-end gap-3">
              <button onClick={() => setIsFolderModalOpen(false)} className="px-4 py-2 rounded-lg text-zinc-400 hover:text-white transition-colors">取消</button>
              <button onClick={handleCreateFolder} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg transition-colors">创建</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

