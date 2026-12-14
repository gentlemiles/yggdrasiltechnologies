"use client";

import { Component, Suspense, useMemo, useRef, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Edges, Float } from "@react-three/drei";
import * as THREE from "three";
import { Hero3DFallback, type Hero3DVariant } from "./Hero3DFallback";

interface SceneErrorBoundaryProps {
  variant: Hero3DVariant;
  children: ReactNode;
}

class SceneErrorBoundary extends Component<SceneErrorBoundaryProps, { hasError: boolean }> {
  constructor(props: SceneErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <Hero3DFallback
          variant={this.props.variant}
          statusLabel="WEBGL FALLBACK ACTIVE"
        />
      );
    }
    return this.props.children;
  }
}

function ObsidianMonolithRig({ paused }: { paused: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const cubes = useMemo(
    () => [
      { pos: [-1.75, 0.95, 0.35] as [number, number, number], size: 0.42, accent: true, speed: 1.1 },
      { pos: [1.8, 0.72, -0.2] as [number, number, number], size: 0.52, accent: false, speed: 0.8 },
      { pos: [-1.45, -1.05, 0.45] as [number, number, number], size: 0.36, accent: false, speed: 1.3 },
      { pos: [1.55, -0.92, 0.55] as [number, number, number], size: 0.32, accent: true, speed: 1.45 },
      { pos: [0.25, 1.55, -0.65] as [number, number, number], size: 0.28, accent: false, speed: 0.95 },
      { pos: [-0.45, -1.45, -0.4] as [number, number, number], size: 0.26, accent: true, speed: 1.2 },
    ],
    []
  );

  useFrame((state, delta) => {
    if (paused) return;
    const clampedDelta = Math.min(delta, 0.05);
    if (groupRef.current) {
      const targetX = state.pointer.y * 0.22;
      const targetY = state.pointer.x * 0.35;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetX,
        clampedDelta * 3
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetY + state.clock.elapsedTime * 0.14,
        clampedDelta * 3
      );
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += clampedDelta * 0.16;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Central Matte Obsidian Architectural Monolith */}
      <Float speed={paused ? 0 : 1.4} rotationIntensity={0.25} floatIntensity={0.35}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.45, 2.05, 1.45]} />
          <meshStandardMaterial
            color="#24242d"
            metalness={0.22}
            roughness={0.38}
          />
          <Edges threshold={15} color="#ffd60a" />
        </mesh>

        {/* Inner High-Voltage Core Strip */}
        <mesh position={[0, 0, 0.74]}>
          <boxGeometry args={[0.16, 1.48, 0.05]} />
          <meshStandardMaterial
            color="#ffd60a"
            emissive="#facc15"
            emissiveIntensity={1.85}
            roughness={0.18}
          />
        </mesh>
      </Float>

      {/* Orbital Telemetry Ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2.4, 0.25, 0]}>
        <torusGeometry args={[2.35, 0.02, 14, 80]} />
        <meshBasicMaterial color="#facc15" transparent opacity={0.78} />
      </mesh>

      {/* Floating Low-Poly Matte Obsidian & Electric Yellow Cubes */}
      {cubes.map((c, idx) => (
        <Float
          key={idx}
          speed={paused ? 0 : c.speed}
          rotationIntensity={0.6}
          floatIntensity={0.55}
        >
          <mesh position={c.pos} rotation={[idx * 0.4, idx * 0.6, 0]}>
            <boxGeometry args={[c.size, c.size, c.size]} />
            {c.accent ? (
              <meshStandardMaterial
                color="#facc15"
                emissive="#facc15"
                emissiveIntensity={0.65}
                metalness={0.15}
                roughness={0.25}
              />
            ) : (
              <meshStandardMaterial
                color="#2c2c36"
                metalness={0.2}
                roughness={0.42}
              />
            )}
            <Edges threshold={15} color={c.accent ? "#09090b" : "#a1a1aa"} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

function DatacenterTopologyRig({ paused }: { paused: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const pulseNodesRef = useRef<THREE.Group>(null);

  const racks = useMemo(
    () => [
      { x: -1.75, z: -0.25, h: 2.1, active: false },
      { x: -0.6, z: 0.2, h: 2.55, active: true },
      { x: 0.6, z: 0.2, h: 2.55, active: true },
      { x: 1.75, z: -0.25, h: 2.1, active: false },
    ],
    []
  );

  useFrame((state, delta) => {
    if (paused) return;
    const dt = Math.min(delta, 0.05);
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        state.pointer.x * 0.28 + Math.sin(state.clock.elapsedTime * 0.25) * 0.18,
        dt * 2.5
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        0.18 + state.pointer.y * 0.12,
        dt * 2.5
      );
    }
    if (pulseNodesRef.current) {
      pulseNodesRef.current.children.forEach((child, idx) => {
        const t = (state.clock.elapsedTime * 0.8 + idx * 0.45) % 2;
        const x = -2.1 + t * 2.1;
        child.position.x = x;
      });
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.15, 0]}>
      {/* Base Circuit-Root Floor Plane */}
      <gridHelper args={[7, 14, "#facc15", "#3f3f46"]} position={[0, -1.35, 0]} />

      {/* Modular Server Rack Monoliths */}
      {racks.map((rack, i) => (
        <group key={i} position={[rack.x, -1.35 + rack.h / 2, rack.z]}>
          <mesh>
            <boxGeometry args={[0.82, rack.h, 0.92]} />
            <meshStandardMaterial color="#23232c" metalness={0.22} roughness={0.38} />
            <Edges threshold={15} color={rack.active ? "#ffd60a" : "#71717a"} />
          </mesh>
          {/* LED Telemetry Slots */}
          {[-0.65, -0.25, 0.15, 0.55].map((yOffset, slotIdx) => (
            <mesh key={slotIdx} position={[0, yOffset, 0.47]}>
              <boxGeometry args={[0.56, 0.07, 0.025]} />
              <meshStandardMaterial
                color={rack.active || slotIdx === 3 ? "#ffd60a" : "#22c55e"}
                emissive={rack.active || slotIdx === 3 ? "#facc15" : "#22c55e"}
                emissiveIntensity={rack.active ? 1.65 : 1.1}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Interconnect Fiber Bus + Traveling Pulse Nodes */}
      <mesh position={[0, -1.28, 0.95]}>
        <boxGeometry args={[4.4, 0.04, 0.04]} />
        <meshBasicMaterial color="#facc15" transparent opacity={0.9} />
      </mesh>
      <group ref={pulseNodesRef}>
        {[0, 1, 2].map((n) => (
          <mesh key={n} position={[-2, -1.28, 0.95]}>
            <sphereGeometry args={[0.095, 14, 14]} />
            <meshBasicMaterial color="#ffd60a" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

interface Hero3DSceneInnerProps {
  variant: Hero3DVariant;
  isVisible: boolean;
  paused: boolean;
  mobile: boolean;
}

export default function Hero3DSceneInner({
  variant,
  isVisible,
  paused,
  mobile,
}: Hero3DSceneInnerProps) {
  return (
    <SceneErrorBoundary variant={variant}>
      <Canvas
        dpr={mobile ? 1 : [1, 1.5]}
        frameloop={isVisible && !paused ? "always" : "demand"}
        camera={{ position: [0, 0.4, 5.4], fov: 42 }}
        gl={{ antialias: !mobile, alpha: true, powerPreference: "low-power" }}
        fallback={
          <Hero3DFallback variant={variant} statusLabel="WEBGL UNAVAILABLE" />
        }
        className="h-full w-full"
      >
        <hemisphereLight args={["#f4f4f5", "#18181b", 1.15]} />
        <ambientLight intensity={0.75} />
        <directionalLight position={[5, 6, 6]} intensity={2.4} color="#fffbeb" />
        <directionalLight position={[-5, -1, 4]} intensity={1.6} color="#facc15" />
        <pointLight position={[0, 2.5, 4]} intensity={2.1} color="#ffd60a" distance={14} />

        <Suspense fallback={null}>
          {variant === "datacenter" ? (
            <DatacenterTopologyRig paused={paused || !isVisible} />
          ) : (
            <ObsidianMonolithRig paused={paused || !isVisible} />
          )}
        </Suspense>
      </Canvas>
    </SceneErrorBoundary>
  );
}
