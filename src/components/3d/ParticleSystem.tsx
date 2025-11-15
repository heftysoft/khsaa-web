'use client';

import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { canHandle3D } from '@/lib/three/utils';

interface ParticleSystemProps {
  count?: number;
  color?: string;
  size?: number;
  speed?: number;
  className?: string;
}

function Particles({ 
  count = 100,
  color = '#ffffff',
  size = 0.05,
  speed = 0.001
}: { 
  count?: number;
  color?: string;
  size?: number;
  speed?: number;
}) {
  // eslint-disable-next-line react-hooks/rules-of-hooks -- React Three Fiber component
  const particlesRef = useRef<THREE.Points>(null);

  // eslint-disable-next-line react-hooks/rules-of-hooks -- React Three Fiber component
  useFrame(() => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y += speed;
      particlesRef.current.rotation.x += speed * 0.5;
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
      <pointsMaterial size={size} color={color} />
    </points>
  );
}

function SceneContent(props: ParticleSystemProps) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 5]} />
      <ambientLight intensity={0.5} />
      <Particles {...props} />
    </>
  );
}

export function ParticleSystem({ 
  count = 100,
  color = '#ffffff',
  size = 0.05,
  speed = 0.001,
  className = '' 
}: ParticleSystemProps) {
  if (!canHandle3D()) {
    return null; // No fallback for particle system
  }

  return (
    <div className={className}>
      <Canvas>
        <Suspense fallback={null}>
          <SceneContent 
            count={count}
            color={color}
            size={size}
            speed={speed}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}

