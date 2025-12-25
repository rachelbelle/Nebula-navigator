
import React, { useEffect, useRef, useState } from 'react';
import { HandPosition } from '../types';

interface GestureControllerProps {
  onUpdate: (pos: HandPosition) => void;
}

const GestureController: React.FC<GestureControllerProps> = ({ onUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [motionIntensity, setMotionIntensity] = useState(0);
  
  // Internal tracking state
  const smoothedX = useRef(0.5);
  const smoothedY = useRef(0.5);
  const prevFrameRef = useRef<Uint8Array | null>(null);
  const detectionCounter = useRef(0);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 320, height: 240, frameRate: 30 } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play();
            setIsActive(true);
          };
        }
      } catch (err) {
        console.warn("Camera access failed:", err);
      }
    };

    startCamera();
    
    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (!isActive) return;

    let frameId: number;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const process = () => {
      if (video.paused || video.ended || video.readyState < 2) {
        frameId = requestAnimationFrame(process);
        return;
      }

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      if (prevFrameRef.current) {
        let totalX = 0;
        let totalY = 0;
        let count = 0;
        
        // Highly sensitive motion threshold
        const threshold = 28;

        for (let i = 0; i < data.length; i += 4) {
          const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
          const prevAvg = prevFrameRef.current[i / 4];
          const diff = Math.abs(avg - prevAvg);

          if (diff > threshold) {
            const pixelIndex = i / 4;
            const x = pixelIndex % canvas.width;
            const y = Math.floor(pixelIndex / canvas.width);
            totalX += x;
            totalY += y;
            count++;
          }
          prevFrameRef.current[i / 4] = avg;
        }

        setMotionIntensity(count);

        if (count > 400) { 
          detectionCounter.current = Math.min(detectionCounter.current + 1, 10);
          
          if (detectionCounter.current > 1) {
            // Mirror X for intuitive control
            const targetX = 1 - (totalX / count / canvas.width);
            const targetY = totalY / count / canvas.height;
            
            // Fast reactive smoothing
            const lerpFactor = 0.25; 
            smoothedX.current += (targetX - smoothedX.current) * lerpFactor;
            smoothedY.current += (targetY - smoothedY.current) * lerpFactor;
            
            onUpdate({
              x: smoothedX.current,
              y: smoothedY.current,
              z: 0,
              isDetected: true,
              gesture: count > 4000 ? 'open' : 'none'
            });
          }
        } else {
          detectionCounter.current = Math.max(detectionCounter.current - 1, 0);
          
          if (detectionCounter.current === 0) {
            onUpdate({ 
              x: smoothedX.current, 
              y: smoothedY.current, 
              z: 0, 
              isDetected: false, 
              gesture: 'none' 
            });
          }
        }
      } else {
        prevFrameRef.current = new Uint8Array(canvas.width * canvas.height);
      }

      frameId = requestAnimationFrame(process);
    };

    frameId = requestAnimationFrame(process);
    return () => cancelAnimationFrame(frameId);
  }, [isActive, onUpdate]);

  return (
    <div className="fixed top-8 left-8 z-50 flex flex-col gap-4">
      {/* Minimized Camera Feed */}
      <div className="relative w-40 h-30 bg-black/80 rounded-sm overflow-hidden border border-white/10 glass shadow-2xl group">
        <video 
          ref={videoRef} 
          autoPlay 
          muted 
          playsInline
          className="w-full h-full object-cover grayscale brightness-[1.8] contrast-[1.5] opacity-30 scale-x-[-1]"
        />
        <canvas ref={canvasRef} width="160" height="120" className="hidden" />
        
        {/* Signal Overlay */}
        <div className="absolute inset-0 flex flex-col justify-between p-2 pointer-events-none">
          <div className="flex justify-between items-center">
            <div className="text-[6px] text-blue-400 font-black tracking-[0.2em] uppercase">Sensory.Input</div>
            <div className={`w-1 h-1 rounded-full ${isActive ? 'bg-green-500 shadow-[0_0_5px_green]' : 'bg-red-500'} animate-pulse`} />
          </div>
          
          <div className="space-y-1">
            <div className="h-[2px] w-full bg-white/5 overflow-hidden">
              <div 
                className="h-full bg-blue-500 transition-all duration-100" 
                style={{ width: `${Math.min(100, (motionIntensity / 3000) * 100)}%` }} 
              />
            </div>
            <div className="text-[5px] text-white/30 font-mono">MOTION_INTENSITY::{motionIntensity}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GestureController;
