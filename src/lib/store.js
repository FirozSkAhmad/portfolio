// Plain mutable state shared between the DOM (GSAP, scroll, pointer) and the
// 3D scenes. Scenes read it inside useFrame, so writing to it never re-renders React.
const reduced =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const store = {
  reduced,
  pointer: { x: 0, y: 0 }, // -1..1, y up
  intro: reduced ? 1 : 0, // hero entrance, 0..1
  hero: 0, // hero scroll-out progress, 0..1
  activeCase: 0, // index into caseStudies
  laptop: reduced ? 1 : 0, // contact section lid progress, 0..1
  hoverProject: -1,
};

export const damp = (current, target, lambda, delta) =>
  current + (target - current) * (1 - Math.exp(-lambda * delta));

export const clamp01 = (v) => Math.min(1, Math.max(0, v));

// Maps v from [a, b] to [0, 1], clamped.
export const range = (v, a, b) => clamp01((v - a) / (b - a));
