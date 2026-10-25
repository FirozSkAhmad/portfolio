import { Suspense, useRef, useState } from "react";
import { Preload } from "@react-three/drei";
import Scene3D from "../scene/Scene3D";
import SectionHead from "./SectionHead";
import SystemScene from "../scene/SystemScene";
import { caseStudies } from "../data/profile";
import { gsap, useGSAP, useRevealHeadings } from "../lib/motion";
import { store } from "../lib/store";

export default function Systems() {
  const root = useRef();
  const grid = useRef();
  const list = useRef();
  const [active, setActive] = useState(0);
  useRevealHeadings(root);

  useGSAP(
    () => {
      const select = (i) => {
        if (i === store.activeCase) return;
        store.activeCase = i;
        setActive(i);
      };
      const cards = gsap.utils.toArray(".case", list.current);
      const last = cards.length - 1;

      // Light up whichever card an IntersectionObserver reports as in view.
      const observe = (options) => {
        const io = new IntersectionObserver((entries) => {
          entries.forEach((e) => e.isIntersecting && select(cards.indexOf(e.target)));
        }, options);
        cards.forEach((c) => io.observe(c));
        return () => io.disconnect();
      };

      const mm = gsap.matchMedia();

      // Desktop: the graph is sticky and the cards scroll past it vertically;
      // the one crossing the middle of the screen is active.
      mm.add("(min-width: 961px)", () => observe({ rootMargin: "-45% 0px -45% 0px" }));

      // Phones and tablets: pin the section and turn vertical scrolling into a
      // horizontal slide through the cards, snapping to each one in turn.
      mm.add("(max-width: 960px) and (prefers-reduced-motion: no-preference)", () => {
        root.current.classList.add("systems--pinned");
        const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
        gsap.to(list.current, {
          x: () => -step() * last,
          ease: "none",
          scrollTrigger: {
            trigger: grid.current,
            start: "top top",
            end: () => `+=${step() * last * 1.15}`,
            pin: true,
            anticipatePin: 1,
            scrub: 0.6,
            // inertia off: settle on the nearest card instead of flinging past several
            snap: { snapTo: 1 / last, inertia: false, duration: { min: 0.25, max: 0.6 }, delay: 0.05, ease: "power2.inOut" },
            invalidateOnRefresh: true,
            onUpdate: (self) => select(Math.round(self.progress * last)),
          },
        });
        return () => root.current?.classList.remove("systems--pinned");
      });

      // Reduced motion on small screens: no pinning, just a swipeable row.
      mm.add("(max-width: 960px) and (prefers-reduced-motion: reduce)", () =>
        observe({ root: list.current, threshold: 0.6 })
      );
    },
    { scope: root }
  );

  return (
    <section className="section systems" id="systems" ref={root} aria-labelledby="systems-title">
      <div className="container">
        <SectionHead id="systems-title" title="Inside FuelGenie" />
        <p className="section-lede">
          What I built for FuelGenie, mapped onto the system it runs in. Scroll through and the parts
          of the platform each piece touches light up.
        </p>
        <div className="systems__grid" ref={grid}>
          <div className="systems__sticky">
            <Scene3D className="systems__view">
              <Suspense fallback={null}>
                <SystemScene />
                <Preload all />
              </Suspense>
            </Scene3D>
            <p className="systems__legend" aria-hidden="true">
              <span>
                <i /> Involved in this case
              </span>
              <span>
                <i /> Rest of the platform
              </span>
            </p>
          </div>
          <ol className="systems__cases" ref={list}>
            {caseStudies.map((c, i) => (
              <li className={`case${i === active ? " is-active" : ""}`} key={c.title}>
                <div className="case__top">
                  <span className="case__num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="case__area">{c.area}</span>
                </div>
                <h3 className="case__title">{c.title}</h3>
                <p className="case__body">{c.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
