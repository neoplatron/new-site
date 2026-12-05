import { ExternalLink } from "lucide-react";
import { certificates } from "../constants/certificates";

const Certifications = () => (
  <section
    id="certifications"
    className="py-12 sm:py-16 lg:py-24 px-4 sm:px-6 lg:px-8 bg-bg-light dark:bg-d-bg-light"
  >
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-8 sm:mb-12">
        <div className="inline-flex items-center justify-center mb-3 sm:mb-4">
          <div className="h-px w-6 sm:w-8 bg-tertiary"></div>
          <span className="px-3 sm:px-4 text-xs sm:text-sm font-medium tracking-widest uppercase text-text-muted dark:text-d-text-muted">
            Trust &amp; Compliance
          </span>
          <div className="h-px w-6 sm:w-8 bg-tertiary"></div>
        </div>
        <h2 className="font-title text-3xl sm:text-4xl lg:text-5xl font-bold text-text dark:text-d-text">
          Our{" "}
          <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-secondary">
            Certifications
          </span>
        </h2>
        <p className="mt-4 text-sm sm:text-base text-text-para dark:text-d-text-para max-w-2xl mx-auto">
          Click any certificate to view the original document.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {certificates.map((c) => (
          <a
            key={c.id}
            href={c.file}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col rounded-2xl overflow-hidden bg-bg dark:bg-d-bg border border-border dark:border-d-border hover:border-primary/50 hover:shadow-lg transition-all"
          >
            {/* Certificate preview (first page of the PDF) */}
            <div className="relative h-72 sm:h-80 bg-white overflow-hidden border-b border-border dark:border-d-border">
              <iframe
                src={`${c.file}#toolbar=0&navpanes=0&scrollbar=0&view=Fit`}
                title={`${c.title} certificate preview`}
                loading="lazy"
                tabIndex={-1}
                className="absolute inset-0 w-full h-full pointer-events-none"
              />
            </div>
            <div className="p-4 sm:p-5">
              <h3 className="font-title text-lg font-bold text-text dark:text-d-text">
                {c.title}
              </h3>
              <p className="text-sm text-text-para dark:text-d-text-para">{c.desc}</p>
              <p className="text-xs text-text-muted dark:text-d-text-muted mt-1">
                Issued by {c.issuer}
              </p>
              <span className="inline-flex items-center gap-1 mt-3 text-sm font-semibold text-primary dark:text-d-primary">
                View certificate
                <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </div>
          </a>
        ))}
      </div>
    </div>
  </section>
);

export default Certifications;
