import { useEffect } from 'react';
import { useStore, CHUNK_SIZE, getBlockKey, getChunkKey, type BlockType } from '../store/store';
import { createNoise2D } from 'simplex-noise';
import Chunk from './Chunk';


const noise2D = createNoise2D();

const World = () => {
    const chunkKeys = useStore((state) => Object.keys(state.chunks));
    const setChunks = useStore((state) => state.setChunks);

    useEffect(() => {
        if (chunkKeys.length === 0) {
            // Generate terrain
            // Generate 4 chunks (2x2) around 0,0
            const newChunks: Record<string, Record<string, BlockType>> = {};

            for (let cx = -2; cx < 2; cx++) {
                for (let cz = -2; cz < 2; cz++) {
                    const startX = cx * CHUNK_SIZE;
                    const startZ = cz * CHUNK_SIZE;
                    const chunkKey = getChunkKey(startX, startZ); // Use getChunkKey
                    const chunkData: Record<string, BlockType> = {};

                    for (let x = startX; x < startX + CHUNK_SIZE; x++) {
                        for (let z = startZ; z < startZ + CHUNK_SIZE; z++) {
                            const y = Math.floor(noise2D(x / 20, z / 20) * 5) + 5; // Base height 5
                            chunkData[getBlockKey(x, y, z)] = 'grass';
                            // Fill below
                            for (let d = y - 1; d > y - 5; d--) {
                                chunkData[getBlockKey(x, d, z)] = 'dirt';
                            }
                        }
                    }
                    newChunks[chunkKey] = chunkData;
                }
            }
            setChunks(newChunks);
        }
    }, []); // Run once

    return (
        <group>
            {chunkKeys.map((key: string) => (
                <Chunk key={key} chunkKey={key} />
            ))}
        </group>
    );
};

export default World;
