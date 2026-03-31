import { create } from 'zustand';
import { get, set } from 'idb-keyval';
import { AppData, Character, Folder, Project, Setting, Tag, Preset } from '../types';

const INITIAL_DATA: AppData = {
  tags: [],
  folders: [],
  characters: [],
  settings: [],
  projects: [],
  presets: [],
  basket: {
    characterIds: [],
    settingIds: [],
  },
};

type AppState = AppData & {
  isLoaded: boolean;
  loadData: () => Promise<void>;
  saveData: () => Promise<void>;
  
  // Tag Actions
  addTag: (tag: Tag) => void;
  removeTag: (id: string) => void;
  
  // Folder Actions
  addFolder: (folder: Folder) => void;
  removeFolder: (id: string) => void;
  
  // Character Actions
  addCharacter: (character: Character) => void;
  updateCharacter: (id: string, updates: Partial<Character>) => void;
  removeCharacter: (id: string) => void;
  
  // Setting Actions
  addSetting: (setting: Setting) => void;
  updateSetting: (id: string, updates: Partial<Setting>) => void;
  removeSetting: (id: string) => void;
  
  // Basket Actions
  toggleBasketCharacter: (id: string) => void;
  toggleBasketSetting: (id: string) => void;
  clearBasket: () => void;
  
  // Project Actions
  addProject: (project: Project) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  removeProject: (id: string) => void;

  // Preset Actions
  addPreset: (preset: Preset) => void;
  updatePreset: (id: string, updates: Partial<Preset>) => void;
  removePreset: (id: string) => void;
};

export const useAppStore = create<AppState>((setStore, getStore) => ({
  ...INITIAL_DATA,
  isLoaded: false,

  loadData: async () => {
    try {
      const data = await get<AppData>('ai-novel-data');
      if (data) {
        setStore({ ...data, isLoaded: true });
      } else {
        setStore({ isLoaded: true });
      }
    } catch (error) {
      console.error('Failed to load data from IndexedDB', error);
      setStore({ isLoaded: true });
    }
  },

  saveData: async () => {
    const state = getStore();
    const dataToSave: AppData = {
      tags: state.tags,
      folders: state.folders,
      characters: state.characters,
      settings: state.settings,
      projects: state.projects,
      presets: state.presets || [],
      basket: state.basket,
    };
    try {
      await set('ai-novel-data', dataToSave);
    } catch (error) {
      console.error('Failed to save data to IndexedDB', error);
    }
  },

  addTag: (tag) => {
    setStore((state) => ({ tags: [...state.tags, tag] }));
    getStore().saveData();
  },
  removeTag: (id) => {
    setStore((state) => ({ tags: state.tags.filter((t) => t.id !== id) }));
    getStore().saveData();
  },

  addFolder: (folder) => {
    setStore((state) => ({ folders: [...state.folders, folder] }));
    getStore().saveData();
  },
  removeFolder: (id) => {
    setStore((state) => ({ folders: state.folders.filter((f) => f.id !== id) }));
    getStore().saveData();
  },

  addCharacter: (character) => {
    setStore((state) => ({ characters: [...state.characters, character] }));
    getStore().saveData();
  },
  updateCharacter: (id, updates) => {
    setStore((state) => ({
      characters: state.characters.map((c) => (c.id === id ? { ...c, ...updates, updatedAt: Date.now() } : c)),
    }));
    getStore().saveData();
  },
  removeCharacter: (id) => {
    setStore((state) => ({ characters: state.characters.filter((c) => c.id !== id) }));
    getStore().saveData();
  },

  addSetting: (setting) => {
    setStore((state) => ({ settings: [...state.settings, setting] }));
    getStore().saveData();
  },
  updateSetting: (id, updates) => {
    setStore((state) => ({
      settings: state.settings.map((s) => (s.id === id ? { ...s, ...updates, updatedAt: Date.now() } : s)),
    }));
    getStore().saveData();
  },
  removeSetting: (id) => {
    setStore((state) => ({ settings: state.settings.filter((s) => s.id !== id) }));
    getStore().saveData();
  },

  toggleBasketCharacter: (id) => {
    setStore((state) => {
      const isSelected = state.basket.characterIds.includes(id);
      return {
        basket: {
          ...state.basket,
          characterIds: isSelected
            ? state.basket.characterIds.filter((cId) => cId !== id)
            : [...state.basket.characterIds, id],
        },
      };
    });
    getStore().saveData();
  },
  toggleBasketSetting: (id) => {
    setStore((state) => {
      const isSelected = state.basket.settingIds.includes(id);
      return {
        basket: {
          ...state.basket,
          settingIds: isSelected
            ? state.basket.settingIds.filter((sId) => sId !== id)
            : [...state.basket.settingIds, id],
        },
      };
    });
    getStore().saveData();
  },
  clearBasket: () => {
    setStore(() => ({ basket: { characterIds: [], settingIds: [] } }));
    getStore().saveData();
  },

  addProject: (project) => {
    setStore((state) => ({ projects: [...state.projects, project] }));
    getStore().saveData();
  },
  updateProject: (id, updates) => {
    setStore((state) => ({
      projects: state.projects.map((p) => (p.id === id ? { ...p, ...updates, lastModified: Date.now() } : p)),
    }));
    getStore().saveData();
  },
  removeProject: (id) => {
    setStore((state) => ({ projects: state.projects.filter((p) => p.id !== id) }));
    getStore().saveData();
  },

  addPreset: (preset) => {
    setStore((state) => ({ presets: [...(state.presets || []), preset] }));
    getStore().saveData();
  },
  updatePreset: (id, updates) => {
    setStore((state) => ({
      presets: (state.presets || []).map((p) => (p.id === id ? { ...p, ...updates, updatedAt: Date.now() } : p)),
    }));
    getStore().saveData();
  },
  removePreset: (id) => {
    setStore((state) => ({ presets: (state.presets || []).filter((p) => p.id !== id) }));
    getStore().saveData();
  },
}));
