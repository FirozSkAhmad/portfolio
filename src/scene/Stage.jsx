import { useEffect, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor, View } from "@react-three/drei";
import { gsap } from "../lib/motion";

// drei Views render with autoClear off, so wipe the whole canvas once per
// frame before they draw (priority 0 runs ahead of the views' priority 1).
function ClearPass() {
  useFrame(({ gl }) => {
    gl.setScissorTest(false);
    gl.clear(true, true);
  }, 0);
  return null;
}

// Renders on GSAP's ticker instead of a separate requestAnimationFrame loop.
// Lenis scrolls first (it is registered with priority), then GSAP updates its
// tweens, then the scene draws, so every View sits exactly on its DOM element
// in the same frame instead of trailing the scroll by one.
function TickerDriver() {
  const advance = useThree((state) => state.advance);
  useEffect(() => {
    const tick = (time) => advance(time);
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [advance]);
  return null;
}

// One fixed, transparent WebGL canvas behind the page (desktop only; see
// Scene3D). Each section drops a <View> where it wants 3D, and the scene is
// drawn into that element's rect.
export default function Stage() {
  // Sharp by default. On a machine that can't keep up, resolution drops once
  // and stays there: switching back and forth would resize the canvas each
  // time, which costs a frame and flickers.
  const [dpr, setDpr] = useState(Math.min(window.devicePixelRatio, 2));

  return (
    <Canvas
      className="stage"
      frameloop="never"
      eventSource={document.getElementById("root")}
      eventPrefix="client"
      dpr={dpr}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ position: "fixed", inset: 0, pointerEvents: "none" }}
    >
      <TickerDriver />
      <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(1, d * 0.75))} />
      <ClearPass />
      <View.Port />
    </Canvas>
  );
}
