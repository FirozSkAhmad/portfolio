import { ArrowRight } from "lucide-react";
import { onAnchorClick } from "../lib/motion";

export default function SectionHead({ title, link, id }) {
  return (
    <div className="section-head">
      <h2 className="section-head__title" id={id} data-reveal>
        {title}
      </h2>
      <span className="section-head__rule" aria-hidden="true" />
      {link && (
        <a className="section-head__link" href={link.href} onClick={onAnchorClick}>
          {link.label}
          <ArrowRight size={18} aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
