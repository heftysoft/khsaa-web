'use client';

import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { canHandle3D } from '@/lib/three/utils';

interface Background3DProps {
  intensity?: number;
  particleCount?: number;
  className?: string;
}

// Subtle particle background
function ParticleBackground({ count = 30 }: { count?: number }) {
  // eslint-disable-next-line react-hooks/rules-of-hooks -- React Three Fiber component
  const particlesRef = useRef<THREE.Points>(null);

  // eslint-disable-next-line react-hooks/rules-of-hooks -- React Three Fiber component
  useFrame(() => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y += 0.0005;
    }
  });

  const particles = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i++) {
    particles[i] = (Math.random() - 0.5) * 20;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(particles, 3));

  return (
    <points ref={particlesRef} geometry={geometry}>
      <pointsMaterial size={0.02} color="#ffffff" opacity={0.3} transparent />
    </points>
  );
}

// Subtle geometric shapes
function SubtleShapes() {
  const shapesRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (shapesRef.current) {
      shapesRef.current.rotation.y += 0.001;
    }
  });

  // Pre-generate positions to avoid hooks in loop
  const positions = Array.from({ length: 5 }, () => [
    (Math.random() - 0.5) * 10,
    (Math.random() - 0.5) * 10,
    (Math.random() - 0.5) * 5,
  ] as [number, number, number]);

  return (
    <group ref={shapesRef}>
      {positions.map((pos, i) => (
        <mesh key={i} position={pos}>
          <boxGeometry args={[0.3, 0.3, 0.3]} />
          <meshStandardMaterial 
            color="#3b82f6" 
            opacity={0.1} 
            transparent 
          />
        </mesh>
      ))}
    </group>
  );
}

function SceneContent({ 
  intensity = 0.3,
  particleCount = 30 
}: { 
  intensity?: number;
  particleCount?: number;
}) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 10]} />
      <ambientLight intensity={intensity} />
      <ParticleBackground count={particleCount} />
      <SubtleShapes />
    </>
  );
}

export function Background3D({ 
  intensity = 0.3,
  particleCount = 30,
  className = '' 
}: Background3DProps) {
  if (!canHandle3D()) {
    return null; // No fallback needed for background
  }

  return (
    <div className={`fixed inset-0 -z-10 ${className}`}>
      <Canvas>
        <Suspense fallback={null}>
          <SceneContent intensity={intensity} particleCount={particleCount} />
        </Suspense>
      </Canvas>
    </div>
  );
}

