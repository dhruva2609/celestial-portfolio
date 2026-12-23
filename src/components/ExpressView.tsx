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
    <div className="fixed inset-0 z-30 overflow-y-auto bg-[#0B1224] text-left text-[#F2F4F8] print:static print:overflow-visible print:bg-white print:text-slate-900">
      <div className="sticky top-0 z-10 border-b border-[#5A6E94]/25 bg-[#0B1224]/92 backdrop-blur-md print:hidden">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-5 py-3.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#566B91]/35 bg-[#202D48]/80 px-3.5 py-1.5 text-xs font-medium text-[#DCE3F0] transition hover:border-[#C8AA72]/55 hover:text-[#F0D59B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Observatory</span>
          </button>

          <div className="flex items-center gap-2">
            <a
              href={PORTFOLIO.resume}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#566B91]/35 bg-[#202D48]/80 px-3.5 py-1.5 text-xs font-medium text-[#DCE3F0] transition hover:border-[#C8AA72]/55 hover:text-[#F0D59B]"
            >
              <FileText className="h-3.5 w-3.5 text-[#E9C98E]" />
              <span>PDF</span>
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#E9C98E] to-[#D9B26F] px-3.5 py-1.5 text-xs font-semibold text-[#1B1F2E] transition hover:brightness-105"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print</span>
            </button>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-4xl space-y-8 px-5 py-8 print:space-y-5 print:px-0 print:py-2">
        <header className="flex flex-col gap-5 rounded-2xl border border-[#6E85B2]/25 bg-[#18233A]/88 p-6 backdrop-blur-md sm:flex-row sm:items-center print:rounded-none print:border-0 print:border-b print:border-slate-300 print:bg-white print:px-0 print:pt-0 print:pb-4">
          <img
            src={PORTFOLIO.photo}
            alt={PORTFOLIO.name}
            className="h-20 w-20 rounded-full border-2 border-[#C8AA72]/70 object-cover object-top print:border-slate-400"
          />
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-semibold tracking-tight text-[#F2F4F8] print:text-slate-900">
              {PORTFOLIO.name}
            </h1>
            <p className="mt-1 text-sm text-[#E9C98E] print:text-slate-700">{PORTFOLIO.roleLine}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#C6CEE0] print:text-slate-600">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#E9C98E] print:text-slate-600" />
                {PORTFOLIO.location}
              </span>
              <a
                href={`mailto:${PORTFOLIO.contact.email}`}
                className="inline-flex items-center gap-1 hover:text-[#E9C98E]"
              >
                <Mail className="h-3.5 w-3.5 text-[#E9C98E] print:text-slate-600" />
                {PORTFOLIO.contact.email}
              </a>
              <a
                href={PORTFOLIO.contact.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#E9C98E]"
              >
                <LinkedinIcon className="h-3.5 w-3.5 text-[#E9C98E] print:text-slate-600" />
                {PORTFOLIO.contact.linkedinLabel}
              </a>
              <a
                href={PORTFOLIO.contact.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#E9C98E]"
              >
                <GithubIcon className="h-3.5 w-3.5 text-[#E9C98E] print:text-slate-600" />
                {PORTFOLIO.contact.githubLabel}
              </a>
              <a
                href={PORTFOLIO.contact.leetcode}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#E9C98E]"
              >
                <Code2 className="h-3.5 w-3.5 text-[#E9C98E] print:text-slate-600" />
                {PORTFOLIO.contact.leetcodeLabel}
              </a>
            </div>
          </div>
        </header>

        <section className="space-y-2">
          <h2 className="font-mono text-xs tracking-[0.2em] text-[#E9C98E] uppercase print:text-slate-900">
            Summary
          </h2>
          <p className="text-sm leading-relaxed text-[#C6CEE0] print:text-slate-700">
            {PORTFOLIO.whoIAm}
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-mono text-xs tracking-[0.2em] text-[#E9C98E] uppercase print:text-slate-900">
            Experience
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {PORTFOLIO.experience.map((exp) => (
              <div
                key={`${exp.company}-${exp.role}`}
                className="rounded-xl border border-[#5A6E94]/25 bg-[#18233A]/88 p-4 print:border-slate-300 print:bg-white"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-[#F2F4F8] print:text-slate-900">
                      {exp.company}
                    </h3>
                    <p className="text-xs text-[#E9C98E] print:text-slate-700">{exp.role}</p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-[#8E9BB5] print:text-slate-600">
                    {exp.duration}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#C6CEE0] print:text-slate-700">
                  {exp.description}
                </p>
                <p className="mt-2 text-[11px] text-[#8E9BB5] print:text-slate-600">
                  {exp.stack.join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-mono text-xs tracking-[0.2em] text-[#E9C98E] uppercase print:text-slate-900">
            Projects
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {PORTFOLIO.projects.map((proj) => (
              <div
                key={proj.name}
                className="rounded-xl border border-[#5A6E94]/25 bg-[#18233A]/88 p-4 print:border-slate-300 print:bg-white"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-[#F2F4F8] print:text-slate-900">
                    {proj.name}
                  </h3>
                  {proj.link && (
                    <a
                      href={proj.link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 text-[11px] text-[#E9C98E] hover:underline print:text-slate-700"
                    >
                      <span>Link</span>
                      <ExternalLink className="h-3 w-3 print:hidden" />
                    </a>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#C6CEE0] print:text-slate-700">
                  {proj.desc}
                </p>
                <p className="mt-2 text-[11px] text-[#8E9BB5] print:text-slate-600">
                  {proj.stack.join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="space-y-3">
            <h2 className="font-mono text-xs tracking-[0.2em] text-[#E9C98E] uppercase print:text-slate-900">
              Education
            </h2>
            <div className="space-y-2.5">
              {PORTFOLIO.education.map((edu) => (
                <div
                  key={edu.degree}
                  className="rounded-xl border border-[#5A6E94]/25 bg-[#18233A]/88 p-3.5 print:border-slate-300 print:bg-white"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-[#F2F4F8] print:text-slate-900">
                      {edu.degree}
                    </p>
                    <span className="shrink-0 text-[11px] font-medium text-[#E9C98E] print:text-slate-800">
                      {edu.score}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#C6CEE0] print:text-slate-700">
                    {edu.institution}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-[#8E9BB5] print:text-slate-500">
                    {edu.duration}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="font-mono text-xs tracking-[0.2em] text-[#E9C98E] uppercase print:text-slate-900">
              Leadership
            </h2>
            <div className="space-y-2.5">
              {PORTFOLIO.leadership.map((item) => (
                <div
                  key={item.role}
                  className="rounded-xl border border-[#5A6E94]/25 bg-[#18233A]/88 p-3.5 print:border-slate-300 print:bg-white"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-[#F2F4F8] print:text-slate-900">
                      {item.role} · {item.org}
                    </p>
                    <span className="shrink-0 font-mono text-[10px] text-[#8E9BB5] print:text-slate-500">
                      {item.duration}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#C6CEE0] print:text-slate-700">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-mono text-xs tracking-[0.2em] text-[#E9C98E] uppercase print:text-slate-900">
            Skills & Certifications
          </h2>
          <div className="space-y-2 rounded-xl border border-[#5A6E94]/25 bg-[#18233A]/88 p-4 text-xs leading-relaxed text-[#C6CEE0] print:border-slate-300 print:bg-white print:text-slate-700">
            <p>
              <strong className="text-[#E9C98E] print:text-slate-900">Languages:</strong>{' '}
              {PORTFOLIO.skills.languages.join(', ')}
            </p>
            <p>
              <strong className="text-[#E9C98E] print:text-slate-900">Technologies:</strong>{' '}
              {PORTFOLIO.skills.technologies.join(', ')}
            </p>
            <p>
              <strong className="text-[#E9C98E] print:text-slate-900">Concepts:</strong>{' '}
              {PORTFOLIO.skills.concepts.join(', ')}
            </p>
            <div className="pt-2">
              <p className="mb-1.5 font-medium text-[#E9C98E] print:text-slate-900">
                Certifications
              </p>
              <div className="flex flex-wrap gap-2">
                {PORTFOLIO.certifications.map((cert) => (
                  <span
                    key={cert}
                    className="inline-flex items-center gap-1 rounded-md border border-[#5A6E94]/30 bg-[#202D48]/80 px-2.5 py-1 text-[11px] text-[#DCE3F0] print:border-slate-300 print:bg-white"
                  >
                    <Award className="h-3 w-3 text-[#E9C98E] print:text-slate-700" />
                    {cert}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
