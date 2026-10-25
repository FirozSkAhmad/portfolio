import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import { store } from "./store";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
// Everything (Lenis, tweens, the 3D canvas) runs on this one ticker, so keep
// it from skipping time and don't recalculate triggers when a phone's address
// bar slides in and out.
gsap.ticker.lagSmoothing(0);
ScrollTrigger.config({ ignoreMobileResize: true });

let lenis = null;

export function useSmoothScroll() {
  useEffect(() => {
    if (store.reduced) return;
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 0.9 });
    if (import.meta.env.DEV) window.__lenis = lenis; // lets dev tooling jump between sections
    lenis.stop(); // the preloader starts it
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick, false, true); // first in the frame, before tweens and the canvas
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenis = null;
    };
  }, []);
}

export function startScroll() {
  lenis?.start();
}

export function scrollToTarget(selector) {
  const el = typeof selector === "string" ? document.querySelector(selector) : selector;
  if (!el && selector !== "#top") return;
  if (lenis) lenis.scrollTo(selector === "#top" ? 0 : el, { duration: 1.4 });
  else (el ?? document.body).scrollIntoView({ behavior: store.reduced ? "auto" : "smooth" });
}

// Turns same-page anchor clicks into smooth scrolls.
export function onAnchorClick(event) {
  const href = event.currentTarget.getAttribute("href");
  if (!href?.startsWith("#")) return;
  event.preventDefault();
  scrollToTarget(href);
}

export function usePointer() {
  useEffect(() => {
    const onMove = (e) => {
      store.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      store.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
}

// Masked line-by-line reveal for every [data-reveal] heading inside scope.
export function useRevealHeadings(scope) {
  useGSAP(
    () => {
      if (store.reduced) return;
      const targets = scope.current.querySelectorAll("[data-reveal]");
      targets.forEach((el) => {
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              duration: 1.1,
              ease: "expo.out",
              stagger: 0.08,
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            }),
        });
      });
    },
    { scope }
  );
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
