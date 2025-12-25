
import React, { useState, useCallback } from 'react';
import NebulaCanvas from './components/NebulaCanvas';
import VibeTerminal from './components/VibeTerminal';
import GestureController from './components/GestureController';
import HandTrackerOverlay from './components/HandTrackerOverlay';
import { VibeData, HandPosition } from './types';
import { Layers, Activity, Zap, Cpu, Radio } from 'lucide-react';

const App: React.FC = () => {
  const [handPos, setHandPos] = useState<HandPosition>({
    x: 0.5,
    y: 0.5,
    z: 0,
    isDetected: false,
    gesture: 'none'
  });

  const handleVibeGenerated = (data: VibeData) => {
    console.log('New vibe synced:', data.keyword);
  };

  const handleHandUpdate = useCallback((pos: HandPosition) => {
    setHandPos(pos);
  }, []);

  return (
    <main className="relative w-screen h-screen bg-black overflow-hidden select-none">
      {/* 3D Nebula Background */}
      <NebulaCanvas handPos={handPos} />

      {/* 2D Hand Tracking Visualization (The "Stars" following your hand) */}
      <HandTrackerOverlay handPos={handPos} />

      {/* Futuristic Overlays */}
      <div className="fixed inset-0 pointer-events-none">
        {/* Technical Grid Overlay */}
        <div className="absolute inset-0 opacity-5" 
             style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        
        <div className="absolute top-0 left-0 w-full h-full border-[1px] border-white/10 m-6" />
        
        {/* Top Right: System Status */}
        <div className="absolute top-8 right-8 flex flex-col items-end gap-2 opacity-80">
          <div className="flex items-center gap-3 text-[10px] text-blue-400 font-bold tracking-widest uppercase">
            <Cpu size={12} />
            <span>Processing.Core_v4</span>
          </div>
          <div className="flex gap-1">
            {[...Array(12)].map((_, i) => (
              <div key={i} className={`w-1 h-3 ${i < 8 ? 'bg-blue-500/60' : 'bg-white/10'}`} />
            ))}
          </div>
        </div>

        {/* Bottom Left: Connection Info */}
        <div className="absolute bottom-8 left-8 flex flex-col gap-2 opacity-40">
          <div className="flex items-center gap-2 text-[8px] text-white tracking-widest uppercase">
            <Radio size={10} />
            <span>Stream.Resonance::Active</span>
          </div>
          <div className="text-[7px] font-mono text-blue-300">
            LATENCY: 12ms | SIGNAL: {handPos.isDetected ? 'STABLE' : 'SCANNING...'}
          </div>
        </div>

        {/* Right Info Bar Icons */}
        <div className="absolute top-1/2 right-8 -translate-y-1/2 flex flex-col gap-8 opacity-60">
          <Layers size={14} className="hover:text-blue-400 transition-colors text-white" />
          <Activity size={14} className="hover:text-blue-400 transition-colors text-white" />
          <Zap size={14} className="hover:text-blue-400 transition-colors text-white" />
        </div>
      </div>

      {/* Hand Gesture Controller (Camera Feed Logic) */}
      <GestureController onUpdate={handleHandUpdate} />

      {/* Conversation Window */}
      <VibeTerminal onVibeGenerated={handleVibeGenerated} />

      {/* Global Scanline & Vignette */}
      <div className="scanline opacity-10" />
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.5)_100%)]" />
    </main>
  );
};

export default App;
