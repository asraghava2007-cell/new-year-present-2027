"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";

interface SceneCountdownProps {
  currentNumber: number;
  reducedMotion?: boolean;
}

export function SceneCountdown({
  currentNumber,
  reducedMotion = false,
}: SceneCountdownProps) {
  const numberGroupRef = useRef<THREE.Group>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const { camera, size } = useThree();
  const aspect = size.width / size.height;
  const responsiveScale = aspect < 1 ? Math.max(0.65, aspect * 0.95) : 1;

  useEffect(() => {
    camera.position.set(0, 0, 6.2);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  // Animate each countdown number (3, 2, 1) with scale, rotation, and ring burst
  useEffect(() => {
    const group = numberGroupRef.current;
    const ring = pulseRingRef.current;
    if (!group) return;

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        group.scale.set(1, 1, 1);
        group.rotation.set(0, 0, 0);
        return;
      }

      gsap.fromTo(
        group.scale,
        { x: 0.25, y: 0.25, z: 0.25 },
        { x: 1.05, y: 1.05, z: 1.05, duration: 0.65, ease: "back.out(1.6)" }
      );
      gsap.fromTo(
        group.rotation,
        { y: -0.65, x: 0.2 },
        { y: 0, x: 0, duration: 0.7, ease: "power3.out" }
      );

      if (ring) {
        gsap.fromTo(
          ring.scale,
          { x: 0.4, y: 0.4, z: 0.4 },
          { x: 2.6, y: 2.6, z: 2.6, duration: 0.9, ease: "power2.out" }
        );
        const mat = ring.material as THREE.MeshBasicMaterial;
        gsap.fromTo(
          mat,
          { opacity: 0.75 },
          { opacity: 0, duration: 0.9, ease: "power2.out" }
        );
      }
    });

    return () => ctx.revert();
  }, [currentNumber, reducedMotion]);

  useFrame((state, delta) => {
    if (reducedMotion || !numberGroupRef.current) return;
    numberGroupRef.current.rotation.y += delta * 0.22;
    numberGroupRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.06;
  });

  return (
    <group scale={responsiveScale}>
      <spotLight position={[3, 4, 6]} angle={0.5} penumbra={1} intensity={50} color="#ffffff" />
      <pointLight position={[-4, -2, 4]} intensity={18} color="#38bdf8" />
      <pointLight position={[4, 2, -2]} intensity={12} color="#a78bfa" />

      <group ref={numberGroupRef}>
        <Text
          fontSize={3.4}
          anchorX="center"
          anchorY="middle"
        >
          {String(currentNumber)}
          <meshPhysicalMaterial
            color="#fafafa"
            metalness={1}
            roughness={0.05}
            clearcoat={1}
            clearcoatRoughness={0.03}
            envMapIntensity={2.8}
          />
        </Text>
      </group>

      {/* Expanding shockwave ring per tick */}
      <mesh ref={pulseRingRef} position={[0, 0, -0.4]}>
        <ringGeometry args={[1.35, 1.42, 64]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
