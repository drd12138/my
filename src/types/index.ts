export type Tag = {
  id: string;
  name: string;
  color: string;
};

export type Folder = {
  id: string;
  parentId: string | null;
  name: string;
  type: 'character' | 'setting';
};

export type CharacterImage = {
  id: string;
  url: string; // base64
  tags: string[]; // tag ids
  note: string;
};

export type Character = {
  id: string;
  folderId: string | null;
  name: string;
  avatar?: string; // base64 image
  images?: CharacterImage[]; // gallery images
  tags: string[]; // tag ids
  description: string;
  prompt: string;
  createdAt: number;
  updatedAt: number;
};

export type SettingCategory = 'world' | 'style' | 'mode';

export type Setting = {
  id: string;
  folderId: string | null;
  category: SettingCategory;
  name: string;
  cover?: string; // base64 image
  tags: string[];
  content: string;
  createdAt: number;
  updatedAt: number;
};

export type ChatMessage = {
  id: string;
  role: 'user' | 'ai' | 'system';
  content: string;
  images?: string[]; // base64 images
  summary?: string;
  summaryTags?: string[];
  timestamp: number;
};

export type StorySummary = {
  id: string;
  content: string;
  tags: string[]; // tag ids
  timestamp: number;
};

export type Project = {
  id: string;
  name: string;
  characterIds: string[];
  settingIds: string[];
  messages: ChatMessage[];
  summaries: StorySummary[]; // Keeping for backwards compatibility if needed
  lastModified: number;
};

export type Preset = {
  id: string;
  name: string;
  description: string;
  characterIds: string[];
  settingIds: string[];
  createdAt: number;
  updatedAt: number;
};

export type AppData = {
  tags: Tag[];
  folders: Folder[];
  characters: Character[];
  settings: Setting[];
  projects: Project[];
  presets: Preset[];
  basket: {
    characterIds: string[];
    settingIds: string[];
  };
};
