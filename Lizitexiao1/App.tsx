import React, { useState, useCallback, useRef, useEffect } from 'react';
import { ParticleShape, HandData } from './types';
import { Scene } from './components/Scene';
import { UIOverlay } from './components/UIOverlay';
import { HandTracker } from './components/HandTracker';
import { HandLandmarkerResult } from '@mediapipe/tasks-vision';

const SHAPE_ORDER = [
  ParticleShape.BLACK_HOLE,
  ParticleShape.QUANTUM_CUBE,
  ParticleShape.FIRE_TORNADO,
  ParticleShape.CYBER_TREE,
  ParticleShape.RASENGAN,
  ParticleShape.DNA_HELIX,
  ParticleShape.POKEBALL,
];

export default function App() {
  const [currentShape, setCurrentShape] = useState<ParticleShape>(ParticleShape.BLACK_HOLE);
  const [color, setColor] = useState<string>('#4f46e5');
  const [handData, setHandData] = useState<HandData>({
    isOpen: true,
    pinchDistance: 1,
    position: { x: 0.5, y: 0.5 },
    isDetected: false,
    gesture: null
  });

  const lastGestureTime = useRef<number>(0);

  // Handle Gesture Navigation
  const handleGesture = useCallback((gesture: string | null) => {
    const now = Date.now();
    // Debounce gestures (wait 800ms between shape switches)
    if (now - lastGestureTime.current < 800) return;

    if (gesture === 'SWIPE_DOWN') {
      lastGestureTime.current = now;
      setCurrentShape(prev => {
        const idx = SHAPE_ORDER.indexOf(prev);
        const nextIdx = (idx + 1) % SHAPE_ORDER.length;
        return SHAPE_ORDER[nextIdx];
      });
    } else if (gesture === 'SWIPE_UP') {
      lastGestureTime.current = now;
      setCurrentShape(prev => {
        const idx = SHAPE_ORDER.indexOf(prev);
        const prevIdx = (idx - 1 + SHAPE_ORDER.length) % SHAPE_ORDER.length;
        return SHAPE_ORDER[prevIdx];
      });
    }
  }, []);

  return (
    <div className="relative w-full h-screen bg-black text-white overflow-hidden">
      {/* 3D Scene Background */}
      <div className="absolute inset-0 z-0">
        <Scene 
          shape={currentShape} 
          color={color} 
          handData={handData}
        />
      </div>

      {/* Computer Vision Layer (Invisible but functional) */}
      <HandTracker 
        onHandUpdate={(data) => {
          setHandData(data);
          if (data.gesture) handleGesture(data.gesture);
        }} 
      />

      {/* UI Overlay */}
      <div className="absolute inset-0 z-20 pointer-events-none">
        <UIOverlay 
          currentShape={currentShape} 
          onShapeChange={setCurrentShape}
          color={color}
          onColorChange={setColor}
          handDetected={handData.isDetected}
          gesture={handData.gesture}
        />
      </div>
    </div>
  );
}