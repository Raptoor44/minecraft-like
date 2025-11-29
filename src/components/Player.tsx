import { useThree, useFrame } from '@react-three/fiber';
import { PointerLockControls } from '@react-three/drei';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useStore, getChunkKey, getBlockKey } from '../store/store';

const JUMP_FORCE = 5;
const SPEED = 5;
const PLAYER_HEIGHT = 1.8;

const Player = () => {
    const { camera } = useThree();
    const moveForward = useRef(false);
    const moveBackward = useRef(false);
    const moveLeft = useRef(false);
    const moveRight = useRef(false);
    const velocity = useRef(new THREE.Vector3());
    const direction = useRef(new THREE.Vector3());
    const isGrounded = useRef(false);

    useEffect(() => {
        // Initial spawn position
        camera.position.set(0, 10, 0);

        const onKeyDown = (event: KeyboardEvent) => {
            switch (event.code) {
                case 'ArrowUp':
                case 'KeyW':
                case 'KeyZ':
                    moveForward.current = true;
                    break;
                case 'ArrowLeft':
                case 'KeyA':
                case 'KeyQ':
                    moveLeft.current = true;
                    break;
                case 'ArrowDown':
                case 'KeyS':
                    moveBackward.current = true;
                    break;
                case 'ArrowRight':
                case 'KeyD':
                    moveRight.current = true;
                    break;
                case 'Space':
                    if (isGrounded.current) {
                        velocity.current.y = JUMP_FORCE;
                        isGrounded.current = false;
                    }
                    break;
            }
        };

        const onKeyUp = (event: KeyboardEvent) => {
            switch (event.code) {
                case 'ArrowUp':
                case 'KeyW':
                case 'KeyZ':
                    moveForward.current = false;
                    break;
                case 'ArrowLeft':
                case 'KeyA':
                case 'KeyQ':
                    moveLeft.current = false;
                    break;
                case 'ArrowDown':
                case 'KeyS':
                    moveBackward.current = false;
                    break;
                case 'ArrowRight':
                case 'KeyD':
                    moveRight.current = false;
                    break;
            }
        };

        document.addEventListener('keydown', onKeyDown);
        document.addEventListener('keyup', onKeyUp);

        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.removeEventListener('keyup', onKeyUp);
        };
    }, [camera]);

    useFrame((_, delta) => {
        // Apply Gravity
        velocity.current.y -= 9.8 * delta;

        // Input direction
        direction.current.z = Number(moveForward.current) - Number(moveBackward.current);
        direction.current.x = Number(moveRight.current) - Number(moveLeft.current);
        direction.current.normalize();

        // Move logic
        if (moveForward.current || moveBackward.current) {
            velocity.current.z = -direction.current.z * SPEED;
        } else {
            velocity.current.z = 0;
        }

        if (moveLeft.current || moveRight.current) {
            velocity.current.x = -direction.current.x * SPEED;
        } else {
            velocity.current.x = 0;
        }

        // Calculate next position
        // We need to move relative to camera rotation
        const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
        forward.y = 0;
        forward.normalize();

        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
        right.y = 0;
        right.normalize();

        const moveX = (right.x * direction.current.x + forward.x * direction.current.z) * SPEED * delta;
        const moveZ = (right.z * direction.current.x + forward.z * direction.current.z) * SPEED * delta;

        // Collision Detection (X axis)
        camera.position.x += moveX;
        // if (checkCollision(camera.position)) {
        //     camera.position.x -= moveX;
        // }

        // Collision Detection (Z axis)
        camera.position.z += moveZ;
        // if (checkCollision(camera.position)) {
        //     camera.position.z -= moveZ;
        // }

        // Collision Detection (Y axis)
        camera.position.y += velocity.current.y * delta;

        // Ground check
        // Check slightly below feet
        // If we are falling and hit a block, stop falling
        if (velocity.current.y < 0) {
            // Check block below
            const x = Math.floor(camera.position.x);
            const y = Math.floor(camera.position.y - PLAYER_HEIGHT);
            const z = Math.floor(camera.position.z);

            const chunkKey = getChunkKey(x, z);
            const blockKey = getBlockKey(x, y, z);

            // Direct store access to avoid subscription overhead
            const chunks = useStore.getState().chunks;

            if (chunks[chunkKey] && chunks[chunkKey][blockKey]) {
                // Hit ground
                camera.position.y = y + 1 + PLAYER_HEIGHT;
                velocity.current.y = 0;
                isGrounded.current = true;
            } else {
                isGrounded.current = false;
            }
        }

        // Floor (bedrock)
        if (camera.position.y < 2) {
            camera.position.y = 2;
            velocity.current.y = 0;
            isGrounded.current = true;
        }
    });

    return <PointerLockControls />;
};

export default Player;
