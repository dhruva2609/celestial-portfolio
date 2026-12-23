import {
  ArrowLeft,
  Award,
  Code2,
  ExternalLink,
  FileText,
  Mail,
  MapPin,
  Printer,
} from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

export interface ExpressViewProps {
  onBack: () => void;
}

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.26 5.67.41.35.78 1.05.78 2.12 0 1.53-.01 2.77-.01 3.15 0 .31.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h3.96V21H3V9.75Zm6.75 0h3.8v1.54h.05c.53-.98 1.82-2.01 3.74-2.01 4 0 4.74 2.63 4.74 6.05V21h-3.96v-5.04c0-1.2-.02-2.75-1.68-2.75-1.68 0-1.94 1.31-1.94 2.66V21H9.75V9.75Z" />
    </svg>
  );
}

export default function ExpressView({ onBack }: ExpressViewProps) {
  return (
    <div className="fixed inset-0 z-30 overflow-y-auto bg-[#0D1122] pb-[env(safe-area-inset-bottom)] text-left text-[#F5EFE4] print:static print:overflow-visible print:bg-[#F5EFE4] print:text-[#151B2C]">
      <div className="sticky top-0 z-10 border-b border-[#2F364A] bg-[#141B2D]/90 pt-[env(safe-area-inset-top)] backdrop-blur-xl print:hidden">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5 sm:py-3.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-full border border-[#2F364A] bg-[#1E2538]/75 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-[#F5EFE4] transition-colors hover:border-[#E8CA8A]/45 hover:text-[#EBD29A] sm:px-3.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>3D Observatory</span>
          </button>

          <div className="flex items-center gap-2">
            <a
              href={PORTFOLIO.resume}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#2F364A] bg-[#1E2538]/75 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-[#F5EFE4] transition-colors hover:border-[#E8CA8A]/45 hover:text-[#EBD29A] sm:px-3.5"
            >
              <FileText className="h-3.5 w-3.5 text-[#EBD29A]" />
              <span>Résumé PDF</span>
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-full bg-[#EBD29A] px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-[#151B2C] transition-colors hover:bg-[#F3DEAF] sm:px-3.5"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print</span>
            </button>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-4xl space-y-10 px-4 py-8 sm:px-5 sm:py-9 print:space-y-6 print:px-0 print:py-2">
        <header className="flex flex-col gap-6 border-b border-[#2F364A] pb-8 sm:flex-row sm:items-center print:border-slate-300">
          <img
            src={PORTFOLIO.photo}
            alt={PORTFOLIO.name}
            className="h-24 w-24 rounded-2xl border border-[#E8CA8A]/35 object-cover object-top print:border-slate-400"
          />
          <div className="min-w-0 flex-1">
            <p className="font-mono-tech text-[10px] tracking-[0.18em] text-[#EBD29A] uppercase print:text-slate-600">
              Editorial Dossier
            </p>
            <h1 className="font-display mt-1 text-4xl leading-none text-[#F5EFE4] sm:text-5xl print:text-slate-900">
              {PORTFOLIO.name}
            </h1>
            <p className="mt-2 text-sm text-[#C4CAD8] print:text-slate-700">{PORTFOLIO.roleLine}</p>
            <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#8E96AA] print:text-slate-600">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#EBD29A] print:text-slate-600" />
                {PORTFOLIO.location}
              </span>
              <a
                href={`mailto:${PORTFOLIO.contact.email}`}
                className="inline-flex items-center gap-1 transition-colors hover:text-[#EBD29A]"
              >
                <Mail className="h-3.5 w-3.5 text-[#EBD29A] print:text-slate-600" />
                {PORTFOLIO.contact.email}
              </a>
              <a
                href={PORTFOLIO.contact.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[#EBD29A]"
              >
                <LinkedinIcon className="h-3.5 w-3.5 text-[#EBD29A] print:text-slate-600" />
                {PORTFOLIO.contact.linkedinLabel}
              </a>
              <a
                href={PORTFOLIO.contact.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[#EBD29A]"
              >
                <GithubIcon className="h-3.5 w-3.5 text-[#EBD29A] print:text-slate-600" />
                {PORTFOLIO.contact.githubLabel}
              </a>
              <a
                href={PORTFOLIO.contact.leetcode}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[#EBD29A]"
              >
                <Code2 className="h-3.5 w-3.5 text-[#EBD29A] print:text-slate-600" />
                {PORTFOLIO.contact.leetcodeLabel}
              </a>
            </div>
          </div>
        </header>

        <section className="grid grid-cols-2 gap-6 border-b border-[#2F364A] pb-8 sm:grid-cols-4 print:border-slate-300">
          {PORTFOLIO.metrics.map((m) => (
            <div key={m.label}>
              <p className="font-display text-3xl leading-none text-[#F5EFE4] print:text-slate-900">
                {m.value}
              </p>
              <p className="mt-1 text-[11px] text-[#8E96AA] print:text-slate-600">{m.label}</p>
            </div>
          ))}
        </section>

        <section className="space-y-2.5 border-b border-[#2F364A] pb-8 print:border-slate-300">
          <h2 className="font-mono-tech text-[10px] tracking-[0.18em] text-[#EBD29A] uppercase print:text-slate-900">
            01 // Profile
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-[#C4CAD8] print:text-slate-700">
            {PORTFOLIO.whoIAm}
          </p>
        </section>

        <section className="space-y-4 border-b border-[#2F364A] pb-8 print:border-slate-300">
          <h2 className="font-mono-tech text-[10px] tracking-[0.18em] text-[#EBD29A] uppercase print:text-slate-900">
            02 // Experience
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            {PORTFOLIO.experience.map((exp) => (
              <div
                key={`${exp.company}-${exp.role}`}
                className="rounded-xl border border-[#2F364A] bg-[#1E2538]/75 p-5 print:border-slate-300 print:bg-white"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-2xl leading-tight text-[#F5EFE4] print:text-slate-900">
                      {exp.company}
                    </h3>
                    <p className="text-xs text-[#EBD29A] print:text-slate-700">{exp.role}</p>
                  </div>
                  <span className="font-mono-tech shrink-0 text-[10px] text-[#8E96AA] print:text-slate-600">
                    {exp.duration}
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#C4CAD8] print:text-slate-700">
                  {exp.description}
                </p>
                <p className="font-mono-tech mt-3 text-[10.5px] text-[#8E96AA] print:text-slate-600">
                  {exp.stack.join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4 border-b border-[#2F364A] pb-8 print:border-slate-300">
          <h2 className="font-mono-tech text-[10px] tracking-[0.18em] text-[#EBD29A] uppercase print:text-slate-900">
            03 // Projects
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {PORTFOLIO.projects.map((proj) => (
              <div
                key={proj.name}
                className="rounded-xl border border-[#2F364A] bg-[#1E2538]/75 p-5 print:border-slate-300 print:bg-white"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-2xl leading-tight text-[#F5EFE4] print:text-slate-900">
                    {proj.name}
                  </h3>
                  {proj.link && (
                    <a
                      href={proj.link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 text-[11px] text-[#EBD29A] hover:underline print:text-slate-700"
                    >
                      <span>Open</span>
                      <ExternalLink className="h-3 w-3 print:hidden" />
                    </a>
                  )}
                </div>
                {proj.highlight && (
                  <p className="font-mono-tech mt-1 text-[10px] text-[#EBD29A]/90 print:text-slate-600">
                    {proj.highlight}
                  </p>
                )}
                <p className="mt-2 text-xs leading-relaxed text-[#C4CAD8] print:text-slate-700">
                  {proj.desc}
                </p>
                <p className="font-mono-tech mt-3 text-[10.5px] text-[#8E96AA] print:text-slate-600">
                  {proj.stack.join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-8 border-b border-[#2F364A] pb-8 md:grid-cols-2 print:border-slate-300">
          <div className="space-y-3">
            <h2 className="font-mono-tech text-[10px] tracking-[0.18em] text-[#EBD29A] uppercase print:text-slate-900">
              04 // Education
            </h2>
            <div className="divide-y divide-[#2F364A] print:divide-slate-300">
              {PORTFOLIO.education.map((edu) => (
                <div key={edu.degree} className="py-3 first:pt-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-[#F5EFE4] print:text-slate-900">
                      {edu.degree}
                    </p>
                    <span className="font-mono-tech shrink-0 text-[10.5px] text-[#EBD29A] print:text-slate-800">
                      {edu.score}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#C4CAD8] print:text-slate-700">
                    {edu.institution}
                  </p>
                  <p className="font-mono-tech mt-0.5 text-[10px] text-[#8E96AA] print:text-slate-500">
                    {edu.duration}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="font-mono-tech text-[10px] tracking-[0.18em] text-[#EBD29A] uppercase print:text-slate-900">
              05 // Leadership
            </h2>
            <div className="divide-y divide-[#2F364A] print:divide-slate-300">
              {PORTFOLIO.leadership.map((item) => (
                <div key={item.role} className="py-3 first:pt-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-[#F5EFE4] print:text-slate-900">
                      {item.role}
                    </p>
                    <span className="font-mono-tech shrink-0 text-[10px] text-[#8E96AA] print:text-slate-500">
                      {item.duration}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#EBD29A] print:text-slate-700">{item.org}</p>
                  <p className="mt-1 text-xs text-[#C4CAD8] print:text-slate-700">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-mono-tech text-[10px] tracking-[0.18em] text-[#EBD29A] uppercase print:text-slate-900">
            06 // Skills & Certifications
          </h2>
          <div className="space-y-3 text-xs leading-relaxed text-[#C4CAD8] print:text-slate-700">
            <p>
              <strong className="font-mono-tech mr-2 text-[10px] tracking-wider text-[#EBD29A] uppercase print:text-slate-900">
                Languages
              </strong>
              {PORTFOLIO.skills.languages.join(' · ')}
            </p>
            <p>
              <strong className="font-mono-tech mr-2 text-[10px] tracking-wider text-[#EBD29A] uppercase print:text-slate-900">
                Technologies
              </strong>
              {PORTFOLIO.skills.technologies.join(' · ')}
            </p>
            <p>
              <strong className="font-mono-tech mr-2 text-[10px] tracking-wider text-[#EBD29A] uppercase print:text-slate-900">
                Concepts
              </strong>
              {PORTFOLIO.skills.concepts.join(' · ')}
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {PORTFOLIO.certifications.map((cert) => (
                <span
                  key={cert}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#2F364A] bg-[#1E2538]/75 px-3 py-1 text-[11px] text-[#F5EFE4] print:border-slate-300 print:bg-white"
                >
                  <Award className="h-3 w-3 text-[#EBD29A] print:text-slate-700" />
                  {cert}
                </span>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
