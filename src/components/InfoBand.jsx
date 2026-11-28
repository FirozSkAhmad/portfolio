import { useRef } from "react";
import { CodeXml, Database, Search, Send, ShieldCheck } from "lucide-react";
import Sparkle from "./Sparkle";
import { duration, education, process, quote, skills } from "../data/profile";
import { gsap, onAnchorClick, useGSAP } from "../lib/motion";
import { store } from "../lib/store";

const icons = { search: Search, database: Database, code: CodeXml, shield: ShieldCheck, send: Send };

export default function InfoBand() {
  const root = useRef();

  useGSAP(
    () => {
      if (store.reduced) return;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top 78%", once: true },
        defaults: { ease: "expo.out", duration: 1.1 },
      });
      tl.from(".chip", { y: 14, opacity: 0, stagger: 0.025 }, 0)
        .from(".process__step", { x: -18, opacity: 0, stagger: 0.09 }, 0.1)
        .from(".info__quote", { y: 60, opacity: 0, duration: 1.4 }, 0);
    },
    { scope: root }
  );

  return (
    <section data-analytics-section="info" className="section info" ref={root} aria-label="Education, skills and process">
      <div className="container">
      <div className="info__grid">
        <div className="info__col">
          <h2 className="info__title">Education & skills</h2>
          <h3 className="info__label">Education</h3>
          <ul className="edu">
            {education.map((e) => (
              <li className="edu__item" key={e.title}>
                <span className="edu__title">
                  {e.title}
                  {e.place && <span className="edu__place">{e.place}</span>}
                </span>
                <span className="edu__year">{duration(e.from, e.to)}</span>
              </li>
            ))}
          </ul>
          <h3 className="info__label">Skills</h3>
          <ul className="chips">
            {skills.map((s) => (
              <li className="chip" key={s}>
                {s}
              </li>
            ))}
          </ul>
        </div>

        <div className="info__col">
          <h2 className="info__title">Work process</h2>
          <ol className="process">
            {process.map((step, i) => {
              const Icon = icons[step.icon];
              return (
                <li className="process__step" key={step.title}>
                  <span className="process__num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="process__icon" aria-hidden="true">
                    <Icon size={19} strokeWidth={1.6} />
                  </span>
                  <div>
                    <h3 className="process__title">{step.title}</h3>
                    <p className="process__body">{step.body}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <aside className="info__quote">
          <span className="quote__mark" aria-hidden="true">
            &ldquo;
          </span>
          <blockquote>
            <p>{quote.text}</p>
            <span className="quote__sig">{quote.signature}</span>
          </blockquote>
          <a className="quote__cta" href="#contact" onClick={onAnchorClick}>
            {quote.cta}
            <Sparkle />
          </a>
        </aside>
      </div>
      </div>
    </section>
  );
}
