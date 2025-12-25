
import React, { useState, useRef, useEffect } from 'react';
import { VibeData } from '../types';
import { generateNebulaFromVibe } from '../services/geminiService';
import { Send, Loader2 } from 'lucide-react';

interface VibeTerminalProps {
  onVibeGenerated: (data: VibeData) => void;
}

const VibeTerminal: React.FC<VibeTerminalProps> = ({ onVibeGenerated }) => {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<VibeData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userVibe = input.trim();
    setInput('');
    setIsLoading(true);

    try {
      const result = await generateNebulaFromVibe(userVibe);
      const newData: VibeData = {
        keyword: userVibe,
        response: result.text,
        imageUrl: result.imageUrl,
        timestamp: Date.now(),
      };
      setHistory(prev => [...prev, newData]);
      onVibeGenerated(newData);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-16 left-1/2 -translate-x-1/2 w-full max-w-xl px-6 z-40 transition-all duration-1000 ease-in-out">
      <div className="relative group">
        {/* Glow effect */}
        <div className="absolute -inset-[1px] bg-gradient-to-b from-blue-400/20 to-transparent rounded-sm blur-[3px] opacity-40" />
        
        {/* Main Panel: Increased background darkness for contrast */}
        <div className="relative bg-black/60 backdrop-blur-[32px] rounded-sm overflow-hidden flex flex-col h-[420px] transition-all duration-700 border border-white/10">
          
          {/* HUD Status Bar */}
          <div className="flex items-center justify-between px-6 pt-6 pb-2 border-b border-white/5">
            <div className="flex items-center gap-4">
              <div className="flex gap-[3px]">
                <div className="w-[4px] h-[4px] bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]" />
                <div className="w-[4px] h-[4px] bg-blue-400/40" />
                <div className="w-[4px] h-[4px] bg-blue-400/10" />
              </div>
              <span className="text-[9px] uppercase tracking-[0.5em] font-bold text-white/70">Neural.Link_Active</span>
            </div>
            <div className="text-[8px] text-blue-300/50 font-mono tracking-[0.2em] uppercase">
              {isLoading ? 'Decrypting_Vibe' : 'Buffer_Empty'}
            </div>
          </div>

          {/* Transparent Scroll Area */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-8 py-8 space-y-12 custom-scrollbar scroll-smooth">
            {history.length === 0 && !isLoading && (
              <div className="h-full flex flex-col items-center justify-center opacity-40">
                <div className="w-px h-20 bg-gradient-to-b from-blue-500/60 to-transparent mb-8" />
                <p className="text-[10px] uppercase tracking-[1.5em] text-white font-light text-center">Ready for Pulse</p>
              </div>
            )}

            {history.map((item, idx) => (
              <div key={idx} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                <div className="flex items-baseline gap-6">
                  <span className="text-[9px] text-blue-400 font-black uppercase tracking-[0.4em] opacity-80">USR_STREAM</span>
                  <span className="text-[16px] tracking-[0.05em] text-white font-semibold italic drop-shadow-md">
                    "{item.keyword}"
                  </span>
                </div>
                
                <div className="pl-6 space-y-8 border-l-2 border-blue-500/30">
                  {/* Readability Boost: Larger font (13px), higher line height (1.8) */}
                  <p className="text-[13px] leading-[1.8] text-white/90 font-light tracking-[0.1em] max-w-[98%] drop-shadow-sm">
                    {item.response}
                  </p>
                  
                  {item.imageUrl && (
                    <div className="relative max-w-[380px] group/img mt-6">
                      <div className="absolute -inset-4 bg-blue-600/10 blur-3xl opacity-0 group-hover/img:opacity-40 transition-opacity" />
                      <img 
                        src={item.imageUrl} 
                        alt="Stellar Synthesis" 
                        className="relative w-full opacity-90 hover:opacity-100 transition-all duration-1000 rounded-[2px] brightness-125 border border-white/20 shadow-2xl" 
                      />
                      <div className="absolute -bottom-5 right-0 text-[7px] uppercase tracking-[0.5em] text-blue-300/40 font-mono">
                        GEN_CORE::RENDER_{item.timestamp.toString().slice(-6)}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex flex-col gap-4 items-start py-10">
                <div className="flex items-center gap-5">
                  <Loader2 size={20} className="animate-spin text-blue-400" />
                  <span className="text-[11px] uppercase tracking-[1em] text-blue-400/80 font-bold">Processing_Resonance</span>
                </div>
                <div className="w-48 h-[2px] bg-gradient-to-r from-blue-400/60 via-blue-400/10 to-transparent" />
              </div>
            )}
          </div>

          {/* Floating Input Plane */}
          <form onSubmit={handleSubmit} className="px-8 py-10 mt-auto bg-black/40 border-t border-white/10">
            <div className="flex items-center gap-6 relative">
              <div className="text-blue-400 text-lg font-bold select-none tracking-widest animate-pulse">&gt;</div>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="DESCRIBE_CURRENT_VIBE_STREAM..."
                className="flex-1 bg-transparent border-none focus:ring-0 text-[14px] py-2 placeholder:text-white/20 text-white font-medium tracking-[0.3em] outline-none"
                autoFocus
              />
              <button 
                type="submit" 
                disabled={isLoading || !input.trim()}
                className="p-4 text-blue-400 hover:text-white hover:scale-125 transition-all duration-500 disabled:opacity-0"
              >
                <Send size={20} strokeWidth={1.5} className="drop-shadow-[0_0_8px_rgba(96,165,250,0.8)]" />
              </button>
            </div>
          </form>
        </div>
      </div>
      
      {/* Footer Info */}
      <div className="mt-10 flex justify-between items-center px-6">
        <div className="flex gap-12 opacity-60">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.8)]" />
            <div className="text-[8px] uppercase tracking-[0.5em] font-mono text-white/80">LINK_STABLE</div>
          </div>
          <div className="text-[8px] uppercase tracking-[0.5em] font-mono text-white/60">MODE: QUANTUM_DECRYPT</div>
        </div>
        <div className="text-[8px] uppercase tracking-[0.5em] font-mono text-white/40">
          NODE: 0x44B_STATION
        </div>
      </div>
    </div>
  );
};

export default VibeTerminal;
