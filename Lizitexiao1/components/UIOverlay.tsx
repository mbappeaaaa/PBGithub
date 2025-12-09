import React from 'react';
import { ParticleShape } from '../types';
import { 
  ChevronLeft, 
  ChevronRight, 
  Hand, 
  Maximize2, 
  Menu,
  Palette,
  ScanFace
} from 'lucide-react';

interface UIOverlayProps {
  currentShape: ParticleShape;
  onShapeChange: (shape: ParticleShape) => void;
  color: string;
  onColorChange: (color: string) => void;
  handDetected: boolean;
  gesture: string | null;
}

const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7', '#ec4899', '#ffffff'];

export const UIOverlay: React.FC<UIOverlayProps> = ({
  currentShape,
  onShapeChange,
  color,
  onColorChange,
  handDetected,
  gesture
}) => {
  const [isOpen, setIsOpen] = React.useState(true);

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  return (
    <div className="w-full h-full flex flex-col justify-between p-6 pointer-events-none">
      
      {/* Header */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div className="bg-black/40 backdrop-blur-md p-4 rounded-xl border border-white/10">
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
                GESTURE.AI
            </h1>
            <p className="text-xs text-gray-400 mt-1">Experimental 3D Particle System</p>
        </div>
        
        <div className="flex gap-2">
            <button 
                onClick={toggleFullScreen}
                className="p-3 bg-black/40 backdrop-blur-md rounded-full border border-white/10 hover:bg-white/10 transition-colors text-white"
            >
                <Maximize2 size={20} />
            </button>
             <button 
                onClick={() => setIsOpen(!isOpen)}
                className="p-3 bg-black/40 backdrop-blur-md rounded-full border border-white/10 hover:bg-white/10 transition-colors text-white lg:hidden"
            >
                <Menu size={20} />
            </button>
        </div>
      </div>

      {/* Gesture Feedback Center */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
          {gesture && (
              <div className="animate-ping absolute inset-0 rounded-full bg-white opacity-20 scale-150"></div>
          )}
          {gesture && (
             <div className="text-4xl font-black text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.8)] animate-bounce">
                {gesture.replace('SWIPE_', '')}
             </div>
          )}
          {!handDetected && (
              <div className="text-white/30 text-sm flex flex-col items-center gap-2">
                  <ScanFace size={32} className="animate-pulse" />
                  <span>Raise Hand to Control</span>
              </div>
          )}
      </div>

      {/* Controls Sidebar */}
      <div className={`pointer-events-auto absolute bottom-0 left-0 top-0 w-80 bg-black/80 backdrop-blur-xl border-r border-white/10 p-6 transform transition-transform duration-300 z-50 flex flex-col gap-8 ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 lg:bg-transparent lg:border-none lg:w-96`}>
        
        {/* Mobile Toggle inside sidebar */}
        <div className="lg:hidden flex justify-end">
            <button onClick={() => setIsOpen(false)} className="text-white">Close</button>
        </div>

        {/* Model Selection */}
        <div className="space-y-4 lg:bg-black/40 lg:p-6 lg:rounded-2xl lg:border lg:border-white/10">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                <ChevronRight size={16} /> Models
            </h2>
            <div className="grid grid-cols-1 gap-2">
                {Object.values(ParticleShape).map((shape) => (
                    <button
                        key={shape}
                        onClick={() => onShapeChange(shape)}
                        className={`text-left px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 border ${
                            currentShape === shape 
                            ? 'bg-blue-600/20 border-blue-500 text-blue-200 shadow-[0_0_15px_rgba(59,130,246,0.3)]' 
                            : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10 hover:text-white'
                        }`}
                    >
                        {shape}
                    </button>
                ))}
            </div>
        </div>

        {/* Color Picker */}
        <div className="space-y-4 lg:bg-black/40 lg:p-6 lg:rounded-2xl lg:border lg:border-white/10">
             <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                <Palette size={16} /> Particle Color
            </h2>
            <div className="flex flex-wrap gap-3">
                {COLORS.map((c) => (
                    <button
                        key={c}
                        onClick={() => onColorChange(c)}
                        className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${color === c ? 'border-white scale-110 shadow-lg' : 'border-transparent'}`}
                        style={{ backgroundColor: c }}
                    />
                ))}
            </div>
        </div>

        {/* Instructions */}
        <div className="mt-auto space-y-4 text-xs text-gray-400 bg-white/5 p-4 rounded-xl border border-white/5">
            <div className="flex items-center gap-3">
                <Hand size={16} className="text-blue-400" />
                <span><strong>Open/Close Hand:</strong> Expand/Contract</span>
            </div>
            <div className="flex items-center gap-3">
                <ChevronLeft size={16} className="text-blue-400" />
                <span><strong>Swipe Left/Right:</strong> Rotate Model</span>
            </div>
            <div className="flex items-center gap-3">
                <div className="rotate-90"><ChevronRight size={16} className="text-blue-400" /></div>
                <span><strong>Swipe Up/Down:</strong> Change Model</span>
            </div>
        </div>

      </div>

    </div>
  );
};