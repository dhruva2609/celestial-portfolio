import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Code2,
  Compass,
  ExternalLink,
  FileText,
  GraduationCap,
  Home,
  Layers,
  Mail,
  MapPin,
  Radio,
  RotateCcw,
  Sparkles,
  User,
  X,
  Zap,
} from 'lucide-react';
import { PORTFOLIO, STOPS, type StopId } from '../data/portfolio';

export interface HudOverlayProps {
  activeIndex: number;
  drawerOpen: boolean;
  onSelectStop: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onCloseDrawer: () => void;
  onResetCamera: () => void;
  onGoLanding: () => void;
  onExpress: () => void;
}

type SheetMode = 'compact' | 'expanded' | 'minimized';

const STOP_ICONS = [Compass, User, GraduationCap, Briefcase, Layers, Sparkles, Radio];
const GLASS =
  'border border-[#F3E5AB]/18 bg-[#0F1A33]/82 shadow-[0_16px_50px_rgba(2,6,20,0.75)] backdrop-blur-2xl';
const INNER_CARD =
  'rounded-2xl border border-white/8 bg-white/[0.03] transition-colors hover:border-[#F3E5AB]/30';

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

function SplitFlapTiles({
  text,
  accent = false,
  compact = false,
}: {
  text: string;
  accent?: boolean;
  compact?: boolean;
}) {
  const chars = text.toUpperCase().split('');
  return (
    <span key={text} className="inline-flex items-center gap-[2px] align-middle">
      {chars.map((ch, i) =>
        ch === ' ' ? (
          <span key={i} className={compact ? 'inline-block w-1' : 'inline-block w-1.5'} />
        ) : (
          <span
            key={i}
            style={{ animationDelay: `${Math.min(i * 18, 180)}ms` }}
            className={`relative inline-flex animate-[flapIn_0.34s_cubic-bezier(0.22,1,0.36,1)_both] items-center justify-center rounded-[3px] border font-mono font-semibold leading-none ${
              compact ? 'h-[19px] min-w-[12px] px-[2px] text-[9.5px]' : 'h-[22px] min-w-[15px] px-[3px] text-[10.5px]'
            } ${
              accent
                ? 'border-[#F3E5AB]/25 bg-[#080E1E]/95 text-[#FFF4D2]'
                : 'border-white/10 bg-[#080E1E]/80 text-slate-300'
            }`}
          >
            <span className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-black/45" />
            <span className="relative">{ch}</span>
          </span>
        )
      )}
    </span>
  );
}

function PillList({ items, gold = false }: { items: string[]; gold?: boolean }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <span
          key={item}
          className={`rounded-md border px-2 py-0.5 text-[11px] ${
            gold
              ? 'border-[#F3E5AB]/30 bg-[#F3E5AB]/10 text-[#F3E5AB]'
              : 'border-white/10 bg-white/[0.04] text-slate-200'
          }`}
        >
          {item}
        </span>
      ))}
    </div>
  );
}

