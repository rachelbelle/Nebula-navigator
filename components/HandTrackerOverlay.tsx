
import React, { useMemo } from 'react';
import { HandPosition } from '../types';

interface HandTrackerOverlayProps {
  handPos: HandPosition;
}

const HandTrackerOverlay: React.FC<HandTrackerOverlayProps> = ({ handPos }) => {
  // Generate a denser cluster of 20 stars
  const starOffsets = useMemo(() => {
    return Array.from({ length: 20 }).map(() => ({
      x: (Math.random() - 0.5) * 100,
      y: (Math.random() - 0.5) * 100,
      size: 1 + Math.random() * 4,
      delay: Math.random() * 2
    }));
  }, []);

  if (!handPos.isDetected) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[100]">
      {/* Tracking Aura - Subtle Background Glow */}
      <div 
        className="absolute transition-all duration-100 ease-out"
        style={{ 
          left: `${handPos.x * 100}%`, 
          top: `${handPos.y * 100}%`,
          transform: 'translate(-50%, -50%)' 
        }}
      >
        <div className="w-48 h-48 bg-blue-500/10 rounded-full blur-[60px] animate-pulse" />
      </div>

      {/* Main Tracking Reticle */}
      <div 
        className="absolute transition-all duration-75 ease-out"
        style={{ 
          left: `${handPos.x * 100}%`, 
          top: `${handPos.y * 100}%`,
          transform: 'translate(-50%, -50%)' 
        }}
      >
        {/* Center Point - Hyper Bright */}
        <div className="w-2 h-2 bg-white shadow-[0_0_25px_rgba(255,255,255,1),0_0_10px_rgba(147,197,253,1)] rounded-full animate-pulse z-10" />
        
        {/* Constellation of Tracking Stars */}
        {starOffsets.map((star, i) => (
          <div
            key={i}
            className="absolute bg-white rounded-full shadow-[0_0_12px_rgba(255,255,255,0.9),0_0_6px_rgba(59,130,246,0.6)]"
            style={{
              width: `${star.size}px`,
              height: `${star.size}px`,
              left: `${star.x}px`,
              top: `${star.y}px`,
              animation: `pulse 1.5s infinite alternate ${star.delay}s`,
              transform: `scale(${1.2 + Math.sin(Date.now() / 400 + i)})`,
              opacity: 0.8
            }}
          />
        ))}

        {/* HUD Ring - Larger and sharper */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 border border-white/20 rounded-full animate-[spin_8s_linear_infinite]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 border border-blue-400/30 rounded-full animate-[spin_5s_linear_infinite_reverse]" />
        
        {/* Coordinates Label - High Brightness */}
        <div className="absolute top-12 left-1/2 -translate-x-1/2 whitespace-nowrap">
          <div className="text-[8px] font-mono text-white bg-blue-600/60 px-2.5 py-1 rounded-sm shadow-[0_0_15px_rgba(37,99,235,0.5)] uppercase tracking-[0.4em] font-black border border-white/20 backdrop-blur-md">
            LOCKED::{handPos.x.toFixed(2)},{handPos.y.toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HandTrackerOverlay;
