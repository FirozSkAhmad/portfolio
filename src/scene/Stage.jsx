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

// One fixed, transparent WebGL canvas behind the page. Each section drops a
// <View> where it wants 3D, and the scene is drawn into that element's rect.
export default function Stage() {
  // Resolution adapts to the device: it drops when frames come in slow and
  // climbs back when there is headroom.
  const [dpr, setDpr] = useState(Math.min(window.devicePixelRatio, 1.5));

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
      <PerformanceMonitor
        onDecline={() => setDpr(1)}
        onIncline={() => setDpr(Math.min(window.devicePixelRatio, 1.5))}
        flipflops={3}
        onFallback={() => setDpr(1)}
      />
      <ClearPass />
      <View.Port />
    </Canvas>
  );
}
