import { Suspense, useRef } from "react";
import { Preload } from "@react-three/drei";
import Scene3D from "../scene/Scene3D";
import { ArrowRight } from "lucide-react";
import SectionHead from "./SectionHead";
import { ClinicScene, ParcelScene, RouteScene } from "../scene/ProjectScenes";
import { moreWork, projects } from "../data/profile";
import { gsap, onAnchorClick, useGSAP, useRevealHeadings } from "../lib/motion";
import { store } from "../lib/store";

const scenes = { route: RouteScene, parcel: ParcelScene, clinic: ClinicScene };

export default function Projects() {
  const root = useRef();
  useRevealHeadings(root);

  useGSAP(
    () => {
      if (store.reduced) return;
      gsap.from(".project-card", {
        y: 60,
        opacity: 0,
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.12,
        scrollTrigger: { trigger: ".projects__grid", start: "top 85%", once: true },
      });
    },
    { scope: root }
  );

  return (
    <section className="section projects" id="work" ref={root} aria-labelledby="work-title">
      <div className="container">
        <SectionHead id="work-title" title="Selected projects" link={{ href: "#more-work", label: "View all projects" }} />
        <div className="projects__grid">
          {projects.map((p, i) => {
            const Scene = scenes[p.scene];
            return (
              <article
                className="project-card"
                data-analytics-section={p.id}
                key={p.id}
                onPointerEnter={() => (store.hoverProject = i)}
                onPointerLeave={() => (store.hoverProject = -1)}
              >
                <a className="project-card__link" href={p.href} onClick={onAnchorClick}>
                  <div className="project-card__frame">
                    <Scene3D className="project-card__view">
                      <Suspense fallback={null}>
                        <Scene index={i} />
                        <Preload all />
                      </Suspense>
                    </Scene3D>
                    <span className="project-card__status">{p.status}</span>
                  </div>
                  <div className="project-card__meta">
                    <span className="project-card__num">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h3 className="project-card__title">{p.title}</h3>
                      <p className="project-card__kind">{p.kind}</p>
                    </div>
                    <ArrowRight className="project-card__arrow" size={22} aria-hidden="true" />
                  </div>
                </a>
                <p className="project-card__summary">{p.summary}</p>
              </article>
            );
          })}
        </div>

        <div className="more-work" id="more-work">
          <h3 className="more-work__title">More work</h3>
          <ul>
            {moreWork.map((w) => (
              <li className="more-work__item" key={w.title}>
                <span className="more-work__name">{w.title}</span>
                <span className="more-work__note">{w.note}</span>
                <span className="more-work__tag">{w.tag}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

