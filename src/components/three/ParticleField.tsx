"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ParticleFieldProps {
  count?: number;
  burst?: boolean;
  dimmed?: boolean;
  reducedMotion?: boolean;
}

interface ParticleData {
  x: number;
  y: number;
  z: number;
  speed: number;
  scale: number;
  phase: number;
  radius: number;
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function ParticleField({
  count = 420,
  burst = false,
  dimmed = false,
  reducedMotion = false,
}: ParticleFieldProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const burstProgressRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo<ParticleData[]>(() => {
    const items: ParticleData[] = [];
    for (let i = 0; i < count; i++) {
      const r1 = seededRandom(i * 6 + 1);
      const r2 = seededRandom(i * 6 + 2);
      const r3 = seededRandom(i * 6 + 3);
      const r4 = seededRandom(i * 6 + 4);
      const r5 = seededRandom(i * 6 + 5);
      const r6 = seededRandom(i * 6 + 6);

      const angle = r1 * Math.PI * 2;
      const radius = 1.8 + r2 * 14;
      items.push({
        x: Math.cos(angle) * radius,
        y: (r3 - 0.5) * 12,
        z: (r4 - 0.5) * 18 - 2,
        speed: 0.15 + r5 * 0.45,
        scale: 0.015 + r6 * 0.035,
        phase: r1 * Math.PI * 2,
        radius,
      });
    }
    return items;
  }, [count]);

  useEffect(() => {
    if (!burst) {
      burstProgressRef.current = 0;
    }
  }, [burst]);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const elapsed = state.clock.elapsedTime;
    const motionFactor = reducedMotion ? 0.15 : 1;

    if (burst) {
      burstProgressRef.current = Math.min(1, burstProgressRef.current + delta * 1.15);
    }

    const burstBoost = burst ? 1 + burstProgressRef.current * 4.5 : 1;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const t = elapsed * p.speed * motionFactor + p.phase;

      const x = p.x * burstBoost + Math.sin(t * 0.7) * 0.25;
      const y = p.y * (1 + burstProgressRef.current * 1.8) + Math.cos(t * 0.5) * 0.25;
      const z = p.z + (burst ? burstProgressRef.current * 14 : Math.sin(t * 0.3) * 0.4);

      const twinkle = 0.75 + Math.sin(elapsed * 2.2 + p.phase) * 0.25;
      const finalScale = p.scale * twinkle * (dimmed ? 0.55 : 1);

      dummy.position.set(x, y, z);
      dummy.scale.setScalar(finalScale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 8, 8]} />
      <meshBasicMaterial
        color={dimmed ? "#52525b" : "#e4e4e7"}
        transparent
        opacity={dimmed ? 0.35 : 0.75}
        depthWrite={false}
      />
    </instancedMesh>
  );
}
