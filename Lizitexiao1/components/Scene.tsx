import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { Particles } from './Particles';
import { HandData, ParticleShape } from '../types';
import * as THREE from 'three';

interface SceneProps {
  shape: ParticleShape;
  color: string;
  handData: HandData;
}

export const Scene: React.FC<SceneProps> = ({ shape, color, handData }) => {
  return (
    <Canvas
      camera={{ position: [0, 0, 15], fov: 60 }}
      gl={{ antialias: true, toneMapping: THREE.ReinhardToneMapping }}
      dpr={[1, 2]}
    >
      <color attach="background" args={['#050505']} />
      
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      
      <Particles shape={shape} color={color} handData={handData} />
      
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      
      {/* We can disable orbit controls if we want pure hand control, 
          but keeping it for mouse fallback is nice UX */}
      <OrbitControls enableZoom={false} enablePan={false} enableRotate={false} />
    </Canvas>
  );
};