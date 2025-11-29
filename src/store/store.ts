import { create } from 'zustand';


export type BlockType = 'dirt' | 'grass' | 'stone' | 'wood' | 'glass' | 'log' | 'leaf';

export const TEXTURES: Record<string, BlockType> = {
  dirt: 'dirt',
  grass: 'grass',
  glass: 'glass',
  wood: 'wood',
  log: 'log',
  leaf: 'leaf',
  stone: 'stone',
};

// Chunk size
export const CHUNK_SIZE = 16;
export const WORLD_HEIGHT = 32; // Limit height for now

export const getChunkKey = (x: number, z: number) => {
  const chunkX = Math.floor(x / CHUNK_SIZE);
  const chunkZ = Math.floor(z / CHUNK_SIZE);
  return `${chunkX},${chunkZ}`;
};

export const getBlockKey = (x: number, y: number, z: number) => `${x},${y},${z}`;

export interface WorldState {
  chunks: Record<string, Record<string, BlockType>>;
  texture: BlockType;
  setTexture: (texture: BlockType) => void;
  addBlock: (x: number, y: number, z: number, type?: BlockType) => void;
  removeBlock: (x: number, y: number, z: number) => void;
  setChunk: (key: string, data: Record<string, BlockType>) => void;
  setChunks: (chunks: Record<string, Record<string, BlockType>>) => void;
  saveWorld: () => void;
  loadWorld: () => void;
  resetWorld: () => void;
}

const getLocalStorageKey = (key: string) => `minecraft-clone-${key}`;

export const useStore = create<WorldState>((set, get) => ({
  chunks: {},
  texture: 'dirt',
  setTexture: (texture) => set({ texture }),
  addBlock: (x, y, z, type) => {
    const chunkKey = getChunkKey(x, z);
    const blockKey = getBlockKey(x, y, z);
    const blockType = type || get().texture;

    set((state) => {
      const chunk = state.chunks[chunkKey] || {};
      return {
        chunks: {
          ...state.chunks,
          [chunkKey]: {
            ...chunk,
            [blockKey]: blockType
          }
        }
      };
    });
  },
  removeBlock: (x, y, z) => {
    const chunkKey = getChunkKey(x, z);
    const blockKey = getBlockKey(x, y, z);

    set((state) => {
      const chunk = state.chunks[chunkKey];
      if (!chunk) return state;

      const { [blockKey]: _, ...newChunk } = chunk;

      return {
        chunks: {
          ...state.chunks,
          [chunkKey]: newChunk
        }
      };
    });
  },
  setChunk: (key, data) => {
    set((state) => ({
      chunks: {
        ...state.chunks,
        [key]: data
      }
    }));
  },
  setChunks: (chunks) => {
    set((state) => ({
      chunks: {
        ...state.chunks,
        ...chunks
      }
    }));
  },
  saveWorld: () => {
    localStorage.setItem(getLocalStorageKey('chunks'), JSON.stringify(get().chunks));
  },
  loadWorld: () => {
    const chunks = localStorage.getItem(getLocalStorageKey('chunks'));
    if (chunks) {
      set({ chunks: JSON.parse(chunks) });
    }
  },
  resetWorld: () => {
    set({ chunks: {} });
  },
}));
