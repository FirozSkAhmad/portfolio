import { useEffect, useRef } from "react";
import { gsap } from "../lib/motion";

// Ring that trails the native cursor and grows over links and buttons.
export default function Cursor() {
  const ring = useRef();

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const el = ring.current;
    const x = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });
    gsap.set(el, { opacity: 0 });
    const onMove = (e) => {
      gsap.to(el, { opacity: 1, duration: 0.3, overwrite: "auto" });
      x(e.clientX);
      y(e.clientY);
      el.classList.toggle("is-hover", !!e.target.closest?.("a, button, [data-cursor]"));
    };
    const onLeave = () => gsap.to(el, { opacity: 0, duration: 0.3 });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className="cursor" ref={ring} aria-hidden="true">
      <span className="cursor__ring" />
    </div>
  );
}
