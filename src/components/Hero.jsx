import { useRef } from "react";
import { View } from "@react-three/drei";
import { Globe } from "lucide-react";
import HeroScene from "../scene/HeroScene";
import Sparkle from "./Sparkle";
import { profile } from "../data/profile";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "../lib/motion";
import { store } from "../lib/store";

export default function Hero() {
  const root = useRef();

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => {
          store.hero = self.progress;
        },
      });
      if (store.reduced) return;

      const name = SplitText.create(".hero__name-line", { type: "chars", mask: "chars" });
      const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
      tl.from(".hero__hello", { yPercent: 70, opacity: 0, duration: 1.3 }, 0.45)
        .from(name.chars, { yPercent: 115, duration: 1.3, stagger: 0.035 }, 0.5)
        .from([".hero__role", ".hero__intro", ".hero__loc"], { y: 20, opacity: 0, duration: 1.1, stagger: 0.08 }, 0.95)
        .from(".hero__aside", { x: 20, opacity: 0, duration: 1.1 }, 1.0)
        .from(".hero__stat", { y: 24, opacity: 0, duration: 1.1, stagger: 0.1 }, 1.05);
      root.current.querySelectorAll("[data-count]").forEach((el) => {
        const counter = { value: 0 };
        tl.to(
          counter,
          {
            value: Number(el.dataset.count),
            duration: 1.8,
            ease: "power3.out",
            onUpdate: () => {
              el.textContent = Math.round(counter.value);
            },
          },
          1.1
        );
      });

      const play = () => tl.play();
      window.addEventListener("intro:start", play);
      return () => window.removeEventListener("intro:start", play);
    },
    { scope: root }
  );

  return (
    <section className="hero" id="top" ref={root}>
      <View className="hero__stage" aria-hidden="true">
        <HeroScene />
      </View>
      <div className="hero__inner container">
        <div className="hero__copy">
          <p className="hero__hello">Hello, I&apos;m</p>
          <h1 className="hero__name">
            <span className="hero__name-line">{profile.firstName}</span>
            <span className="hero__name-line">{profile.lastName}</span>
          </h1>
          <p className="hero__role">{profile.role}</p>
          <p className="hero__intro">{profile.intro}</p>
          <p className="hero__loc">
            <Globe size={16} aria-hidden="true" />
            Based in {profile.location}
          </p>
        </div>
        <div className="hero__side">
          <p className="hero__aside">
            <span className="hero__aside-icon">
              <Sparkle />
            </span>
            {profile.heroAside}
          </p>
          <ul className="hero__stats">
            {profile.stats.map((stat) => (
              <li className="hero__stat" key={stat.label}>
                <span className="hero__stat-value">
                  <span data-count={stat.value}>{store.reduced ? stat.value : 0}</span>
                  {stat.suffix}
                </span>
                <span className="hero__stat-label">{stat.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
