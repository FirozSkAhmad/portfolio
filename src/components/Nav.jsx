import { useEffect, useRef, useState } from "react";
import Sparkle from "./Sparkle";
import { profile } from "../data/profile";
import { gsap, onAnchorClick, scrollToTarget, startScroll, stopScroll, useGSAP } from "../lib/motion";
import { store } from "../lib/store";

const links = [
  { href: "#work", label: "Work" },
  { href: "#systems", label: "Systems" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

export default function Nav() {
  const root = useRef();
  const menuButton = useRef();
  const timeline = useRef();
  const wasOpen = useRef(false);
  const pendingTarget = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Mobile menu: a red curtain, then the dark panel, drop from the top, and the
  // links rise out of masks one after another. Closing plays it backwards.
  useGSAP(
    () => {
      const overlay = root.current.querySelector(".nav__overlay");
      timeline.current = gsap
        .timeline({
          paused: true,
          onReverseComplete: () => {
            gsap.set(overlay, { visibility: "hidden" });
            if (pendingTarget.current) {
              scrollToTarget(pendingTarget.current);
              pendingTarget.current = null;
            }
          },
        })
        .set(overlay, { visibility: "visible" })
        .fromTo(".nav__curtain--red", { yPercent: -100 }, { yPercent: 0, duration: 0.7, ease: "expo.inOut" }, 0)
        .fromTo(".nav__curtain--dark", { yPercent: -100 }, { yPercent: 0, duration: 0.7, ease: "expo.inOut" }, 0.08)
        .fromTo(
          ".nav__sheet-link span",
          { yPercent: 115 },
          { yPercent: 0, duration: 0.8, ease: "expo.out", stagger: 0.06 },
          0.42
        )
        .fromTo(".nav__sheet-foot", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, 0.62);
    },
    { scope: root }
  );

  useEffect(() => {
    const tl = timeline.current;
    const speed = store.reduced ? 20 : 1;
    if (open) {
      wasOpen.current = true;
      stopScroll();
      tl.timeScale(speed).play();
    } else if (wasOpen.current) {
      wasOpen.current = false;
      startScroll();
      tl.timeScale(speed * 1.5).reverse();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // From inside the menu: close it first, then scroll once it has gone.
  const goFromMenu = (e) => {
    e.preventDefault();
    pendingTarget.current = e.currentTarget.getAttribute("href");
    setOpen(false);
  };

  return (
    <header className={`nav${scrolled ? " is-scrolled" : ""}`} ref={root}>
      <div className="nav__inner container">
        <a
          href="#top"
          className="nav__brand"
          onClick={open ? goFromMenu : onAnchorClick}
          aria-label={`${profile.firstName} ${profile.lastName}, back to top`}
        >
          <span>{profile.tagline}</span>
        </a>
        <nav className="nav__links" aria-label="Primary">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={onAnchorClick}>
              {l.label}
            </a>
          ))}
        </nav>
        <a className="nav__status" href={`mailto:${profile.contact.email}`}>
          Say hello
          <Sparkle />
        </a>
        <button
          ref={menuButton}
          className={`nav__menu${open ? " is-open" : ""}`}
          aria-expanded={open}
          aria-controls="nav-sheet"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="nav__menu-label" aria-hidden="true">
            <span>Menu</span>
            <span>Close</span>
          </span>
          <span className="nav__menu-icon" aria-hidden="true">
            <i />
            <i />
          </span>
        </button>
      </div>
      <div className="nav__overlay" id="nav-sheet" aria-hidden={!open} inert={!open}>
        <span className="nav__curtain nav__curtain--red" />
        <span className="nav__curtain nav__curtain--dark" />
        <nav className="nav__sheet" aria-label="Mobile">
          {links.map((l) => (
            <a key={l.href} className="nav__sheet-link" href={l.href} onClick={goFromMenu}>
              <span>{l.label}</span>
            </a>
          ))}
          <a className="nav__sheet-mail nav__sheet-foot" href={`mailto:${profile.contact.email}`}>
            Say hello <Sparkle />
          </a>
        </nav>
      </div>
    </header>
  );
}
