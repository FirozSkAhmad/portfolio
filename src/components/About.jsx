import { useRef } from "react";
import SectionHead from "./SectionHead";
import { about, duration, experience } from "../data/profile";
import { useRevealHeadings } from "../lib/motion";

export default function About() {
  const root = useRef();
  useRevealHeadings(root);

  return (
    <section className="section about" id="about" ref={root} aria-labelledby="about-title">
      <div className="container">
        <SectionHead id="about-title" title="About & experience" />
        <div className="about__grid">
          <div className="about__story">
            <p className="about__lead" data-reveal>
              {about.heading}
            </p>
            {about.paragraphs.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
          <div className="about__exp">
            {experience.map((job) => (
              <article className="job" key={job.company}>
                <header className="job__head">
                  <div>
                    <h3 className="job__company">{job.company}</h3>
                    {job.roles.map((r) => (
                      <p className="job__title" key={r.title}>
                        {r.title}
                        {r.from && <span className="job__role-period">{duration(r.from, r.to)}</span>}
                      </p>
                    ))}
                  </div>
                  <p className="job__period">{duration(job.from, job.to)}</p>
                </header>
                <ul className="job__points">
                  {job.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
