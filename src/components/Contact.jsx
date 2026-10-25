import { Suspense, useRef } from "react";
import { Preload } from "@react-three/drei";
import Scene3D from "../scene/Scene3D";
import { ArrowRight, Mail, Phone } from "lucide-react";
import Sparkle from "./Sparkle";
import LaptopScene from "../scene/LaptopScene";
import { profile } from "../data/profile";
import { ScrollTrigger, useGSAP, useRevealHeadings } from "../lib/motion";
import { store } from "../lib/store";

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05a3.74 3.74 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

export default function Contact() {
  const root = useRef();
  useRevealHeadings(root);

  useGSAP(
    () => {
      if (store.reduced) return;
      ScrollTrigger.create({
        trigger: root.current,
        start: "top 80%",
        end: "top 25%",
        scrub: true,
        onUpdate: (self) => {
          store.laptop = self.progress;
        },
      });
    },
    { scope: root }
  );

  const { email, phone, github, linkedin } = profile.contact;
  const rows = [
    { label: "Email", icon: <Mail />, value: email, href: `mailto:${email}` },
    { label: "Phone", icon: <Phone />, value: phone, href: `tel:${phone.replace(/\s/g, "")}` },
    { label: "LinkedIn", icon: <LinkedInIcon />, value: linkedin, href: `https://${linkedin}`, external: true },
    { label: "GitHub", icon: <GitHubIcon />, value: github, href: `https://${github}`, external: true },
  ].filter((r) => r.value);

  return (
    <section className="contact" id="contact" ref={root} aria-labelledby="contact-title">
      <div className="container contact__grid">
        <div className="contact__intro">
          <h2 className="contact__title" id="contact-title" data-reveal>
            Let&apos;s connect
          </h2>
          <p className="contact__text">
            Curious how something here was built, or want to talk APIs, payments or production systems? I&apos;m always
            happy to hear from people who build things.
          </p>
          <div className="contact__actions">
            <a className="contact__cta" href={`mailto:${email}`}>
              <span>
                <ArrowRight size={18} aria-hidden="true" />
              </span>
              Say hello
              <Sparkle size={12} />
            </a>
          </div>
        </div>
        <ul className="contact__list">
          {rows.map((r) => (
            <li className="contact__row" key={r.label}>
              <span className="contact__icon" aria-hidden="true">
                {r.icon}
              </span>
              <div>
                <span className="contact__label">{r.label}</span>
                <a
                  className="contact__value"
                  href={r.href}
                  target={r.external ? "_blank" : undefined}
                  rel={r.external ? "noreferrer" : undefined}
                >
                  {r.value}
                </a>
              </div>
            </li>
          ))}
        </ul>
        <Scene3D className="contact__view">
          <Suspense fallback={null}>
            <LaptopScene />
            <Preload all />
          </Suspense>
        </Scene3D>
      </div>
    </section>
  );
}
