import { useEffect, useState } from 'react';
import { useStore, TEXTURES, type BlockType } from '../store/store';

export const BlockSelector = () => {
    const [visible, setVisible] = useState(false);
    const activeTexture = useStore((state) => state.texture);
    const setTexture = useStore((state) => state.setTexture);

    useEffect(() => {
        const visibilityTimeout = setTimeout(() => {
            setVisible(false);
        }, 2000);
        setVisible(true);
        return () => {
            clearTimeout(visibilityTimeout);
        };
    }, [activeTexture]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const pressedKey = e.key;
            const textureKeys = Object.keys(TEXTURES);
            if (Number(pressedKey) > 0 && Number(pressedKey) <= textureKeys.length) {
                setTexture(textureKeys[Number(pressedKey) - 1] as BlockType);
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [setTexture]);

    if (!visible) return null;

    return (
        <div className="texture-selector">
            {Object.entries(TEXTURES).map(([k]) => {
                return (
                    <div
                        key={k}
                        className={`${k === activeTexture ? 'active' : ''}`}
                    >
                        <span>{k}</span>
                    </div>
                );
            })}
        </div>
    );
};
