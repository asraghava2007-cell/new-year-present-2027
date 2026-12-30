"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Float, Text } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";

interface SceneUniverseProps {
  isTransitioning: boolean;
  reducedMotion?: boolean;
}

export function SceneUniverse({
  isTransitioning,
  reducedMotion = false,
}: SceneUniverseProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const { camera, size } = useThree();
  const aspect = size.width / size.height;
  const responsiveScale = aspect < 1 ? Math.max(0.52, aspect * 0.85) : 1;

  // Reset camera on mount
  useEffect(() => {
    camera.position.set(0, 0.15, 7.2);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  // Cinematic camera push when ENTER 2027 is clicked
  useEffect(() => {
    if (!isTransitioning) return;

    const ctx = gsap.context(() => {
      gsap.to(camera.position, {
        z: 1.8,
        y: 0,
        duration: 1.05,
        ease: "power3.inOut",
      });
      if (groupRef.current) {
        gsap.to(groupRef.current.scale, {
          x: 1.35,
          y: 1.35,
          z: 1.35,
          duration: 1.05,
          ease: "power3.in",
        });
      }
    });

    return () => ctx.revert();
  }, [isTransitioning, camera]);

  useFrame((state, delta) => {
    if (isTransitioning) return;

    const elapsed = state.clock.elapsedTime;
    const motion = reducedMotion ? 0 : 1;

    // Subtle mouse parallax + slow cinematic camera drift
    const targetX = state.pointer.x * 0.45 * motion + Math.sin(elapsed * 0.25) * 0.18 * motion;
    const targetY = state.pointer.y * 0.25 * motion + Math.cos(elapsed * 0.2) * 0.12 * motion + 0.15;

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, 0.04);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, 0.04);
    state.camera.lookAt(0, 0, 0);

    if (ringRef.current && !reducedMotion) {
      ringRef.current.rotation.z += delta * 0.08;
      ringRef.current.rotation.x = Math.PI / 2.4 + Math.sin(elapsed * 0.3) * 0.06;
    }
  });

  return (
    <group ref={groupRef} scale={responsiveScale}>
      {/* Volumetric-style key & rim lights */}
      <spotLight
        position={[4, 5, 6]}
        angle={0.45}
        penumbra={0.9}
        intensity={45}
        color="#f4f4f5"
      />
      <pointLight position={[-5, -2, 3]} intensity={14} color="#38bdf8" />
      <pointLight position={[5, 1, -2]} intensity={10} color="#f59e0b" />

      {/* Giant Metallic Chrome 2027 */}
      <Float
        speed={reducedMotion ? 0 : 1.4}
        rotationIntensity={reducedMotion ? 0 : 0.12}
        floatIntensity={reducedMotion ? 0 : 0.28}
      >
        <Text
          fontSize={2.35}
          letterSpacing={-0.05}
          position={[0, 0.35, -0.5]}
          anchorX="center"
          anchorY="middle"
        >
          2027
          <meshPhysicalMaterial
            color="#e4e4e7"
            metalness={1}
            roughness={0.07}
            clearcoat={1}
            clearcoatRoughness={0.04}
            envMapIntensity={2.5}
          />
        </Text>
      </Float>

      {/* Subtle metallic orbital ring */}
      <mesh ref={ringRef} position={[0, 0.25, -0.8]} rotation={[Math.PI / 2.4, 0, 0]}>
        <torusGeometry args={[3.4, 0.015, 16, 120]} />
        <meshStandardMaterial
          color="#a1a1aa"
          metalness={0.95}
          roughness={0.15}
          emissive="#27272a"
          emissiveIntensity={0.6}
        />
      </mesh>
    </group>
  );
}
