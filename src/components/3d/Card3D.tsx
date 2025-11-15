'use client';

import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { canHandle3D } from '@/lib/three/utils';
import { ReactNode } from 'react';

interface Card3DProps {
  children?: ReactNode;
  className?: string;
  tiltIntensity?: number;
}

// 3D card content
function CardContent({ 
  tiltIntensity = 0.1 
}: { 
  tiltIntensity?: number 
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * tiltIntensity;
      meshRef.current.rotation.x = Math.cos(state.clock.elapsedTime * 0.3) * tiltIntensity * 0.5;
    }
  });

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 3]} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={0.8} />
      
      <mesh ref={meshRef}>
        <boxGeometry args={[2, 2.5, 0.2]} />
        <meshStandardMaterial 
          color="#ffffff" 
          metalness={0.3}
          roughness={0.4}
        />
      </mesh>
    </>
  );
}

export function Card3D({ 
  children, 
  className = '',
  tiltIntensity = 0.1 
}: Card3DProps) {
  if (!canHandle3D()) {
    // Fallback to regular card
    return (
      <div className={`bg-card rounded-lg shadow-lg p-6 ${className}`}>
        {children}
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <div className="absolute inset-0 rounded-lg overflow-hidden">
        <Canvas>
          <Suspense fallback={null}>
            <CardContent tiltIntensity={tiltIntensity} />
          </Suspense>
        </Canvas>
      </div>
      {children && (
        <div className="relative z-10 p-6">
          {children}
        </div>
      )}
    </div>
  );
}

