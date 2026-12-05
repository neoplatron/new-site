import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { certificates } from "../constants/certificates";

// Understated text-only row, meant to sit inside an existing section
const CertificationStrip = () => (
  <div className="mt-10 sm:mt-14 lg:mt-16 text-center">
    <div className="flex items-center justify-center gap-3 mb-4">
      <div className="h-px w-8 sm:w-12 bg-border dark:bg-d-border"></div>
      <span className="text-[11px] sm:text-xs font-medium tracking-[0.25em] uppercase text-text-muted dark:text-d-text-muted">
        Certified &amp; Compliant
      </span>
      <div className="h-px w-8 sm:w-12 bg-border dark:bg-d-border"></div>
    </div>

    <ul className="flex flex-wrap items-center justify-center gap-x-5 sm:gap-x-8 gap-y-2 max-w-3xl mx-auto">
      {certificates.map((c) => (
        <li key={c.id}>
          <a
            href={c.file}
            target="_blank"
            rel="noopener noreferrer"
            className="font-title text-sm sm:text-base font-semibold text-text-para dark:text-d-text-para hover:text-primary dark:hover:text-d-primary transition-colors"
          >
            {c.short}
          </a>
        </li>
      ))}
    </ul>

    <Link
      to="/about#certifications"
      className="group inline-flex items-center gap-1.5 mt-4 text-xs sm:text-sm font-semibold text-primary dark:text-d-primary"
    >
      View certificates
      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
    </Link>
  </div>
);

export default CertificationStrip;
