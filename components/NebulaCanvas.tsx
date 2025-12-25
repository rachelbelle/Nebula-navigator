
import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { HandPosition } from '../types';

interface NebulaCanvasProps {
  handPos: HandPosition;
}

const NebulaCanvas: React.FC<NebulaCanvasProps> = ({ handPos }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const handPosRef = useRef<HandPosition>(handPos);
  const targetRotation = useRef({ x: 0, y: 0 });
  const handStarGroup = useRef<THREE.Points | null>(null);

  useEffect(() => {
    handPosRef.current = handPos;
  }, [handPos]);

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);

    scene.background = new THREE.Color(0x000000);

    const createStarTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      const context = canvas.getContext('2d')!;
      const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
      // Hotter, more intense core
      gradient.addColorStop(0, 'rgba(255,255,255,1)');
      gradient.addColorStop(0.05, 'rgba(255,255,255,1)');
      gradient.addColorStop(0.15, 'rgba(230,250,255,1)');
      gradient.addColorStop(0.4, 'rgba(120,220,255,0.7)');
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      context.fillStyle = gradient;
      context.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(canvas);
    };

    const starTexture = createStarTexture();

    // BACKGROUND NEBULA - INCREASED DENSITY (80,000 Stars)
    const count = 80000; 
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const r = 4 + Math.pow(Math.random(), 3) * 50; 
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = r * Math.cos(phi);

      const mixedColor = new THREE.Color();
      // Variation in deep blues and cyans with boosted luminance
      mixedColor.setHSL(0.58 + Math.random() * 0.12, 0.9, 0.6 + Math.random() * 0.4);
      colors[i3] = mixedColor.r;
      colors[i3 + 1] = mixedColor.g;
      colors[i3 + 2] = mixedColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.055, // Larger stars
      vertexColors: true,
      transparent: true,
      opacity: 0.9, // Higher baseline opacity
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      depthWrite: false,
      map: starTexture,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // HAND STAR CLUSTER - INCREASED INTENSITY (1000 Stars)
    const handStarCount = 1000; 
    const handGeometry = new THREE.BufferGeometry();
    const handPositions = new Float32Array(handStarCount * 3);
    const handColors = new Float32Array(handStarCount * 3);

    for (let i = 0; i < handStarCount; i++) {
      const i3 = i * 3;
      const r = Math.random() * 2.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      handPositions[i3] = r * Math.sin(phi) * Math.cos(theta);
      handPositions[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      handPositions[i3 + 2] = r * Math.cos(phi);

      const c = new THREE.Color(0xffffff).lerp(new THREE.Color(0x7dd3fc), Math.random());
      handColors[i3] = c.r;
      handColors[i3 + 1] = c.g;
      handColors[i3 + 2] = c.b;
    }

    handGeometry.setAttribute('position', new THREE.BufferAttribute(handPositions, 3));
    handGeometry.setAttribute('color', new THREE.BufferAttribute(handColors, 3));

    const handMaterial = new THREE.PointsMaterial({
      size: 0.4, // Massive bright stars for tracking
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      map: starTexture,
      depthWrite: false
    });

    const handStars = new THREE.Points(handGeometry, handMaterial);
    scene.add(handStars);
    handStarGroup.current = handStars;

    camera.position.z = 20;

    let mouseX = 0, mouseY = 0;
    window.addEventListener('mousemove', (e) => {
      mouseX = (e.clientX / window.innerWidth) - 0.5;
      mouseY = (e.clientY / window.innerHeight) - 0.5;
    });

    const animate = () => {
      requestAnimationFrame(animate);
      const time = Date.now() * 0.001;
      const currentHand = handPosRef.current;

      // 1. Scene Rotation
      if (currentHand.isDetected) {
        targetRotation.current.x = (currentHand.y - 0.5) * 4.0;
        targetRotation.current.y = (currentHand.x - 0.5) * 4.0;
      } else {
        targetRotation.current.x = mouseY * 0.8;
        targetRotation.current.y = mouseX * 0.8;
      }
      points.rotation.x += (targetRotation.current.x - points.rotation.x) * 0.08;
      points.rotation.y += (targetRotation.current.y - points.rotation.y) * 0.08;
      points.rotation.z += 0.0002;

      // 2. 3D Hand Tracking Projection
      if (handStarGroup.current) {
        if (currentHand.isDetected) {
          handMaterial.opacity = Math.min(handMaterial.opacity + 0.15, 1.0);
          
          const target3DX = (currentHand.x - 0.5) * 32; 
          const target3DY = (0.5 - currentHand.y) * 24;
          
          handStarGroup.current.position.x += (target3DX - handStarGroup.current.position.x) * 0.25;
          handStarGroup.current.position.y += (target3DY - handStarGroup.current.position.y) * 0.25;
          
          handStarGroup.current.rotation.z += 0.08;
          handStarGroup.current.rotation.y += 0.04;
          handMaterial.size = 0.4 + Math.sin(time * 20) * 0.15; // Rapid vibration/pulse
        } else {
          handMaterial.opacity = Math.max(handMaterial.opacity - 0.08, 0);
          handStarGroup.current.position.x *= 0.95;
          handStarGroup.current.position.y *= 0.95;
        }
      }

      // 3. Ambient Shimmer - Higher intensity
      material.opacity = 0.7 + Math.sin(time * 0.8) * 0.2;

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      mountRef.current?.removeChild(renderer.domElement);
      scene.clear();
      geometry.dispose();
      material.dispose();
      handGeometry.dispose();
      handMaterial.dispose();
    };
  }, []);

  return <div ref={mountRef} className="fixed inset-0 z-0 bg-black" />;
};

export default NebulaCanvas;
