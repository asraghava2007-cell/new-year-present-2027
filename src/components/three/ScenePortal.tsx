"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";

interface ScenePortalProps {
  isEntering: boolean;
  reducedMotion?: boolean;
}

const PORTAL_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PORTAL_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vUv;

  void main() {
    vec2 centered = vUv - 0.5;
    float dist = length(centered) * 2.0;
    float angle = atan(centered.y, centered.x);

    float swirl = sin(angle * 5.0 - uTime * 2.2 + dist * 7.0) * 0.5 + 0.5;
    float ripple = sin(dist * 14.0 - uTime * 3.0) * 0.5 + 0.5;

    vec3 coreColor = vec3(0.05, 0.08, 0.14);
    vec3 cyanAccent = vec3(0.22, 0.74, 0.97);
    vec3 amberAccent = vec3(0.96, 0.75, 0.25);

    vec3 color = mix(coreColor, cyanAccent, swirl * (1.0 - dist) * 0.65);
    color = mix(color, amberAccent, ripple * smoothstep(0.55, 0.98, dist) * 0.45);

    float edgeGlow = smoothstep(0.7, 0.98, dist) * (1.0 - smoothstep(0.98, 1.0, dist));
    color += cyanAccent * edgeGlow * 1.4 * uIntensity;

    float alpha = (1.0 - smoothstep(0.92, 1.0, dist)) * (0.65 + 0.35 * swirl);
    gl_FragColor = vec4(color, alpha * uIntensity);
  }
`;

export function ScenePortal({
  isEntering,
  reducedMotion = false,
}: ScenePortalProps) {
  const portalGroupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const trailRingRef = useRef<THREE.Mesh>(null);
  const shaderMatRef = useRef<THREE.ShaderMaterial>(null);
  const { camera, size } = useThree();
  const aspect = size.width / size.height;
  const responsiveScale = aspect < 1 ? Math.max(0.58, aspect * 0.92) : 1;

  const shaderUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 1 },
    }),
    []
  );

  useEffect(() => {
    camera.position.set(0, 0, 7.6);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  // Expand portal & fly camera through it when REVEAL MY SURPRISE is clicked
  useEffect(() => {
    if (!isEntering) return;

    const ctx = gsap.context(() => {
      gsap.to(camera.position, {
        z: -1.8,
        duration: 1.25,
        ease: "power3.in",
      });

      if (portalGroupRef.current) {
        gsap.to(portalGroupRef.current.scale, {
          x: 2.8,
          y: 2.8,
          z: 2.8,
          duration: 1.25,
          ease: "power3.in",
        });
      }

      gsap.to(shaderUniforms.uIntensity, {
        value: 2.4,
        duration: 0.9,
        ease: "power2.out",
      });
    });

    return () => ctx.revert();
  }, [isEntering, camera, shaderUniforms]);

  useFrame((state, delta) => {
    const elapsed = state.clock.elapsedTime;
    const motion = reducedMotion ? 0.1 : 1;

    if (shaderMatRef.current) {
      shaderMatRef.current.uniforms.uTime.value = elapsed * motion;
    }

    if (!isEntering) {
      // Slow approach + mouse parallax
      const targetZ = Math.max(5.8, 7.6 - Math.min(1.6, elapsed * 0.08));
      const targetX = state.pointer.x * 0.5 * motion;
      const targetY = state.pointer.y * 0.35 * motion;

      state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, 0.04);
      state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, 0.04);
      state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, 0.02);
      state.camera.lookAt(0, 0, 0);
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.35 * motion;
      outerRingRef.current.rotation.y = Math.sin(elapsed * 0.5) * 0.12 * motion;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= delta * 0.55 * motion;
      innerRingRef.current.rotation.x = Math.cos(elapsed * 0.4) * 0.14 * motion;
    }
    if (trailRingRef.current) {
      trailRingRef.current.rotation.z += delta * 0.9 * motion;
    }
  });

  return (
    <group ref={portalGroupRef} scale={responsiveScale}>
      <pointLight position={[0, 0, 2]} intensity={25} color="#38bdf8" />
      <pointLight position={[0, 0, -2]} intensity={16} color="#f59e0b" />

      {/* Custom shader portal core */}
      <mesh position={[0, 0, -0.2]}>
        <circleGeometry args={[2.1, 64]} />
        <shaderMaterial
          ref={shaderMatRef}
          vertexShader={PORTAL_VERTEX_SHADER}
          fragmentShader={PORTAL_FRAGMENT_SHADER}
          uniforms={shaderUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Outer metallic chrome ring */}
      <mesh ref={outerRingRef}>
        <torusGeometry args={[2.25, 0.045, 24, 128]} />
        <meshPhysicalMaterial
          color="#e4e4e7"
          metalness={1}
          roughness={0.08}
          clearcoat={1}
          envMapIntensity={2.5}
        />
      </mesh>

      {/* Inner glowing cyan ring */}
      <mesh ref={innerRingRef}>
        <torusGeometry args={[1.95, 0.022, 16, 100]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#38bdf8"
          emissiveIntensity={2}
          toneMapped={false}
        />
      </mesh>

      {/* Animated light trail arc */}
      <mesh ref={trailRingRef} position={[0, 0, 0.08]}>
        <torusGeometry args={[2.45, 0.012, 12, 90, Math.PI * 0.85]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.8} />
      </mesh>
    </group>
  );
}
