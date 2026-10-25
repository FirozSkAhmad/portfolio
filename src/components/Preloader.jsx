import { useEffect, useRef, useState } from "react";
import { useProgress } from "@react-three/drei";
import { gsap, startScroll } from "../lib/motion";
import { store } from "../lib/store";
import { profile } from "../data/profile";

const MIN_TIME = 1.3; // seconds the loader stays up, so the intro doesn't flash
const FALLBACK = 7; // seconds before we give up waiting on assets

function beginIntro() {
  startScroll();
  window.dispatchEvent(new Event("intro:start"));
  gsap.to(store, { intro: 1, duration: 2.8, ease: "power2.out" });
}

export default function Preloader() {
  const { progress } = useProgress();
  const [gone, setGone] = useState(store.reduced);
  const root = useRef();
  const count = useRef();
  const bar = useRef();
  const shown = useRef({ value: 0 });
  const startedAt = useRef(performance.now());
  const finished = useRef(false);

  const render = () => {
    if (count.current) count.current.textContent = Math.round(shown.current.value);
    if (bar.current) bar.current.style.transform = `scaleX(${shown.current.value / 100})`;
  };

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    const elapsed = (performance.now() - startedAt.current) / 1000;
    document.fonts.ready.then(() => {
      gsap
        .timeline({ delay: Math.max(0, MIN_TIME - elapsed), onComplete: () => setGone(true) })
        .to(shown.current, { value: 100, duration: 0.5, ease: "power2.out", onUpdate: render })
        .to(".preloader__inner", { yPercent: -40, opacity: 0, duration: 0.55, ease: "power2.in" })
        .to(root.current, { yPercent: -100, duration: 1.1, ease: "expo.inOut" }, "-=0.15")
        .add(beginIntro, "-=0.6");
    });
  };

  useEffect(() => {
    if (store.reduced) {
      startScroll();
      return;
    }
    const id = setTimeout(finish, FALLBACK * 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (store.reduced || finished.current) return;
    gsap.to(shown.current, { value: progress * 0.9, duration: 0.6, ease: "power2.out", onUpdate: render });
    if (progress >= 100) finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress]);

  if (gone) return null;

  return (
    <div className="preloader" ref={root} aria-hidden="true">
      <div className="preloader__inner">
        <div className="preloader__row">
          <span className="preloader__name">
            {profile.firstName} {profile.lastName}
          </span>
          <span className="preloader__count">
            <span ref={count}>0</span>%
          </span>
        </div>
        <div className="preloader__bar">
          <span ref={bar} />
        </div>
      </div>
    </div>
  );
}
