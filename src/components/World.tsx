import { useMemo, useState, useEffect } from 'react';
import { Instance, Instances } from '@react-three/drei';
import { useStore } from '../store/store';
import * as THREE from 'three';
import { createNoise2D } from 'simplex-noise';

const noise2D = createNoise2D();

const World = () => {
    const blocks = useStore((state) => state.blocks);
    const addBlock = useStore((state) => state.addBlock);

    useEffect(() => {
        if (Object.keys(blocks).length === 0) {
            // Generate terrain
            for (let x = -10; x < 10; x++) {
                for (let z = -10; z < 10; z++) {
                    const y = Math.floor(noise2D(x / 10, z / 10) * 5);
                    addBlock(x, y, z, 'grass');
                    // Fill below
                    for (let d = y - 1; d > y - 5; d--) {
                        addBlock(x, d, z, 'dirt');
                    }
                }
            }
        }
    }, []); // Run once on mount

    const blocksByType = useMemo(() => {
        const groups: Record<string, { x: number, y: number, z: number, key: string }[]> = {};
        Object.entries(blocks).forEach(([key, type]) => {
            const [x, y, z] = key.split(',').map(Number);
            if (!groups[type]) groups[type] = [];
            groups[type].push({ x, y, z, key });
        });
        return groups;
    }, [blocks]);

    return (
        <group>
            {Object.entries(blocksByType).map(([type, instances]) => (
                <BlockGroup key={type} type={type} instances={instances} />
            ))}
        </group>
    );
};

const BlockGroup = ({ type, instances }: { type: string, instances: any[] }) => {
    const removeBlock = useStore((state) => state.removeBlock);
    const addBlock = useStore((state) => state.addBlock);
    const [hover, set] = useState<string | null>(null);

    let color = 'white';
    if (type === 'grass') color = '#4caf50';
    if (type === 'dirt') color = '#795548';
    if (type === 'stone') color = '#9e9e9e';
    if (type === 'wood') color = '#5d4037';
    if (type === 'glass') color = '#aed581';

    return (
        <Instances range={instances.length}>
            <boxGeometry />
            <meshStandardMaterial color={color} />
            {instances.map((data, i) => (
                <Instance
                    key={data.key}
                    position={[data.x, data.y, data.z]}
                    onClick={(e) => {
                        e.stopPropagation();
                        if (e.altKey) {
                            if (e.face) {
                                const { x, y, z } = e.face.normal;
                                addBlock(data.x + x, data.y + y, data.z + z, 'dirt');
                            }
                        } else {
                            removeBlock(data.x, data.y, data.z);
                        }
                    }}
                    onPointerOver={(e) => {
                        e.stopPropagation();
                        set(data.key);
                    }}
                    onPointerOut={(e) => {
                        e.stopPropagation();
                        set(null);
                    }}
                    color={hover === data.key ? 'hotpink' : color}
                />
            ))}
        </Instances>
    );
};

export default World;
