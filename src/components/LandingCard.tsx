import { ArrowRight, Code2, FileText, Mail, MapPin, Zap } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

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

export interface LandingCardProps {
  onBeginJourney: () => void;
  onExpress: () => void;
}

export default function LandingCard({ onBeginJourney, onExpress }: LandingCardProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center p-4">
      <div className="pointer-events-auto relative w-full max-w-[400px] overflow-hidden rounded-3xl border border-[#F3E5AB]/20 bg-[#0F1A33]/78 p-7 text-center shadow-[0_30px_90px_rgba(2,6,20,0.85)] ring-1 ring-inset ring-white/5 backdrop-blur-2xl">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F3E5AB]/45 to-transparent" />

        <div className="mx-auto mb-4 h-20 w-20 overflow-hidden rounded-full ring-2 ring-[#F3E5AB]/60 ring-offset-4 ring-offset-[#0F1A33]">
          <img
            src={PORTFOLIO.photo}
            alt={PORTFOLIO.name}
            className="h-full w-full object-cover object-top"
          />
        </div>

        <p className="mb-1.5 font-mono text-[10px] font-medium tracking-[0.22em] text-[#F3E5AB]/85 uppercase">
          The Celestial Observatory
        </p>
        <h1 className="bg-gradient-to-r from-[#FFF9E6] via-[#F3E5AB] to-[#D4AF6A] bg-clip-text font-sans text-[34px] leading-tight font-extrabold tracking-tight text-transparent">
          {PORTFOLIO.name}
        </h1>

        <div className="mt-2.5 flex justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-slate-300">
            <span>{PORTFOLIO.title}</span>
            <span className="text-slate-500">·</span>
            <MapPin className="h-3 w-3 text-[#F3E5AB]/80" />
            <span>{PORTFOLIO.location}</span>
          </span>
        </div>

        <p className="mt-3.5 text-[13.5px] leading-relaxed text-slate-300/90">{PORTFOLIO.tagline}</p>

        <div className="mt-5 flex items-center justify-center gap-2.5">
          <a
            href={PORTFOLIO.contact.github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-200 transition-all hover:-translate-y-0.5 hover:border-[#F3E5AB]/60 hover:bg-[#F3E5AB]/10 hover:text-[#F3E5AB]"
          >
            <GithubIcon className="h-4 w-4" />
          </a>
          <a
            href={PORTFOLIO.contact.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-200 transition-all hover:-translate-y-0.5 hover:border-[#F3E5AB]/60 hover:bg-[#F3E5AB]/10 hover:text-[#F3E5AB]"
          >
            <LinkedinIcon className="h-4 w-4" />
          </a>
          <a
            href={PORTFOLIO.contact.leetcode}
            target="_blank"
            rel="noreferrer"
            aria-label="LeetCode"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-200 transition-all hover:-translate-y-0.5 hover:border-[#F3E5AB]/60 hover:bg-[#F3E5AB]/10 hover:text-[#F3E5AB]"
          >
            <Code2 className="h-4 w-4" />
          </a>
          <a
            href={`mailto:${PORTFOLIO.contact.email}`}
            aria-label="Email"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-200 transition-all hover:-translate-y-0.5 hover:border-[#F3E5AB]/60 hover:bg-[#F3E5AB]/10 hover:text-[#F3E5AB]"
          >
            <Mail className="h-4 w-4" />
          </a>
          <a
            href={PORTFOLIO.resume}
            target="_blank"
            rel="noreferrer"
            aria-label="Résumé"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-200 transition-all hover:-translate-y-0.5 hover:border-[#F3E5AB]/60 hover:bg-[#F3E5AB]/10 hover:text-[#F3E5AB]"
          >
            <FileText className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onBeginJourney}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F5E1A4] to-[#E5C168] px-5 py-2.5 text-sm font-semibold text-[#0B1226] shadow-[0_8px_28px_rgba(243,229,171,0.22)] transition-all hover:-translate-y-0.5 hover:brightness-105"
          >
            <span>Begin Journey</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onExpress}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.03] px-5 py-2.5 text-xs font-medium text-slate-200 transition-all hover:border-[#F3E5AB]/35 hover:bg-white/[0.07]"
          >
            <Zap className="h-3.5 w-3.5 text-[#F3E5AB]" />
            <span>Express: 30-second version</span>
          </button>
        </div>
      </div>
    </div>
  );
}
