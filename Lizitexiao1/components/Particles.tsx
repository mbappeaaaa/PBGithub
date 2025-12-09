import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HandData, ParticleShape } from '../types';

const COUNT = 4000;

interface ParticlesProps {
  shape: ParticleShape;
  color: string;
  handData: HandData;
}

export const Particles: React.FC<ParticlesProps> = ({ shape, color, handData }) => {
  const pointsRef = useRef<THREE.Points>(null);
  
  // Hand Interaction Smoothing
  const targetScale = useRef(1);
  const currentScale = useRef(1);
  const targetRotationY = useRef(0);
  const currentRotationY = useRef(0);

  // Initial Positions (Buffer)
  const particles = useMemo(() => {
    const temp = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3); // For per-particle color if needed
    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;
      temp[i3] = (Math.random() - 0.5) * 10;
      temp[i3 + 1] = (Math.random() - 0.5) * 10;
      temp[i3 + 2] = (Math.random() - 0.5) * 10;
      
      colors[i3] = 1;
      colors[i3+1] = 1;
      colors[i3+2] = 1;
    }
    return { positions: temp, colors };
  }, []);

  // Update loop
  useFrame((state) => {
    if (!pointsRef.current) return;

    const time = state.clock.getElapsedTime();
    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const colors = pointsRef.current.geometry.attributes.color.array as Float32Array;
    
    // Hand Control Logic
    // Pinch distance controls scale/explosion
    // If pinch is small (closed hand), scale goes down (implosion). 
    // If open, normal scale.
    // If very open, maybe explosion?
    const handScaleFactor = handData.isDetected 
      ? 0.2 + (handData.pinchDistance * 1.5) // range 0.2 to 1.7
      : 1;
    
    // Smooth Lerp for Scale
    targetScale.current = handScaleFactor;
    currentScale.current += (targetScale.current - currentScale.current) * 0.1;

    // Hand Position controls Rotation
    // handData.position.x is 0-1. 0.5 is center.
    // If x < 0.4, rotate left. If x > 0.6 rotate right.
    if (handData.isDetected) {
        if (handData.position.x < 0.3) {
             targetRotationY.current -= 0.02;
        } else if (handData.position.x > 0.7) {
             targetRotationY.current += 0.02;
        }
    } else {
        // Auto rotate if no hand
        targetRotationY.current += 0.002;
    }
    
    currentRotationY.current += (targetRotationY.current - currentRotationY.current) * 0.1;
    pointsRef.current.rotation.y = currentRotationY.current;

    // Primary Color
    const baseColor = new THREE.Color(color);

    // Update individual particles based on shape
    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;
      
      let x = 0, y = 0, z = 0;
      let r = baseColor.r, g = baseColor.g, b = baseColor.b;

      // Mathematical definitions for shapes
      if (shape === ParticleShape.BLACK_HOLE) {
        // Spiral Disk
        const angle = time * 0.2 + (i * 0.01);
        const radius = 3 + (i % 50) * 0.1;
        // Accretion disk logic
        x = Math.cos(angle) * radius;
        z = Math.sin(angle) * radius;
        y = (Math.sin(radius * 2 + time) * 0.5) / (radius * 0.5); // wobble
        
        // Add a central sphere effect for some particles
        if (i < COUNT * 0.2) {
             const phi = Math.acos(-1 + (2 * i) / (COUNT * 0.2));
             const theta = Math.sqrt((COUNT * 0.2) * Math.PI) * phi;
             x = 2 * Math.cos(theta) * Math.sin(phi);
             y = 2 * Math.sin(theta) * Math.sin(phi);
             z = 2 * Math.cos(phi);
             r=1; g=1; b=1; // White center
        }

      } else if (shape === ParticleShape.DNA_HELIX) {
        // Double Helix
        const tOffset = i * 0.05;
        const strand = i % 2 === 0 ? 1 : -1;
        x = Math.sin(time + tOffset) * 2 * strand;
        z = Math.cos(time + tOffset) * 2 * strand;
        y = (i * 0.02) - (COUNT * 0.01); // Spread along Y
        
        // Connectors (Base pairs) - simplistic visual trick
        if (i % 10 === 0) {
           x = (Math.sin(time + tOffset) * 2) * (Math.random() * 2 - 1);
           z = (Math.cos(time + tOffset) * 2) * (Math.random() * 2 - 1);
        }

      } else if (shape === ParticleShape.FIRE_TORNADO) {
        // Conical Spiral moving up
        const h = (i % 100) / 10; // Height loop
        const angle = time * 3 + h;
        const radius = (h * 0.5) + Math.random();
        
        x = Math.cos(angle) * radius;
        z = Math.sin(angle) * radius;
        y = h * 1.5 - 5;
        
        // Fire colors
        r = 1;
        g = 0.5 - (h * 0.05);
        b = 0;

      } else if (shape === ParticleShape.QUANTUM_CUBE) {
        // Grid Cube with noise
        const dim = Math.cbrt(COUNT); // approx 15
        const ix = i % dim;
        const iy = Math.floor(i / dim) % dim;
        const iz = Math.floor(i / (dim * dim));
        
        const spread = 8;
        x = (ix / dim - 0.5) * spread;
        y = (iy / dim - 0.5) * spread;
        z = (iz / dim - 0.5) * spread;
        
        // Quantum Jitter
        x += Math.sin(time * 5 + y) * 0.2;
        y += Math.cos(time * 5 + z) * 0.2;
        z += Math.sin(time * 5 + x) * 0.2;

      } else if (shape === ParticleShape.CYBER_TREE) {
        // Cone shape
        const ratio = i / COUNT;
        const angle = ratio * Math.PI * 40 + time * 0.5;
        const radius = (1 - ratio) * 5;
        
        y = (ratio * 10) - 5;
        x = Math.cos(angle) * radius;
        z = Math.sin(angle) * radius;

        // Ornaments (random colors)
        if (i % 50 === 0) {
            r = Math.random(); g = Math.random(); b = Math.random();
        } else {
            r = 0; g = 1; b = 0.2; // Cyber green
        }

      } else if (shape === ParticleShape.RASENGAN) {
        // Chaotic Sphere
        const radius = 4;
        const theta = Math.random() * Math.PI * 2 + time * 5;
        const phi = Math.acos((Math.random() * 2) - 1);
        
        // Add rotational velocity noise
        const spinSpeed = 2 + Math.random() * 5;
        x = radius * Math.sin(phi) * Math.cos(theta * spinSpeed);
        y = radius * Math.sin(phi) * Math.sin(theta * spinSpeed);
        z = radius * Math.cos(phi);
        
        r = 0.2; g = 0.6; b = 1;

      } else if (shape === ParticleShape.POKEBALL) {
          // Sphere split by color
          const phi = Math.acos(-1 + (2 * i) / COUNT);
          const theta = Math.sqrt(COUNT * Math.PI) * phi;
          
          const radius = 4;
          x = radius * Math.cos(theta) * Math.sin(phi);
          y = radius * Math.sin(theta) * Math.sin(phi);
          z = radius * Math.cos(phi);

          // Rotate the whole ball slightly
          const rotX = x * Math.cos(time) - z * Math.sin(time);
          const rotZ = x * Math.sin(time) + z * Math.cos(time);
          x = rotX; z = rotZ;

          // Color logic based on Y height (after rotation ideally, but local Y works for simple mapping)
          // Actually let's use the local Y before rotation to stick the texture to the ball
          const localY = radius * Math.sin(theta) * Math.sin(phi);
          
          if (localY > 0.2) { r=1; g=0; b=0; } // Top Red
          else if (localY < -0.2) { r=1; g=1; b=1; } // Bottom White
          else { r=0; g=0; b=0; } // Middle Black Band
          
          // Button
          if (z > 3.5 && Math.abs(y) < 1 && Math.abs(x) < 1) {
              r=1; g=1; b=1;
          }
      }

      // Apply Scale (Expansion/Contraction)
      x *= currentScale.current;
      y *= currentScale.current;
      z *= currentScale.current;

      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;
      
      colors[i3] = r;
      colors[i3 + 1] = g;
      colors[i3 + 2] = b;
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    pointsRef.current.geometry.attributes.color.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particles.positions.length / 3}
          array={particles.positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={particles.colors.length / 3}
          array={particles.colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.15}
        vertexColors
        transparent
        opacity={0.8}
        sizeAttenuation={true}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};