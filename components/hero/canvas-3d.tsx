"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";

function createFibonacciSphere(count: number, radius: number) {
  const positions = new Float32Array(count * 3);
  const goldenRatio = (1 + Math.sqrt(5)) / 2;

  for (let i = 0; i < count; i++) {
    const theta = (2 * Math.PI * i) / goldenRatio;
    const phi = Math.acos(1 - (2 * (i + 0.5)) / count);

    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = radius * Math.cos(phi);
  }
  return positions;
}

function ParticleSphere({ reduceMotion }: { reduceMotion: boolean }) {
  const purpleRef = useRef<THREE.Points | null>(null);
  const blueRef = useRef<THREE.Points | null>(null);

  const purpleSphere = useMemo(() => createFibonacciSphere(1100, 1.85), []);
  const blueSphere = useMemo(() => createFibonacciSphere(320, 2.2), []);

  useFrame((_state, delta) => {
    if (reduceMotion) return;
    if (purpleRef.current) {
      purpleRef.current.rotation.x += delta * 0.032;
      purpleRef.current.rotation.y += delta * 0.05;
    }
    if (blueRef.current) {
      blueRef.current.rotation.x -= delta * 0.018;
      blueRef.current.rotation.y += delta * 0.03;
    }
  });

  return (
    <group rotation={[0, 0, Math.PI / 4]}>
      <Points ref={purpleRef} positions={purpleSphere} stride={3} frustumCulled={false}>
        <PointMaterial
          transparent
          color="#8B5CF6"
          size={0.015}
          sizeAttenuation={true}
          depthWrite={false}
          opacity={0.85}
        />
      </Points>
      <Points ref={blueRef} positions={blueSphere} stride={3} frustumCulled={false}>
        <PointMaterial
          transparent
          color="#21D4FD"
          size={0.012}
          sizeAttenuation={true}
          depthWrite={false}
          opacity={0.45}
        />
      </Points>
    </group>
  );
}

export default function Canvas3D() {
  const shouldReduceMotion = useReducedMotion() ?? false;

  return (
    <div className="absolute inset-0 -z-10 pointer-events-none select-none opacity-45 md:opacity-65">
      <Canvas camera={{ position: [0, 0, 1.8] }} dpr={[1, 1.75]}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} color="#268BFF" intensity={0.6} />
        <ParticleSphere reduceMotion={shouldReduceMotion} />
      </Canvas>
    </div>
  );
}
