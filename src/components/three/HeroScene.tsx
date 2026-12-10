"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, Float } from "@react-three/drei";
import { useEffect, useRef, useState, type RefObject } from "react";
import type { Group } from "three";
import { colors } from "@/theme/tokens";

function Monolith() {
  const group = useRef<Group>(null);
  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const { x, y } = state.pointer;
    g.rotation.y += dt * 0.18;
    g.rotation.x += (y * 0.3 - g.rotation.x) * Math.min(1, dt * 2);
    g.position.x += (x * 0.25 - g.position.x) * Math.min(1, dt * 2);
  });
  return (
    <group ref={group}>
      <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.6}>
        <mesh>
          <torusKnotGeometry args={[1, 0.34, 160, 28]} />
          <meshStandardMaterial color={colors.metal} metalness={1} roughness={0.22} envMapIntensity={1.15} />
        </mesh>
        <mesh scale={1.62}>
          <icosahedronGeometry args={[1, 1]} />
          <meshBasicMaterial color={colors.lime} wireframe transparent opacity={0.16} />
        </mesh>
      </Float>
    </group>
  );
}

// Frame-rate watchdog: if the device can't keep up (software GL, very low-end GPU), give up on
// the 3D and let the static fallback take over, so rendering never starves the page's own UI.
function Watchdog({ onDegrade }: { onDegrade: () => void }) {
  const win = useRef<number[]>([]);
  const seen = useRef(0);
  useFrame((_, dt) => {
    if (++seen.current <= 2) return; // ignore shader-compile / resume frames
    const w = win.current;
    w.push(dt);
    if (w.length > 12) w.shift();
    if (w.length >= 6 && w.reduce((a, b) => a + b, 0) / w.length > 0.07) onDegrade();
  });
  return null;
}

// Render only while the hero is on screen, the tab is visible and the user is not mid-scroll.
function useActive(ref: RefObject<HTMLDivElement | null>) {
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [scrolling, setScrolling] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0 });
    if (ref.current) io.observe(ref.current);
    const vis = () => setTabVisible(document.visibilityState === "visible");
    let t: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      setScrolling((s) => (s ? s : true));
      clearTimeout(t);
      t = setTimeout(() => setScrolling(false), 180);
    };
    document.addEventListener("visibilitychange", vis);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      clearTimeout(t);
      document.removeEventListener("visibilitychange", vis);
      window.removeEventListener("scroll", onScroll);
    };
  }, [ref]);
  return inView && tabVisible && !scrolling;
}

export default function HeroScene({ onDegrade }: { onDegrade?: () => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const active = useActive(wrap);
  return (
    <div ref={wrap} className="h-full w-full">
      <Canvas frameloop={active ? "always" : "never"} dpr={[1, 1.5]} camera={{ position: [0, 0, 5.2], fov: 38 }} gl={{ antialias: true, powerPreference: "high-performance" }} aria-hidden>
        <ambientLight intensity={0.15} />
        <directionalLight position={[3, 4, 5]} intensity={1.2} color={colors.ink} />
        <pointLight position={[-4, -2, 2]} intensity={14} color={colors.lime} distance={9} />
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={3.2} position={[0, 4, -3]} scale={[10, 2, 1]} />
          <Lightformer form="rect" intensity={1.6} position={[-5, 0, 2]} scale={[2, 8, 1]} />
          <Lightformer form="rect" intensity={2.2} color={colors.lime} position={[5, -1, 1]} scale={[1.2, 6, 1]} />
        </Environment>
        <Monolith />
        {onDegrade && <Watchdog key={String(active)} onDegrade={onDegrade} />}
      </Canvas>
    </div>
  );
}
