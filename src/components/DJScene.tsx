"use client";

import { useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { useInView } from "@/lib/useInView";

/* Ambient backdrop placeholder for the hero section — the laser rig that */
/* used to live here was removed; this keeps the spot populated until a  */
/* replacement visual is designed.                                       */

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
      </Canvas>
    </div>
  );
}
