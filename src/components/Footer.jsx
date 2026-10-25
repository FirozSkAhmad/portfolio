import { ArrowUp } from "lucide-react";
import { profile } from "../data/profile";
import { onAnchorClick } from "../lib/motion";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p>
          © {profile.fullName}. Built with React Three Fiber and GSAP.
        </p>
        <a className="footer__top" href="#top" onClick={onAnchorClick}>
          Back to top <ArrowUp size={16} aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
