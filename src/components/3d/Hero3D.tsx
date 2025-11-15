'use client';

import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { canHandle3D } from '@/lib/three/utils';

interface Hero3DProps {
  title?: string;
  subtitle?: string;
  backgroundType?: 'particles' | 'shapes' | 'hybrid';
  className?: string;
}

// Floating geometric shape
function FloatingShape({ position, rotationSpeed }: { position: [number, number, number]; rotationSpeed: number }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += rotationSpeed;
      meshRef.current.rotation.y += rotationSpeed;
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime) * 0.2;
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <boxGeometry args={[0.5, 0.5, 0.5]} />
      <meshStandardMaterial color="#3b82f6" opacity={0.6} transparent />
    </mesh>
  );
}

// Particle system
function ParticleSystem({ count = 50 }: { count?: number }) {
  // eslint-disable-next-line react-hooks/rules-of-hooks -- React Three Fiber component
  const particlesRef = useRef<THREE.Points>(null);

  // eslint-disable-next-line react-hooks/rules-of-hooks -- React Three Fiber component
  useFrame(() => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y += 0.001;
    }
  });

  const particles = new Float32Array(count * 3);
  for (let i = 0; i < count * 3; i++) {
    particles[i] = (Math.random() - 0.5) * 10;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(particles, 3));

  return (
    <points ref={particlesRef} geometry={geometry}>
      <pointsMaterial size={0.05} color="#ffffff" />
    </points>
  );
}

// Main 3D scene content
function SceneContent({ backgroundType = 'hybrid' }: { backgroundType?: 'particles' | 'shapes' | 'hybrid' }) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 5]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 5, 5]} intensity={0.8} />
      
      {backgroundType === 'shapes' || backgroundType === 'hybrid' ? (
        <>
          <FloatingShape position={[-2, 1, -2]} rotationSpeed={0.01} />
          <FloatingShape position={[2, -1, -3]} rotationSpeed={0.015} />
          <FloatingShape position={[0, 2, -1]} rotationSpeed={0.008} />
        </>
      ) : null}
      
      {backgroundType === 'particles' || backgroundType === 'hybrid' ? (
        <ParticleSystem count={50} />
      ) : null}
      
      <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
    </>
  );
}

export function Hero3D({ 
  title, 
  subtitle, 
  backgroundType = 'hybrid',
  className = '' 
}: Hero3DProps) {
  if (!canHandle3D()) {
    // Fallback to 2D version
    return (
      <div className={`relative h-screen flex items-center justify-center ${className}`}>
        <div className="text-center z-10">
          {title && <h1 className="text-4xl font-bold mb-4">{title}</h1>}
          {subtitle && <p className="text-xl">{subtitle}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative h-screen ${className}`}>
      <Canvas className="absolute inset-0">
        <Suspense fallback={null}>
          <SceneContent backgroundType={backgroundType} />
        </Suspense>
      </Canvas>
      {(title || subtitle) && (
        <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
          <div className="text-center">
            {title && <h1 className="text-4xl md:text-6xl font-bold mb-4 text-white drop-shadow-lg">{title}</h1>}
            {subtitle && <p className="text-xl md:text-2xl text-white/90 drop-shadow">{subtitle}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

