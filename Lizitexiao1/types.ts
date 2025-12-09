export enum ParticleShape {
  BLACK_HOLE = 'Black Hole',
  QUANTUM_CUBE = 'Quantum Hypercube',
  FIRE_TORNADO = 'Fire Tornado',
  CYBER_TREE = 'Cyber Tree',
  RASENGAN = 'Spiral Sphere',
  DNA_HELIX = 'DNA Double Helix',
  POKEBALL = 'Elf Sphere'
}

export interface HandData {
  isOpen: boolean;
  pinchDistance: number; // 0 to 1
  position: { x: number; y: number }; // Normalized 0-1
  isDetected: boolean;
  gesture?: 'SWIPE_LEFT' | 'SWIPE_RIGHT' | 'SWIPE_UP' | 'SWIPE_DOWN' | null;
}

export interface AppState {
  currentShape: ParticleShape;
  particleColor: string;
  particleCount: number;
}