import React, { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Send, Plus, ChevronRight, ChevronLeft, FileText, Settings as SettingsIcon, Users, BookOpen, Image as ImageIcon, X, Tag as TagIcon, Trash2 } from 'lucide-react';
import { cn, generateId, formatDate } from '../lib/utils';
import { ChatMessage, Project, StorySummary } from '../types';

function MessageItem({ 
  msg, 
  updateMessageField, 
  handleRemoveSummaryTag, 
  handleAddSummaryTag 
}: { 
  key?: React.Key,
  msg: ChatMessage, 
  updateMessageField: (id: string, field: keyof ChatMessage, value: any) => void,
  handleRemoveSummaryTag: (id: string, tag: string) => void,
  handleAddSummaryTag: (id: string, tag: string) => void
}) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    if (files.length > 0) {
      const newImages: string[] = [];
      let loadedCount = 0;
      
      files.forEach((file) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64 = event.target?.result as string;
          newImages.push(base64);
          loadedCount++;
          
          if (loadedCount === files.length) {
            updateMessageField(msg.id, 'images', [...(msg.images || []), ...newImages]);
            setActiveImageIndex((msg.images || []).length);
          }
        };
        reader.readAsDataURL(file);
      });
    }
    // Reset input
    e.target.value = '';
  };

  const images = msg.images || [];

  return (
    <div className="flex border-b border-zinc-800/50 group">
      {/* Story Segment */}
      <div className="flex-1 p-6 flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-zinc-500">
              {msg.role === 'user' ? '我' : 'AI'}
            </span>
            <span className="text-[10px] text-zinc-700">{formatDate(msg.timestamp)}</span>
          </div>
          <label className="cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-zinc-800 rounded-md text-zinc-400 hover:text-zinc-200 flex items-center gap-1 text-xs">
            <ImageIcon className="w-3.5 h-3.5" />
            添加图片
            <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} />
          </label>
        </div>
        <div className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">
          {msg.content}
        </div>
        
        {images.length > 0 && (
          <div className="mt-6 flex flex-col items-center bg-zinc-900/30 rounded-xl p-4 border border-zinc-800/50">
            {/* Main Image */}
            <div className="relative w-full max-w-lg aspect-video bg-zinc-950/50 rounded-lg overflow-hidden border border-zinc-800/80 flex items-center justify-center mb-4 group/image">
              <img src={images[activeImageIndex]} alt="Story visual" className="max-w-full max-h-full object-contain" />
              
              {/* Left/Right Arrows */}
              {images.length > 1 && (
                <>
                  <button 
                    onClick={() => setActiveImageIndex(i => i > 0 ? i - 1 : images.length - 1)}
                    className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-black/80 text-white rounded-full backdrop-blur-sm transition-colors opacity-0 group-hover/image:opacity-100"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => setActiveImageIndex(i => i < images.length - 1 ? i + 1 : 0)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-black/80 text-white rounded-full backdrop-blur-sm transition-colors opacity-0 group-hover/image:opacity-100"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
              
              {/* Delete Image Button */}
              <button 
                onClick={() => {
                  const newImages = images.filter((_, i) => i !== activeImageIndex);
                  updateMessageField(msg.id, 'images', newImages);
                  if (activeImageIndex >= newImages.length) {
                    setActiveImageIndex(Math.max(0, newImages.length - 1));
                  }
                }}
                className="absolute top-2 right-2 p-1.5 bg-red-500/80 hover:bg-red-600 text-white rounded-md backdrop-blur-sm transition-colors opacity-0 group-hover/image:opacity-100"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            
            {/* Thumbnails (LOL skin style) */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto max-w-full pb-2 px-2 snap-x scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-transparent">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImageIndex(i)}
                    className={cn(
                      "relative w-16 h-16 flex-shrink-0 rounded-md overflow-hidden border-2 transition-all snap-center",
                      activeImageIndex === i ? "border-indigo-500 scale-105 shadow-lg shadow-indigo-500/20" : "border-transparent opacity-50 hover:opacity-100"
                    )}
                  >
                    <img src={img} alt={`Thumbnail ${i}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Summary Segment */}
      <div className="w-80 p-6 border-l border-zinc-800 bg-zinc-900/30 flex flex-col gap-3">
        <textarea
          value={msg.summary || ''}
          onChange={(e) => updateMessageField(msg.id, 'summary', e.target.value)}
          placeholder="输入这段剧情的总结..."
          className="w-full bg-zinc-900/50 border border-zinc-800 rounded-lg resize-none min-h-[80px] text-sm text-zinc-300 p-3 focus:outline-none focus:border-emerald-500 transition-colors"
        />
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(msg.summaryTags || []).map(tag => (
              <span key={tag} className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-md text-xs">
                {tag}
                <button onClick={() => handleRemoveSummaryTag(msg.id, tag)} className="hover:text-emerald-300">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="relative">
            <TagIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
            <input
              type="text"
              placeholder="添加标签 (回车)"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddSummaryTag(msg.id, e.currentTarget.value);
                  e.currentTarget.value = '';
                }
              }}
              className="w-full bg-zinc-900/50 border border-zinc-800 rounded-md py-1.5 pl-8 pr-2 text-xs text-zinc-300 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function WorkspaceView() {
  const { projects, characters, settings, updateProject } = useAppStore();
  const [activeProjectId, setActiveProjectId] = useState<string | null>(projects[0]?.id || null);
  const [inputMessage, setInputMessage] = useState('');
  const [inputImages, setInputImages] = useState<string[]>([]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeProject = projects.find(p => p.id === activeProjectId);

  if (!activeProject) {
    return (
      <div className="h-full flex items-center justify-center bg-zinc-950 text-zinc-500">
        <div className="text-center">
          <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-20" />
          <p>没有进行中的项目</p>
          <p className="text-sm mt-2">请从菜篮子创建一个新项目</p>
        </div>
      </div>
    );
  }

  const projectCharacters = characters.filter(c => activeProject.characterIds.includes(c.id));
  const projectSettings = settings.filter(s => activeProject.settingIds.includes(s.id));

  const handleSendMessage = () => {
    if (!inputMessage.trim() && inputImages.length === 0) return;

    const newMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: inputMessage.trim(),
      images: inputImages.length > 0 ? [...inputImages] : undefined,
      timestamp: Date.now(),
      summary: '',
      summaryTags: [],
    };

    updateProject(activeProject.id, {
      messages: [...activeProject.messages, newMessage]
    });
    setInputMessage('');
    setInputImages([]);
    
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    if (files.length > 0) {
      files.forEach((file) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          setInputImages(prev => [...prev, event.target?.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
    e.target.value = '';
  };

  const updateMessageField = (msgId: string, field: keyof ChatMessage, value: any) => {
    const updatedMessages = activeProject.messages.map(msg => 
      msg.id === msgId ? { ...msg, [field]: value } : msg
    );
    updateProject(activeProject.id, { messages: updatedMessages });
  };

  const handleAddSummaryTag = (msgId: string, tag: string) => {
    if (!tag.trim()) return;
    const msg = activeProject.messages.find(m => m.id === msgId);
    if (msg && !msg.summaryTags?.includes(tag)) {
      updateMessageField(msgId, 'summaryTags', [...(msg.summaryTags || []), tag.trim()]);
    }
  };

  const handleRemoveSummaryTag = (msgId: string, tagToRemove: string) => {
    const msg = activeProject.messages.find(m => m.id === msgId);
    if (msg) {
      updateMessageField(msgId, 'summaryTags', (msg.summaryTags || []).filter(t => t !== tagToRemove));
    }
  };

  return (
    <div className="flex h-full w-full bg-zinc-950 overflow-hidden">
      {/* Left Column: Context (Characters & Settings) */}
      <div className="w-64 flex flex-col border-r border-zinc-800 bg-zinc-900/30 flex-shrink-0">
        <div className="p-4 border-b border-zinc-800">
          <h2 className="font-bold text-zinc-100 truncate">{activeProject.name}</h2>
          <p className="text-xs text-zinc-500 mt-1">上下文参考</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <section>
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Users className="w-3 h-3" />
              登场角色
            </h3>
            <div className="space-y-3">
              {projectCharacters.map(char => (
                <div key={char.id} className="bg-zinc-900 border border-zinc-800 p-3 rounded-lg">
                  <div className="font-medium text-sm text-zinc-200 mb-1">{char.name}</div>
                  <div className="text-xs text-zinc-500 line-clamp-3">{char.description}</div>
                </div>
              ))}
              {projectCharacters.length === 0 && <div className="text-xs text-zinc-600">无角色</div>}
            </div>
          </section>

          <section>
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3 flex items-center gap-2">
              <SettingsIcon className="w-3 h-3" />
              世界设定
            </h3>
            <div className="space-y-3">
              {projectSettings.map(setting => (
                <div key={setting.id} className="bg-zinc-900 border border-zinc-800 p-3 rounded-lg">
                  <div className="font-medium text-sm text-zinc-200 mb-1">{setting.name}</div>
                  <div className="text-xs text-zinc-500 line-clamp-3">{setting.content}</div>
                </div>
              ))}
              {projectSettings.length === 0 && <div className="text-xs text-zinc-600">无设定</div>}
            </div>
          </section>
        </div>
      </div>

      {/* Main Column: Story and Summary */}
      <div className="flex-1 flex flex-col min-w-0 bg-zinc-950">
        {/* Header */}
        <div className="flex border-b border-zinc-800">
          <div className="flex-1 p-4 flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-400" />
            <h2 className="font-medium text-zinc-200">主干剧情</h2>
          </div>
          <div className="w-80 p-4 border-l border-zinc-800 flex items-center gap-2 bg-zinc-900/30">
            <BookOpen className="w-4 h-4 text-emerald-400" />
            <h2 className="font-medium text-zinc-200">剧情总结压缩</h2>
          </div>
        </div>
        
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto flex flex-col">
          {activeProject.messages.length === 0 ? (
            <div className="h-full flex items-center justify-center text-zinc-600 text-sm">
              在这里粘贴 AI 的回复，或输入你的行动，推进剧情。
            </div>
          ) : (
            activeProject.messages.map(msg => (
              <MessageItem 
                key={msg.id} 
                msg={msg} 
                updateMessageField={updateMessageField}
                handleRemoveSummaryTag={handleRemoveSummaryTag}
                handleAddSummaryTag={handleAddSummaryTag}
              />
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t border-zinc-800 bg-zinc-950 p-4">
          {inputImages.length > 0 && (
            <div className="flex gap-2 mb-3 overflow-x-auto pb-2">
              {inputImages.map((img, i) => (
                <div key={i} className="relative group flex-shrink-0">
                  <img src={img} alt="Upload preview" className="w-16 h-16 object-cover rounded-lg border border-zinc-800" />
                  <button 
                    onClick={() => setInputImages(prev => prev.filter((_, index) => index !== i))}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="flex items-end gap-2 bg-zinc-900 border border-zinc-800 rounded-xl p-2 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-all">
            <label className="p-2 text-zinc-400 hover:text-zinc-200 cursor-pointer transition-colors mb-1">
              <ImageIcon className="w-5 h-5" />
              <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} />
            </label>
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="输入你的回复，或粘贴 AI 的回复..."
              className="flex-1 bg-transparent border-none resize-none max-h-32 min-h-[44px] text-sm text-zinc-200 p-2 focus:outline-none"
              rows={1}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
            />
            <button 
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() && inputImages.length === 0}
              className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed mb-1"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
