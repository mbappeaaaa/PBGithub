import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker, HandLandmarkerResult } from '@mediapipe/tasks-vision';
import { HandData } from '../types';

interface HandTrackerProps {
  onHandUpdate: (data: HandData) => void;
}

export const HandTracker: React.FC<HandTrackerProps> = ({ onHandUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const requestRef = useRef<number>();
  const [loading, setLoading] = useState(true);
  
  // Gesture history for smoothing and detection
  const positionHistory = useRef<{x: number, y: number, time: number}[]>([]);

  useEffect(() => {
    const initLandmarker = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
        );
        
        landmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });
        
        setLoading(false);
        startCamera();
      } catch (error) {
        console.error("Error initializing MediaPipe:", error);
      }
    };

    initLandmarker();
    
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startCamera = async () => {
    if (!videoRef.current) return;
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480 } 
      });
      videoRef.current.srcObject = stream;
      videoRef.current.addEventListener('loadeddata', predictWebcam);
    } catch (err) {
      console.error("Camera access denied:", err);
    }
  };

  const predictWebcam = () => {
    if (!landmarkerRef.current || !videoRef.current) return;

    // Detect hands
    const startTimeMs = performance.now();
    if (videoRef.current.currentTime > 0) {
      const result = landmarkerRef.current.detectForVideo(videoRef.current, startTimeMs);
      processResults(result);
    }

    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  const processResults = (result: HandLandmarkerResult) => {
    const hand = result.landmarks[0]; // Get first hand

    if (!hand) {
      onHandUpdate({
        isOpen: true,
        pinchDistance: 1,
        position: { x: 0.5, y: 0.5 },
        isDetected: false,
        gesture: null
      });
      // Clear history if hand lost
      positionHistory.current = [];
      return;
    }

    // 1. Calculate Pinch (Thumb Tip #4 vs Index Tip #8)
    const thumbTip = hand[4];
    const indexTip = hand[8];
    const pinchDist = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y);
    
    // Normalize pinch (approx 0.02 is closed, 0.2 is open)
    const normalizedPinch = Math.min(Math.max((pinchDist - 0.02) / 0.15, 0), 1);
    
    // 2. Calculate Position (Wrist #0 or Center of palm)
    // We use Wrist (0) and Middle Finger Base (9) for a stable center
    const centerX = (hand[0].x + hand[9].x) / 2;
    const centerY = (hand[0].y + hand[9].y) / 2;

    // 3. Gesture Detection (Swipes)
    const now = Date.now();
    positionHistory.current.push({ x: centerX, y: centerY, time: now });
    
    // Keep only last 300ms
    positionHistory.current = positionHistory.current.filter(p => now - p.time < 300);

    let detectedGesture: HandData['gesture'] = null;

    if (positionHistory.current.length > 5) {
      const start = positionHistory.current[0];
      const end = positionHistory.current[positionHistory.current.length - 1];
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const dist = Math.hypot(dx, dy);
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);

      // Threshold for swipe velocity/distance
      if (dist > 0.15) {
        if (absDx > absDy) {
          // Horizontal
          if (dx > 0) detectedGesture = 'SWIPE_LEFT'; // Camera is mirrored usually? Let's assume standard logic: moving right in frame is right.
          // Note: MediaPipe x coordinates are 0 (left) to 1 (right).
          // If x increases, hand moved right.
          // BUT, we want "Wave Left" to rotate Left.
          else detectedGesture = 'SWIPE_RIGHT';
        } else {
          // Vertical
          if (dy > 0) detectedGesture = 'SWIPE_DOWN'; // Y increases downwards
          else detectedGesture = 'SWIPE_UP';
        }
      }
    }

    onHandUpdate({
      isOpen: normalizedPinch > 0.5,
      pinchDistance: normalizedPinch,
      position: { x: 1 - centerX, y: centerY }, // Mirror X for natural feel
      isDetected: true,
      gesture: detectedGesture
    });
  };

  return (
    <div className="fixed top-4 right-4 z-50 w-32 h-24 bg-black/50 border border-white/20 rounded-lg overflow-hidden backdrop-blur-sm">
       {/* Hidden video element for processing, visible for debugging/feedback */}
      <video 
        ref={videoRef} 
        autoPlay 
        playsInline 
        muted
        className="w-full h-full object-cover opacity-50 transform -scale-x-100" 
      />
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center text-xs text-white">
          Loading AI...
        </div>
      )}
      {!loading && (
         <div className="absolute bottom-1 right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse" />
      )}
    </div>
  );
};