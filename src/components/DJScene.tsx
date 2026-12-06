"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useInView } from "@/lib/useInView";

/* ─── Floating particles ─────────────────────────────────── */
/* Ambient backdrop placeholder for the hero section — the laser rig that */
/* used to live here was removed; this keeps the spot populated until a  */
/* replacement visual is designed.                                       */

function Particles({ count = 280 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null!);

  const { geo, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 20;
      pos[i * 3 + 1] = Math.random() * 12 - 1.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 9;
      spd[i]         = 0.003 + Math.random() * 0.009;
    }
    const g = new THREE.BufferGeometry();
    const attr = new THREE.BufferAttribute(pos, 3);
    attr.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute("position", attr);
    return { geo: g, speeds: spd };
  }, [count]);

  useFrame(() => {
    const attr = geo.attributes.position as THREE.BufferAttribute;
    const arr  = attr.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += speeds[i];
      if (arr[i * 3 + 1] > 10) arr[i * 3 + 1] = -1.5;
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.026} color="#00ffcc" transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
}

/* ─── Export ─────────────────────────────────────────────── */

export default function DJScene() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef);
  return (
    <div ref={wrapRef} style={{ position: "absolute", inset: 0 }}>
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 9], fov: 65 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent", width: "100%", height: "100%" }}
      >
        <ambientLight intensity={0.07} />
        <Particles />
      </Canvas>
    </div>
  );
}
