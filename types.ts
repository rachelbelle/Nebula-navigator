
export interface VibeData {
  keyword: string;
  response: string;
  imageUrl?: string;
  timestamp: number;
}

export interface HandPosition {
  x: number;
  y: number;
  z: number;
  isDetected: boolean;
  gesture: 'none' | 'open' | 'closed';
}
