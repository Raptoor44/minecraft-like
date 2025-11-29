import { Canvas } from '@react-three/fiber';
import { Sky } from '@react-three/drei';
import World from './components/World';
import Player from './components/Player';
import { BlockSelector } from './components/BlockSelector';
import './index.css';

function App() {
  return (
    <>
      <div className="crosshair">+</div>
      <Canvas>
        <Sky sunPosition={[100, 100, 20]} />
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} />
        <World />
        <Player />
      </Canvas>
      <BlockSelector />
      <div className="instructions">
        Click to play. WASD to move. Click to break blocks. Alt+Click to add blocks.
      </div>
    </>
  );
}

export default App;
