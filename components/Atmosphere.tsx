"use client";

/**
 * components/Atmosphere.tsx
 *
 * Decoration-only Three.js atmosphere layer:
 *  - Single <Canvas> fixed behind all content (z-index: 0, pointer-events: none)
 *  - ~380 slow-drifting dust particles in #f1e6d6 at low opacity
 *  - Faint angled light beam from the upper left (additive blending, no textures)
 *  - Pauses frameloop when tab is hidden
 *  - Falls back to a static CSS glow if prefers-reduced-motion is on,
 *    viewport width < 480px, WebGL is unavailable, hardwareConcurrency <= 4,
 *    or if the ErrorBoundary catches a WebGL failure.
 */

import React, { Component, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const PARTICLE_COUNT = 380;

// ─── Error Boundary ──────────────────────────────────────────────────────────
interface ErrorBoundaryState {
  hasError: boolean;
}

class AtmosphereErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    // WebGL failure is handled gracefully by rendering the static CSS fallback
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

// ─── Static CSS Fallback ─────────────────────────────────────────────────────
function StaticAtmosphereFallback() {
  return <div className="atmosphere-fallback" aria-hidden="true" />;
}

// Deterministic pseudo-random helper (0..1) so render/useMemo stays pure
function seededNoise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

// ─── Three.js Dust Particles ─────────────────────────────────────────────────
function DustParticles() {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      arr[i * 3] = (seededNoise(i * 3 + 1) - 0.5) * 14;
      arr[i * 3 + 1] = (seededNoise(i * 3 + 2) - 0.5) * 9;
      arr[i * 3 + 2] = (seededNoise(i * 3 + 3) - 0.5) * 6;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const dt = Math.min(delta, 0.1);
    const posAttr = pts.geometry.getAttribute(
      "position"
    ) as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const idx = i * 3;
      arr[idx] += dt * 0.035;
      arr[idx + 1] += dt * 0.045;

      if (arr[idx] > 7) arr[idx] = -7;
      if (arr[idx + 1] > 4.5) arr[idx + 1] = -4.5;
    }
    posAttr.needsUpdate = true;
    pts.rotation.y += dt * 0.006;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#f1e6d6"
        size={0.042}
        sizeAttenuation
        transparent
        opacity={0.22}
        depthWrite={false}
      />
    </points>
  );
}

// ─── Upper-Left Faint Light Beam ─────────────────────────────────────────────
function LightBeam() {
  const meshRef = useRef<THREE.Mesh>(null);

  const shaderArgs = useMemo(
    () => ({
      uniforms: {
        uColor: { value: new THREE.Color("#f1e6d6") },
        uOpacity: { value: 0.055 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          // Soft beam originating from top edge (vUv.y = 1.0) fading downward and toward sides
          float along = smoothstep(0.0, 0.95, vUv.y);
          float across = sin(vUv.x * 3.14159265);
          across = pow(max(across, 0.0), 1.8);
          float alpha = along * across * uOpacity;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    }),
    []
  );

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    // Very slow, calm sway
    meshRef.current.rotation.z =
      -0.62 + Math.sin(clock.getElapsedTime() * 0.14) * 0.025;
  });

  return (
    <mesh
      ref={meshRef}
      position={[-2.6, 2.1, -1.5]}
      rotation={[0, 0, -0.62]}
    >
      <planeGeometry args={[5.5, 11]} />
      <shaderMaterial args={[shaderArgs]} />
    </mesh>
  );
}

// ─── Capability & Preference Check ───────────────────────────────────────────
function checkCanRenderWebGL(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return false;
  }
  if (window.innerWidth < 480) {
    return false;
  }
  if (
    typeof navigator.hardwareConcurrency === "number" &&
    navigator.hardwareConcurrency <= 4
  ) {
    return false;
  }
  try {
    const testCanvas = document.createElement("canvas");
    const gl =
      testCanvas.getContext("webgl2") || testCanvas.getContext("webgl");
    if (!gl) return false;
  } catch {
    return false;
  }
  return true;
}

// ─── Main Export ─────────────────────────────────────────────────────────────
export default function Atmosphere() {
  const [canRender, setCanRender] = useState<boolean | null>(null);
  const [isTabVisible, setIsTabVisible] = useState(true);

  useEffect(() => {
    const evaluate = () => {
      setCanRender(checkCanRenderWebGL());
    };
    evaluate();

    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    mql.addEventListener("change", evaluate);
    window.addEventListener("resize", evaluate);

    const onVisChange = () => {
      setIsTabVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", onVisChange);

    return () => {
      mql.removeEventListener("change", evaluate);
      window.removeEventListener("resize", evaluate);
      document.removeEventListener("visibilitychange", onVisChange);
    };
  }, []);

  if (canRender === null) {
    return null;
  }

  if (!canRender) {
    return <StaticAtmosphereFallback />;
  }

  return (
    <AtmosphereErrorBoundary fallback={<StaticAtmosphereFallback />}>
      <div className="atmosphere-layer" aria-hidden="true">
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 5], fov: 50 }}
          gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
          frameloop={isTabVisible ? "always" : "never"}
        >
          <LightBeam />
          <DustParticles />
        </Canvas>
      </div>
    </AtmosphereErrorBoundary>
  );
}