function DrawerContent({ stopId }: { stopId: StopId }) {
  if (stopId === 'home') {
    return (
      <div className="space-y-4">
        <div className={`flex items-center gap-3.5 p-3.5 ${INNER_CARD}`}>
          <img
            src={PORTFOLIO.photo}
            alt={PORTFOLIO.name}
            className="h-14 w-14 rounded-full object-cover object-top ring-2 ring-[#F3E5AB]/55 ring-offset-2 ring-offset-[#0F1A33]"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#FFF8E7]">{PORTFOLIO.name}</p>
            <p className="text-xs text-[#F3E5AB]">{PORTFOLIO.title}</p>
            <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
              <MapPin className="h-3 w-3 text-[#F3E5AB]/70" />
              {PORTFOLIO.location}
            </p>
          </div>
        </div>

        <p className="text-[13px] leading-relaxed text-slate-300/90">{PORTFOLIO.tagline}</p>

        <div className="grid grid-cols-2 gap-2.5">
          {PORTFOLIO.metrics.map((m) => (
            <div key={m.label} className={`p-3.5 ${INNER_CARD}`}>
              <p className="font-mono text-lg font-semibold tabular-nums text-[#FFF8E7]">{m.value}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">{m.label}</p>
            </div>
          ))}
        </div>

        <blockquote className="rounded-2xl border-l-2 border-[#F3E5AB]/60 bg-white/[0.03] px-3.5 py-2.5 text-xs italic text-slate-300">
          {PORTFOLIO.quote}
        </blockquote>
      </div>
    );
  }

  if (stopId === 'about') {
    return (
      <div className="space-y-4">
        <div className={`p-3.5 ${INNER_CARD}`}>
          <p className="mb-1.5 font-mono text-[10px] font-medium tracking-[0.2em] text-[#F3E5AB] uppercase">
            Profile
          </p>
          <p className="text-[13px] leading-relaxed text-slate-200">{PORTFOLIO.whoIAm}</p>
        </div>

        <p className="text-xs leading-relaxed text-slate-300">{PORTFOLIO.summary}</p>

        <div className="rounded-xl border border-[#F3E5AB]/25 bg-[#F3E5AB]/10 px-3.5 py-2.5 text-xs text-[#F3E5AB]">
          Current Role: {PORTFOLIO.status}
        </div>

        <div className="space-y-2">
          <p className="font-mono text-[10px] font-medium tracking-[0.2em] text-[#F3E5AB] uppercase">
            Recent Dispatches
          </p>
          {PORTFOLIO.dispatches.map((d) => (
            <a
              key={d.link}
              href={d.link}
              target="_blank"
              rel="noreferrer"
              className={`block p-3.5 ${INNER_CARD}`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs leading-relaxed text-slate-200">{d.title}</p>
                <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F3E5AB]/80" />
              </div>
              <p className="mt-1.5 font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                {d.date}
              </p>
            </a>
          ))}
        </div>
      </div>
    );
  }

  if (stopId === 'education') {
    return (
      <div className="space-y-3">
        {PORTFOLIO.education.map((edu) => (
          <div key={edu.degree} className={`p-3.5 ${INNER_CARD}`}>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#FFF8E7]">{edu.degree}</h3>
              <span className="shrink-0 rounded-full border border-[#F3E5AB]/35 bg-[#F3E5AB]/10 px-2.5 py-0.5 font-mono text-[10px] font-medium tabular-nums text-[#F3E5AB]">
                {edu.score}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-300">{edu.institution}</p>
            <p className="mt-1.5 font-mono text-[11px] text-slate-400">{edu.duration}</p>
          </div>
        ))}
      </div>
    );
  }

  if (stopId === 'experience') {
    return (
      <div className="space-y-3.5">
        {PORTFOLIO.experience.map((exp) => (
          <div key={`${exp.company}-${exp.role}`} className={`p-3.5 ${INNER_CARD}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-[#FFF8E7]">{exp.company}</h3>
                <p className="text-xs font-medium text-[#F3E5AB]">{exp.role}</p>
              </div>
              <span className="shrink-0 font-mono text-[10px] text-slate-400">{exp.duration}</span>
            </div>
            <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
              <MapPin className="h-3 w-3" />
              {exp.location}
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-200">{exp.description}</p>
            <div className="mt-3">
              <PillList items={exp.stack} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (stopId === 'projects') {
    return (
      <div className="space-y-3">
        {PORTFOLIO.projects.map((proj) => (
          <div key={proj.name} className={`p-3.5 ${INNER_CARD}`}>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#FFF8E7]">{proj.name}</h3>
              {proj.link && (
                <a
                  href={proj.link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 text-[11px] text-[#F3E5AB] hover:underline"
                >
                  <span>Open</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
            {proj.highlight && (
              <p className="mt-1 inline-block rounded border border-[#F3E5AB]/25 bg-[#F3E5AB]/10 px-1.5 py-0.5 text-[10px] text-[#F3E5AB]">
                {proj.highlight}
              </p>
            )}
            <p className="mt-2 text-xs leading-relaxed text-slate-300">{proj.desc}</p>
            <div className="mt-2.5">
              <PillList items={proj.stack} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (stopId === 'skills') {
    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <p className="font-mono text-[10px] font-medium tracking-[0.2em] text-[#F3E5AB] uppercase">
            Languages
          </p>
          <PillList items={PORTFOLIO.skills.languages} gold />
        </div>
        <div className="space-y-2">
          <p className="font-mono text-[10px] font-medium tracking-[0.2em] text-[#F3E5AB] uppercase">
            Technologies
          </p>
          <PillList items={PORTFOLIO.skills.technologies} />
        </div>
        <div className="space-y-2">
          <p className="font-mono text-[10px] font-medium tracking-[0.2em] text-[#F3E5AB] uppercase">
            Concepts
          </p>
          <PillList items={PORTFOLIO.skills.concepts} />
        </div>
        <div className="space-y-2">
          <p className="font-mono text-[10px] font-medium tracking-[0.2em] text-[#F3E5AB] uppercase">
            Certifications
          </p>
          <div className="space-y-1.5">
            {PORTFOLIO.certifications.map((cert) => (
              <div
                key={cert}
                className="flex items-center gap-2 rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2 text-xs text-slate-200"
              >
                <Award className="h-3.5 w-3.5 shrink-0 text-[#F3E5AB]" />
                <span>{cert}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <p className="font-mono text-[10px] font-medium tracking-[0.2em] text-[#F3E5AB] uppercase">
            Leadership
          </p>
          <div className="space-y-2">
            {PORTFOLIO.leadership.map((item) => (
              <div key={item.role} className={`p-3.5 ${INNER_CARD}`}>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-[#FFF8E7]">{item.role}</p>
                  <span className="shrink-0 font-mono text-[10px] text-slate-400">
                    {item.duration}
                  </span>
                </div>
                <p className="text-[11px] text-[#F3E5AB]">{item.org}</p>
                <p className="mt-1 text-xs text-slate-300">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-xs leading-relaxed text-slate-300">
        Open to software engineering internships, full-stack collaborations, and technical speaking opportunities.
      </p>

      <a
        href={`mailto:${PORTFOLIO.contact.email}`}
        className={`flex items-center gap-3 p-3.5 ${INNER_CARD}`}
      >
        <Mail className="h-4 w-4 shrink-0 text-[#F3E5AB]" />
        <div className="min-w-0">
          <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">Email</p>
          <p className="truncate text-xs text-[#FFF8E7]">{PORTFOLIO.contact.email}</p>
        </div>
      </a>

      <a
        href={PORTFOLIO.contact.linkedin}
        target="_blank"
        rel="noreferrer"
        className={`flex items-center gap-3 p-3.5 ${INNER_CARD}`}
      >
        <LinkedinIcon className="h-4 w-4 shrink-0 text-[#F3E5AB]" />
        <div className="min-w-0">
          <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">LinkedIn</p>
          <p className="truncate text-xs text-[#FFF8E7]">{PORTFOLIO.contact.linkedinLabel}</p>
        </div>
      </a>

      <a
        href={PORTFOLIO.contact.github}
        target="_blank"
        rel="noreferrer"
        className={`flex items-center gap-3 p-3.5 ${INNER_CARD}`}
      >
        <GithubIcon className="h-4 w-4 shrink-0 text-[#F3E5AB]" />
        <div className="min-w-0">
          <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">GitHub</p>
          <p className="truncate text-xs text-[#FFF8E7]">{PORTFOLIO.contact.githubLabel}</p>
        </div>
      </a>

      <a
        href={PORTFOLIO.contact.leetcode}
        target="_blank"
        rel="noreferrer"
        className={`flex items-center gap-3 p-3.5 ${INNER_CARD}`}
      >
        <Code2 className="h-4 w-4 shrink-0 text-[#F3E5AB]" />
        <div className="min-w-0">
          <p className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">LeetCode</p>
          <p className="truncate text-xs text-[#FFF8E7]">{PORTFOLIO.contact.leetcodeLabel}</p>
        </div>
      </a>

      <a
        href={PORTFOLIO.resume}
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F5E1A4] to-[#E5C168] px-4 py-2.5 text-xs font-semibold text-[#0B1226] shadow-[0_8px_28px_rgba(243,229,171,0.22)] transition-all hover:brightness-105"
      >
        <FileText className="h-4 w-4" />
        <span>Open Résumé PDF</span>
      </a>
    </div>
  );
}

export default function HudOverlay({
  activeIndex,
  drawerOpen,
  onSelectStop,
  onPrev,
  onNext,
  onCloseDrawer,
  onResetCamera,
  onGoLanding,
  onExpress,
}: HudOverlayProps) {
  const current = STOPS[activeIndex];
  const next = STOPS[(activeIndex + 1) % STOPS.length];
  const [sheetMode, setSheetMode] = useState<SheetMode>('compact');

  useEffect(() => {
    if (drawerOpen) setSheetMode('compact');
  }, [activeIndex, drawerOpen]);

  const cycleSheetMode = () => {
    setSheetMode((prev) =>
      prev === 'compact' ? 'expanded' : prev === 'expanded' ? 'minimized' : 'compact'
    );
  };

  const showMobileDock = !drawerOpen || sheetMode === 'minimized';

  return (
    <div className="pointer-events-none fixed inset-0 z-20 text-[#F1F5F9]">
      <div className="px-3 pt-[calc(0.6rem+env(safe-area-inset-top))] md:px-4 md:pt-4">
        <div className="flex items-center justify-between gap-2">
          <div className="pointer-events-auto flex items-center gap-1.5 md:gap-2">
            <button
              type="button"
              onClick={onGoLanding}
              title="Return to Welcome View"
              aria-label="Return to Welcome View"
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-2 text-xs font-medium text-slate-200 transition-all hover:border-[#F3E5AB]/50 hover:text-[#F3E5AB] md:px-3.5 ${GLASS}`}
            >
              <Home className="h-3.5 w-3.5 text-[#F3E5AB]" />
              <span className="hidden sm:inline">Intro</span>
            </button>
            <a
              href={PORTFOLIO.resume}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-slate-200 transition-all hover:border-[#F3E5AB]/50 hover:text-[#F3E5AB] md:px-4 ${GLASS}`}
            >
              <FileText className="h-3.5 w-3.5 text-[#F3E5AB]" />
              <span>Résumé</span>
            </a>
          </div>

          <button
            type="button"
            onClick={() => onSelectStop(6)}
            className={`pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-slate-200 transition-all hover:border-[#F3E5AB]/50 hover:text-[#F3E5AB] md:px-4 ${GLASS}`}
          >
            <Radio className="h-3.5 w-3.5 text-[#F3E5AB]" />
            <span>Contact</span>
          </button>
        </div>

        <div className="mt-2 flex justify-center md:-mt-9">
          <div
            className={`pointer-events-auto inline-flex max-w-[calc(100vw-24px)] items-center gap-1.5 rounded-2xl px-1.5 py-1.5 md:gap-2 md:px-2.5 ${GLASS}`}
          >
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous stop"
              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition-all hover:border-[#F3E5AB]/50 hover:bg-[#F3E5AB]/10 hover:text-[#F3E5AB]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="no-scrollbar flex min-w-0 items-center gap-1.5 overflow-x-auto px-1 font-mono text-[9.5px] tracking-wider whitespace-nowrap uppercase md:gap-2.5 md:px-2 md:text-[10.5px]">
              <div className="inline-flex items-center gap-1.5">
                <span className="text-[#F3E5AB]/90">NOW:</span>
                <span className="hidden md:inline-flex">
                  <SplitFlapTiles text={current.label} accent />
                </span>
                <span className="inline-flex md:hidden">
                  <SplitFlapTiles text={current.shortLabel} accent compact />
                </span>
              </div>
              <span className="text-white/25">/</span>
              <div className="inline-flex items-center gap-1.5">
                <span className="text-slate-400">NEXT:</span>
                <span className="hidden md:inline-flex">
                  <SplitFlapTiles text={next.label} />
                </span>
                <span className="inline-flex md:hidden">
                  <SplitFlapTiles text={next.shortLabel} compact />
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onNext}
              aria-label="Next stop"
              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition-all hover:border-[#F3E5AB]/50 hover:bg-[#F3E5AB]/10 hover:text-[#F3E5AB]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <section
        className={`fixed inset-x-0 z-20 flex flex-col overflow-hidden transition-all duration-300 md:hidden ${GLASS} ${
          sheetMode === 'minimized'
            ? 'inset-x-3 bottom-[calc(4.65rem+env(safe-area-inset-bottom))] rounded-2xl px-4 py-2'
            : `bottom-0 rounded-t-3xl px-4 pt-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))] ${
                sheetMode === 'expanded' ? 'max-h-[68dvh]' : 'max-h-[42dvh]'
              }`
        } ${
          drawerOpen
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-[115%] opacity-0'
        }`}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F3E5AB]/45 to-transparent" />

        <button
          type="button"
          onClick={cycleSheetMode}
          aria-label="Toggle panel height"
          className="mx-auto mb-1.5 flex w-16 shrink-0 cursor-pointer items-center justify-center py-1"
        >
          <span className="h-1 w-10 rounded-full bg-[#F3E5AB]/40 transition-colors hover:bg-[#F3E5AB]/70" />
        </button>

        <div className="flex shrink-0 items-center justify-between gap-2 pb-1.5">
          <button
            type="button"
            onClick={cycleSheetMode}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
          >
            <span className="shrink-0 rounded-full border border-[#F3E5AB]/30 bg-[#F3E5AB]/10 px-2 py-0.5 font-mono text-[9.5px] tracking-[0.16em] text-[#F3E5AB] uppercase">
              {current.code}
            </span>
            <h2 className="truncate bg-gradient-to-r from-[#FFF9E6] via-[#F3E5AB] to-[#D4AF6A] bg-clip-text text-base font-bold tracking-tight text-transparent">
              {current.label}
            </h2>
          </button>
          <button
            type="button"
            onClick={onCloseDrawer}
            aria-label="Close panel"
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition-all hover:border-[#F3E5AB]/50 hover:text-[#F3E5AB]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {sheetMode !== 'minimized' && (
          <>
            <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto border-t border-white/10 py-2">
              <DrawerContent stopId={current.id} />
              <div className="mt-3 pb-1">
                <button
                  type="button"
                  onClick={onExpress}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-4 py-2 text-xs font-medium text-slate-200 transition-all hover:border-[#F3E5AB]/35 hover:bg-white/[0.07]"
                >
                  <Zap className="h-3.5 w-3.5 text-[#F3E5AB]" />
                  <span>Express: 30-second version</span>
                </button>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 border-t border-white/10 pt-2.5">
              <button
                type="button"
                onClick={onNext}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#F5E1A4] to-[#E5C168] px-4 py-2 text-xs font-semibold text-[#0B1226] shadow-[0_8px_24px_rgba(243,229,171,0.2)] transition-all hover:brightness-105"
              >
                <span className="truncate">Continue to {next.shortLabel}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </button>
              <button
                type="button"
                onClick={onCloseDrawer}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-slate-200 transition-all hover:border-white/25 hover:text-[#FFF8E7]"
              >
                Close
              </button>
            </div>
          </>
        )}
      </section>

      <aside
        className={`fixed top-20 right-4 bottom-20 hidden w-[360px] flex-col overflow-hidden rounded-3xl text-left transition-all duration-300 md:flex ${GLASS} ${
          drawerOpen
            ? 'pointer-events-auto translate-x-0 opacity-100'
            : 'pointer-events-none translate-x-[112%] opacity-0'
        }`}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F3E5AB]/45 to-transparent" />

        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div className="min-w-0">
            <span className="inline-block rounded-full border border-[#F3E5AB]/30 bg-[#F3E5AB]/10 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.18em] text-[#F3E5AB] uppercase">
              {current.code}
            </span>
            <h2 className="mt-1.5 bg-gradient-to-r from-[#FFF9E6] via-[#F3E5AB] to-[#D4AF6A] bg-clip-text text-xl font-bold tracking-tight text-transparent">
              {current.label}
            </h2>
            <p className="text-xs text-slate-400">{current.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onCloseDrawer}
            aria-label="Close panel"
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition-all hover:border-[#F3E5AB]/50 hover:text-[#F3E5AB]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-4 pr-3 pb-4">
          <div className="pr-1">
            <DrawerContent stopId={current.id} />
            <div className="mt-4">
              <button
                type="button"
                onClick={onExpress}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-4 py-2 text-xs font-medium text-slate-200 transition-all hover:border-[#F3E5AB]/35 hover:bg-white/[0.07]"
              >
                <Zap className="h-3.5 w-3.5 text-[#F3E5AB]" />
                <span>Express: 30-second version</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 border-t border-white/10 bg-[#0B1328]/45 px-5 py-3">
          <button
            type="button"
            onClick={onNext}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#F5E1A4] to-[#E5C168] px-4 py-2 text-xs font-semibold text-[#0B1226] shadow-[0_8px_28px_rgba(243,229,171,0.2)] transition-all hover:brightness-105"
          >
            <span>Continue to {next.shortLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onCloseDrawer}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.03] px-4 py-2 text-xs font-medium text-slate-200 transition-all hover:border-white/25 hover:text-[#FFF8E7]"
          >
            Close
          </button>
        </div>
      </aside>

      <div
        className={`no-scrollbar fixed bottom-[calc(0.65rem+env(safe-area-inset-bottom))] left-1/2 max-w-[calc(100vw-20px)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full px-2 py-1.5 transition-all duration-200 md:bottom-4 md:flex md:overflow-visible md:px-2.5 md:py-2 ${GLASS} ${
          showMobileDock ? 'pointer-events-auto flex' : 'pointer-events-none hidden md:flex'
        }`}
      >
        {STOPS.map((stop, idx) => {
          const Icon = STOP_ICONS[idx];
          const isActive = idx === activeIndex;
          return (
            <div key={stop.id} className="group relative flex shrink-0 items-center justify-center">
              <button
                type="button"
                onClick={() => onSelectStop(idx)}
                aria-label={stop.label}
                className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-all md:h-9 md:w-9 ${
                  isActive
                    ? 'bg-gradient-to-b from-[#F5E1A4] to-[#DFB95E] text-[#0B1226] shadow-[0_0_20px_rgba(243,229,171,0.35)]'
                    : 'text-slate-400 hover:bg-white/[0.07] hover:text-slate-100'
                }`}
              >
                <Icon className="h-4 w-4" />
              </button>
              <span className="pointer-events-none absolute -top-9 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-full border border-[#F3E5AB]/20 bg-[#0F1A33]/95 px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-[#FFF8E7] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 md:block">
                {stop.shortLabel}
              </span>
            </div>
          );
        })}
        <div className="mx-1 h-5 w-px shrink-0 bg-white/12 md:mx-1.5" />
        <div className="group relative flex shrink-0 items-center justify-center">
          <button
            type="button"
            onClick={onResetCamera}
            aria-label="Reset camera"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-400 transition-all hover:bg-white/[0.07] hover:text-[#F3E5AB] md:h-9 md:w-9"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <span className="pointer-events-none absolute -top-9 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-full border border-[#F3E5AB]/20 bg-[#0F1A33]/95 px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-[#FFF8E7] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 md:block">
            Reset
          </span>
        </div>
      </div>
    </div>
  );
}
