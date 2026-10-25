import { useEffect, useState } from "react";
import Sparkle from "./Sparkle";
import { profile } from "../data/profile";
import { onAnchorClick } from "../lib/motion";

const links = [
  { href: "#work", label: "Work" },
  { href: "#systems", label: "Systems" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (e) => {
    setOpen(false);
    onAnchorClick(e);
  };

  return (
    <header className={`nav${scrolled ? " is-scrolled" : ""}`}>
      <div className="nav__inner container">
        <a href="#top" className="nav__brand" onClick={go} aria-label={`${profile.firstName} ${profile.lastName}, back to top`}>
          <span>{profile.tagline}</span>
        </a>
        <nav className="nav__links" aria-label="Primary">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={go}>
              {l.label}
            </a>
          ))}
        </nav>
        <a className="nav__status" href={`mailto:${profile.contact.email}`}>
          Say hello
          <Sparkle />
        </a>
        <button
          className="nav__menu"
          aria-expanded={open}
          aria-controls="nav-sheet"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open && (
        <nav className="nav__sheet" id="nav-sheet" aria-label="Mobile">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={go}>
              {l.label}
            </a>
          ))}
          <a className="nav__sheet-mail" href={`mailto:${profile.contact.email}`}>
            Say hello <Sparkle />
          </a>
        </nav>
      )}
    </header>
  );
}
