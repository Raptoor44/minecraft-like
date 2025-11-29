import { create } from 'zustand';
import { nanoid } from 'nanoid';

export type BlockType = 'dirt' | 'grass' | 'stone' | 'wood' | 'glass';

export interface WorldState {
  blocks: Record<string, BlockType>;
  addBlock: (x: number, y: number, z: number, type: BlockType) => void;
  removeBlock: (x: number, y: number, z: number) => void;
  saveWorld: () => void;
  loadWorld: () => void;
  resetWorld: () => void;
  texture: BlockType;
  setTexture: (texture: BlockType) => void;
}

const getLocalStorageKey = (key: string) => `minecraft-clone-${key}`;

export const useStore = create<WorldState>((set, get) => ({
  blocks: {},
  texture: 'dirt',
  setTexture: (texture) => set({ texture }),
  addBlock: (x, y, z, type) => {
    set((state) => ({
      blocks: { ...state.blocks, [`${x},${y},${z}`]: type },
    }));
  },
  removeBlock: (x, y, z) => {
    set((state) => {
      const { [`${x},${y},${z}`]: _, ...rest } = state.blocks;
      return { blocks: rest };
    });
  },
  saveWorld: () => {
    localStorage.setItem(getLocalStorageKey('blocks'), JSON.stringify(get().blocks));
  },
  loadWorld: () => {
    const blocks = localStorage.getItem(getLocalStorageKey('blocks'));
    if (blocks) {
      set({ blocks: JSON.parse(blocks) });
    }
  },
  resetWorld: () => {
    set({ blocks: {} });
  },
}));
