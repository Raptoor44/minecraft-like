import { useMemo, useState, memo } from 'react';
import { Instance, Instances } from '@react-three/drei';
import { useStore } from '../store/store';

interface ChunkProps {
    chunkKey: string;
}

const Chunk = memo(({ chunkKey }: ChunkProps) => {
    const data = useStore((state) => state.chunks[chunkKey]);

    const blocksByType = useMemo(() => {
        if (!data) return {};
        const groups: Record<string, { x: number, y: number, z: number, key: string }[]> = {};
        Object.entries(data).forEach(([key, type]) => {
            const [x, y, z] = key.split(',').map(Number);
            if (!groups[type]) groups[type] = [];
            groups[type].push({ x, y, z, key });
        });
        return groups;
    }, [data]);

    if (!data) return null;

    return (
        <group>
            {Object.entries(blocksByType).map(([type, instances]) => (
                <BlockGroup key={type} type={type} instances={instances} />
            ))}
        </group>
    );
});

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
    if (type === 'log') color = '#3e2723';
    if (type === 'leaf') color = '#2e7d32';

    return (
        <Instances range={instances.length}>
            <boxGeometry />
            <meshStandardMaterial color={color} transparent={type === 'glass' || type === 'leaf'} opacity={type === 'glass' ? 0.6 : 1} />
            {instances.map((data) => (
                <Instance
                    key={data.key}
                    position={[data.x, data.y, data.z]}
                    onClick={(e) => {
                        e.stopPropagation();
                        if (e.altKey) {
                            if (e.face) {
                                const { x, y, z } = e.face.normal;
                                addBlock(data.x + x, data.y + y, data.z + z);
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
}

export default Chunk;
