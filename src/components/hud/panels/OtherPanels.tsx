import { Code2, Mail, MapPin } from 'lucide-react';
import { PORTFOLIO } from '../../../data/portfolio';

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

export function OverviewPanel() {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <img
          src={PORTFOLIO.photo}
          alt={PORTFOLIO.name}
          className="h-12 w-12 rounded-2xl border border-[#E8CA8A]/35 object-cover object-top"
        />
        <div className="min-w-0">
          <h3 className="text-[16px] font-semibold text-[#F5EFE4]">{PORTFOLIO.name}</h3>
          <p className="text-[11.5px] text-[#EBD29A]">{PORTFOLIO.title}</p>
          <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-[#8E96AA]">
            <MapPin className="h-3 w-3 text-[#EBD29A]/80" />
            {PORTFOLIO.location}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-3 py-0.5">
        {PORTFOLIO.metrics.map((m) => (
          <div key={m.label}>
            <p className="font-display text-[24px] leading-none text-[#F5EFE4]">{m.value}</p>
            <p className="mt-0.5 text-[10px] text-[#8E96AA]">{m.label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-[#2F364A] bg-[#1E2538]/75 p-3">
        <p className="text-[12px] leading-relaxed text-[#C4CAD8]">{PORTFOLIO.tagline}</p>
        <p className="mt-2 border-t border-[#2F364A] pt-2 text-[11px] italic text-[#8E96AA]">
          {PORTFOLIO.quote}
        </p>
      </div>
    </div>
  );
}

export function EducationPanel() {
  return (
    <div className="divide-y divide-[#2F364A]">
      {PORTFOLIO.education.map((edu) => (
        <div key={edu.degree} className="py-2.5 first:pt-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[13px] font-semibold text-[#F5EFE4]">{edu.degree}</h3>
            <span className="font-mono-tech shrink-0 text-[10px] text-[#EBD29A]">
              {edu.score}
            </span>
          </div>
          <p className="mt-0.5 text-[11.5px] text-[#C4CAD8]">{edu.institution}</p>
          <p className="font-mono-tech mt-0.5 text-[9.5px] text-[#8E96AA]">{edu.duration}</p>
        </div>
      ))}
    </div>
  );
}

export function ExperiencePanel() {
  return (
    <div className="space-y-2.5">
      {PORTFOLIO.experience.map((exp) => (
        <div
          key={`${exp.company}-${exp.role}`}
          className="rounded-xl border border-[#2F364A] bg-[#1E2538]/75 p-3"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-[13.5px] font-semibold text-[#F5EFE4]">{exp.company}</h3>
              <p className="text-[11.5px] text-[#EBD29A]">{exp.role}</p>
            </div>
            <span className="font-mono-tech shrink-0 text-[9.5px] text-[#8E96AA]">
              {exp.duration}
            </span>
          </div>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#C4CAD8]">{exp.description}</p>
          <p className="font-mono-tech mt-2 border-t border-[#2F364A] pt-1.5 text-[10px] text-[#8E96AA]">
            {exp.stack.join(' · ')}
          </p>
        </div>
      ))}
    </div>
  );
}

export function ContactPanel() {
  return (
    <div className="space-y-2.5">
      <div className="rounded-xl border border-[#2F364A] bg-[#1E2538]/75 p-3 text-[11.5px] leading-snug text-[#C4CAD8]">
        Open to software engineering internships, full-stack collaborations, and technical speaking opportunities.
      </div>
      <div className="divide-y divide-[#2F364A]">
        <a
          href={`mailto:${PORTFOLIO.contact.email}`}
          className="flex items-center gap-3 py-2 text-[#F5EFE4] transition-colors hover:text-[#EBD29A]"
        >
          <Mail className="h-3.5 w-3.5 shrink-0 text-[#EBD29A]" />
          <div className="min-w-0">
            <p className="font-mono-tech text-[9px] text-[#8E96AA] uppercase">Email</p>
            <p className="truncate text-[11.5px]">{PORTFOLIO.contact.email}</p>
          </div>
        </a>
        <a
          href={PORTFOLIO.contact.linkedin}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 py-2 text-[#F5EFE4] transition-colors hover:text-[#EBD29A]"
        >
          <LinkedinIcon className="h-3.5 w-3.5 shrink-0 text-[#EBD29A]" />
          <div className="min-w-0">
            <p className="font-mono-tech text-[9px] text-[#8E96AA] uppercase">LinkedIn</p>
            <p className="truncate text-[11.5px]">{PORTFOLIO.contact.linkedinLabel}</p>
          </div>
        </a>
        <a
          href={PORTFOLIO.contact.github}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 py-2 text-[#F5EFE4] transition-colors hover:text-[#EBD29A]"
        >
          <GithubIcon className="h-3.5 w-3.5 shrink-0 text-[#EBD29A]" />
          <div className="min-w-0">
            <p className="font-mono-tech text-[9px] text-[#8E96AA] uppercase">GitHub</p>
            <p className="truncate text-[11.5px]">{PORTFOLIO.contact.githubLabel}</p>
          </div>
        </a>
        <a
          href={PORTFOLIO.contact.leetcode}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 py-2 text-[#F5EFE4] transition-colors hover:text-[#EBD29A]"
        >
          <Code2 className="h-3.5 w-3.5 shrink-0 text-[#EBD29A]" />
          <div className="min-w-0">
            <p className="font-mono-tech text-[9px] text-[#8E96AA] uppercase">LeetCode</p>
            <p className="truncate text-[11.5px]">{PORTFOLIO.contact.leetcodeLabel}</p>
          </div>
        </a>
      </div>
    </div>
  );
}
