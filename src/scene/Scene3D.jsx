import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { View } from "@react-three/drei";

// Touch devices scroll on the compositor thread, so a single fixed canvas
// behind the page (redrawn on the main thread) always trails the content and
// resizes whenever the address bar slides. There, each 3D block gets its own
// canvas inside its section instead: it scrolls natively with the page, keeps
// a fixed size and resolution, and stops rendering while off-screen.
export const SPLIT_CANVASES =
  typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

export default function Scene3D({ className, maxDpr = 2, children }) {
  if (!SPLIT_CANVASES) {
    return (
      <View className={className} aria-hidden="true">
        {children}
      </View>
    );
  }
  return (
    <SectionCanvas className={className} maxDpr={maxDpr}>
      {children}
    </SectionCanvas>
  );
}

function SectionCanvas({ className, maxDpr, children }) {
  const ref = useRef();
  const [active, setActive] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), {
      rootMargin: "200px 0px",
    });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <div className={className} ref={ref} aria-hidden="true">
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={Math.min(window.devicePixelRatio, maxDpr)}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ pointerEvents: "none" }}
      >
        {children}
      </Canvas>
    </div>
  );
}
