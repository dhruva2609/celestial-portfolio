import { type MouseEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Code2,
  FolderOpen,
  Home,
  Mail,
  MapPin,
  PenLine,
  Radio,
  RotateCcw,
  Sparkles,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { PORTFOLIO, STOPS, type StopId } from '../data/portfolio';
import type { CameraTelemetry } from './Scene3D';

export interface HudOverlayProps {
  activeIndex: number;
  isPanelOpen: boolean;
  telemetryEnabled: boolean;
  lockTarget: boolean;
  telemetry: CameraTelemetry;
  selectedProjectIndex: number;
  onSelectStop: (index: number) => void;
  onSelectProject: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onClosePanel: () => void;
  onReopenPanel: () => void;
  onGoLanding: () => void;
  onResetCamera: () => void;
  onToggleTelemetry: () => void;
  onSetLockTarget: (lock: boolean) => void;
  onSwitchEditorial: () => void;
}

type SheetMode = 'compact' | 'expanded' | 'minimized';
type ProjectTab = 'overview' | 'stack' | 'archive';

const STOP_RAIL = [
  { num: '01', rail: 'HOME', dock: 'Overview', eyebrow: 'LEVEL 01 // OVERVIEW', title: 'Observatory Core', target: 'OVERVIEW' },
  { num: '02', rail: 'ABOUT', dock: 'About', eyebrow: 'LEVEL 02 // PROFILE', title: 'About Me', target: 'ABOUT' },
  { num: '03', rail: 'EDUCATION', dock: 'Study', eyebrow: 'LEVEL 03 // ACADEMICS', title: 'Education', target: 'STUDY' },
  { num: '04', rail: 'EXPERIENCE', dock: 'Experience', eyebrow: 'LEVEL 04 // INTERNSHIPS', title: 'Experience', target: 'EXPERIENCE' },
  { num: '05', rail: 'PROJECTS', dock: 'Projects', eyebrow: 'LEVEL 05 // PROJECT ARCHIVE', title: 'The High Archive', target: 'PROJECTS' },
  { num: '06', rail: 'SKILLS', dock: 'Skills', eyebrow: 'LEVEL 06 // CAPABILITIES', title: 'Skills & Leadership', target: 'SKILLS' },
  { num: '07', rail: 'CONTACT', dock: 'Contact', eyebrow: 'LEVEL 07 // CHANNELS', title: 'Open Channels', target: 'CONTACT' },
];

const DOCK_ICONS = [Home, User, BookOpen, Briefcase, FolderOpen, Wrench, Mail];
const GLASS = 'border border-[#E8CA8A]/28 bg-[#141B2D]/82 backdrop-blur-xl';

function formatRa(azStr: string) {
  const az = Number.parseFloat(azStr) || 0;
  const totalSec = Math.floor((((az % 360) + 360) % 360) * 240);
  const h = Math.floor(totalSec / 3600) % 24;
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}H ${String(m).padStart(2, '0')}M ${String(s).padStart(2, '0')}S`;
}

function formatDec(altStr: string) {
  const alt = Number.parseFloat(altStr) || 0;
  const sign = alt >= 0 ? '+' : '-';
  const abs = Math.abs(alt);
  const d = Math.floor(abs);
  const m = Math.floor((abs - d) * 60);
  const s = Math.floor(((abs - d) * 60 - m) * 60);
  return `${sign}${String(d).padStart(2, '0')}° ${String(m).padStart(2, '0')}' ${String(s).padStart(2, '0')}"`;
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

function BrassReticle({
  telemetry,
  activeMeta,
  isPanelOpen,
  lockTarget,
}: {
  telemetry: CameraTelemetry;
  activeMeta: (typeof STOP_RAIL)[number];
  isPanelOpen: boolean;
  lockTarget: boolean;
}) {
  const ticks = useMemo(() => {
    const out: Array<{ x1: number; y1: number; x2: number; y2: number; major: boolean }> = [];
    for (let deg = 0; deg < 360; deg += 3) {
      const major = deg % 15 === 0;
      const rad = ((deg - 90) * Math.PI) / 180;
      const rOuter = 196;
      const rInner = major ? 182 : 189;
      out.push({
        x1: 230 + Math.cos(rad) * rInner,
        y1: 230 + Math.sin(rad) * rInner,
        x2: 230 + Math.cos(rad) * rOuter,
        y2: 230 + Math.sin(rad) * rOuter,
        major,
      });
    }
    return out;
  }, []);

  const arcLabel = `AZ ${telemetry.az}° · ALT ${telemetry.alt}° · TARGET: ${activeMeta.target} (LEVEL ${activeMeta.num})`;
  const stateClasses = !isPanelOpen
    ? 'opacity-25 scale-105'
    : lockTarget
      ? 'opacity-100 scale-100'
      : 'opacity-40 scale-105';

  return (
    <div
      className={`pointer-events-none fixed top-[44%] z-10 h-[min(74vw,270px)] w-[min(74vw,270px)] -translate-x-1/2 -translate-y-1/2 transition-all duration-500 md:top-[49%] md:h-[min(54vw,460px)] md:w-[min(54vw,460px)] ${
        isPanelOpen ? 'left-1/2 md:left-[calc((100vw-376px)/2)]' : 'left-1/2'
      } ${stateClasses}`}
    >
      <svg viewBox="0 0 460 460" className="h-full w-full overflow-visible">
        <defs>
          <path id="reticleTopArc" d="M 48,230 A 182,182 0 1,1 412,230" fill="none" />
        </defs>

        <circle cx="230" cy="230" r="196" fill="none" stroke="#D9BB82" strokeOpacity="0.45" strokeWidth="1" />
        <circle cx="230" cy="230" r="203" fill="none" stroke="#C9AE7A" strokeOpacity="0.18" strokeWidth="0.75" />

        {ticks.map((t, i) => (
          <line
            key={i}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke="#E3C892"
            strokeOpacity={t.major ? 0.58 : 0.36}
            strokeWidth={t.major ? 1.15 : 0.7}
          />
        ))}

        <circle
          cx="230"
          cy="230"
          r="164"
          fill="none"
          stroke="#C9AE7A"
          strokeOpacity="0.35"
          strokeWidth="0.85"
          strokeDasharray="2 5"
        />

        <line x1="230" y1="22" x2="230" y2="44" stroke="#EBD29A" strokeOpacity="0.55" strokeWidth="1" />
        <line x1="230" y1="416" x2="230" y2="438" stroke="#EBD29A" strokeOpacity="0.55" strokeWidth="1" />
        <line x1="22" y1="230" x2="44" y2="230" stroke="#EBD29A" strokeOpacity="0.55" strokeWidth="1" />
        <line x1="416" y1="230" x2="438" y2="230" stroke="#EBD29A" strokeOpacity="0.55" strokeWidth="1" />

        <text
          fill="#CFC2A3"
          fillOpacity="0.88"
          fontSize="9.5"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="0.14em"
        >
          <textPath href="#reticleTopArc" startOffset="50%" textAnchor="middle">
            {arcLabel}
          </textPath>
        </text>
      </svg>
    </div>
  );
}

function DrawerBody({
  stopId,
  selectedProjectIndex,
  projectTab,
  onSelectProject,
  onSetProjectTab,
}: {
  stopId: StopId;
  selectedProjectIndex: number;
  projectTab: ProjectTab;
  onSelectProject: (idx: number) => void;
  onSetProjectTab: (tab: ProjectTab) => void;
}) {
  if (stopId === 'projects') {
    const proj = PORTFOLIO.projects[selectedProjectIndex] ?? PORTFOLIO.projects[0];
    return (
      <div className="space-y-3">
        <div>
          <h3 className="text-[19px] leading-tight font-semibold tracking-tight text-[#F7F1E5]">
            {proj.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-[#A4ACC0]">
            {proj.desc}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {([
            ['overview', 'Overview'],
            ['stack', 'Stack'],
            ['archive', `All (${PORTFOLIO.projects.length})`],
          ] as Array<[ProjectTab, string]>).map(([id, label]) => {
            const active = projectTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSetProjectTab(id)}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                  active
                    ? 'border border-[#E8CA8A]/45 bg-[#E8CA8A]/14 text-[#F0D598]'
                    : 'border border-transparent text-[#8E97AD] hover:text-[#F5EFE4]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {projectTab === 'overview' && (
          <>
            <div className="grid grid-cols-2 gap-x-4 gap-y-3 py-0.5">
              {PORTFOLIO.metrics.map((m) => (
                <div key={m.label}>
                  <p className="font-display text-[24px] leading-none text-[#F6EFE3]">
                    {m.value}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#8E96AA]">{m.label}</p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-[#2E364B] bg-[#1E2538]/72 p-3">
              <p className="text-[12px] leading-relaxed text-[#C4CAD8]">{proj.desc}</p>
              {proj.highlight && (
                <p className="font-mono-tech mt-1.5 text-[10px] tracking-wider text-[#EBD29A] uppercase">
                  {proj.highlight}
                </p>
              )}
              <p className="font-mono-tech mt-2 border-t border-[#2E364B] pt-2 text-[10px] text-[#8C95A8]">
                {proj.stack.join(' · ')}
              </p>
            </div>
          </>
        )}

        {projectTab === 'stack' && (
          <div className="space-y-2.5">
            <div className="rounded-xl border border-[#2E364B] bg-[#1E2538]/72 p-3">
              <p className="font-mono-tech mb-2 text-[10px] tracking-[0.14em] text-[#EBD29A] uppercase">
                Technologies Used
              </p>
              <div className="flex flex-wrap gap-1.5">
                {proj.stack.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono-tech rounded-full border border-[#3C4359] bg-[#151B2E] px-2.5 py-0.5 text-[10px] text-[#F5EFE4]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
            {proj.highlight && (
              <div className="rounded-xl border border-[#2E364B] bg-[#1E2538]/72 p-3 text-[12px] text-[#C4CAD8]">
                <span className="font-mono-tech mr-2 text-[10px] tracking-wider text-[#EBD29A] uppercase">
                  Outcome
                </span>
                {proj.highlight}
              </div>
            )}
          </div>
        )}

        {projectTab === 'archive' && (
          <div className="divide-y divide-[#2A3144]">
            {PORTFOLIO.projects.map((item, idx) => {
              const selected = idx === selectedProjectIndex;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => {
                    onSelectProject(idx);
                    onSetProjectTab('overview');
                  }}
                  className="flex w-full cursor-pointer items-start justify-between gap-2 py-2 text-left transition-colors first:pt-0 hover:text-[#EBD29A]"
                >
                  <div className="min-w-0">
                    <p
                      className={`truncate text-[12px] font-medium ${
                        selected ? 'text-[#EBD29A]' : 'text-[#F5EFE4]'
                      }`}
                    >
                      {selected ? '✦ ' : ''}
                      {item.name}
                    </p>
                    <p className="font-mono-tech truncate text-[10px] text-[#8E96AA]">
                      {item.highlight ?? item.stack.slice(0, 2).join(' · ')}
                    </p>
                  </div>
                  <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8E96AA]" />
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  if (stopId === 'home') {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <img
            src={PORTFOLIO.photo}
            alt={PORTFOLIO.name}
            className="h-12 w-12 rounded-2xl border border-[#E8CA8A]/35 object-cover object-top"
          />
          <div className="min-w-0">
            <h3 className="text-[16px] font-semibold text-[#F7F1E5]">{PORTFOLIO.name}</h3>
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
              <p className="font-display text-[24px] leading-none text-[#F6EFE3]">{m.value}</p>
              <p className="mt-0.5 text-[10px] text-[#8E96AA]">{m.label}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-[#2E364B] bg-[#1E2538]/72 p-3">
          <p className="text-[12px] leading-relaxed text-[#C4CAD8]">{PORTFOLIO.tagline}</p>
          <p className="mt-2 border-t border-[#2E364B] pt-2 text-[11px] italic text-[#8E96AA]">
            {PORTFOLIO.quote}
          </p>
        </div>
      </div>
    );
  }

  if (stopId === 'about') {
    return (
      <div className="space-y-3">
        <div className="rounded-xl border border-[#2E364B] bg-[#1E2538]/72 p-3">
          <p className="text-[12px] leading-relaxed text-[#C4CAD8]">{PORTFOLIO.whoIAm}</p>
          <p className="font-mono-tech mt-2 border-t border-[#2E364B] pt-2 text-[10px] text-[#EBD29A]">
            {PORTFOLIO.status}
          </p>
        </div>
        <div className="space-y-1.5">
          <p className="font-mono-tech text-[10px] tracking-[0.14em] text-[#8E96AA] uppercase">
            Recent Dispatches
          </p>
          <div className="divide-y divide-[#2A3144]">
            {PORTFOLIO.dispatches.map((d) => (
              <a
                key={d.link}
                href={d.link}
                target="_blank"
                rel="noreferrer"
                className="block py-2 first:pt-0 hover:text-[#EBD29A]"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[11.5px] leading-snug text-[#C4CAD8]">{d.title}</p>
                  <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EBD29A]" />
                </div>
                <p className="font-mono-tech mt-1 text-[9.5px] text-[#8E96AA] uppercase">{d.date}</p>
              </a>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (stopId === 'education') {
    return (
      <div className="divide-y divide-[#2A3144]">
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

  if (stopId === 'experience') {
    return (
      <div className="space-y-2.5">
        {PORTFOLIO.experience.map((exp) => (
          <div
            key={`${exp.company}-${exp.role}`}
            className="rounded-xl border border-[#2E364B] bg-[#1E2538]/72 p-3"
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
            <p className="font-mono-tech mt-2 border-t border-[#2E364B] pt-1.5 text-[10px] text-[#8C95A8]">
              {exp.stack.join(' · ')}
            </p>
          </div>
        ))}
      </div>
    );
  }

  if (stopId === 'skills') {
    return (
      <div className="space-y-3">
        <div className="space-y-2 rounded-xl border border-[#2E364B] bg-[#1E2538]/72 p-3 text-[11px] text-[#C4CAD8]">
          <div>
            <p className="font-mono-tech mb-0.5 text-[9.5px] tracking-[0.14em] text-[#EBD29A] uppercase">
              Languages
            </p>
            <p>{PORTFOLIO.skills.languages.join(' · ')}</p>
          </div>
          <div className="border-t border-[#2E364B] pt-1.5">
            <p className="font-mono-tech mb-0.5 text-[9.5px] tracking-[0.14em] text-[#EBD29A] uppercase">
              Technologies
            </p>
            <p>{PORTFOLIO.skills.technologies.join(' · ')}</p>
          </div>
          <div className="border-t border-[#2E364B] pt-1.5">
            <p className="font-mono-tech mb-0.5 text-[9.5px] tracking-[0.14em] text-[#EBD29A] uppercase">
              Concepts
            </p>
            <p>{PORTFOLIO.skills.concepts.join(' · ')}</p>
          </div>
        </div>

        <div className="space-y-1">
          <p className="font-mono-tech text-[9.5px] tracking-[0.14em] text-[#8E96AA] uppercase">
            Certifications
          </p>
          {PORTFOLIO.certifications.map((cert) => (
            <p key={cert} className="flex items-center gap-2 text-[11.5px] text-[#C4CAD8]">
              <Award className="h-3 w-3 shrink-0 text-[#EBD29A]" />
              <span>{cert}</span>
            </p>
          ))}
        </div>

        <div className="divide-y divide-[#2A3144]">
          {PORTFOLIO.leadership.map((item) => (
            <div key={item.role} className="py-2 first:pt-0">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[12px] font-semibold text-[#F5EFE4]">{item.role}</p>
                <span className="font-mono-tech shrink-0 text-[9.5px] text-[#8E96AA]">
                  {item.duration}
                </span>
              </div>
              <p className="text-[10.5px] text-[#EBD29A]">{item.org}</p>
              <p className="mt-0.5 text-[11px] text-[#C4CAD8]">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="rounded-xl border border-[#2E364B] bg-[#1E2538]/72 p-3 text-[11.5px] leading-snug text-[#C4CAD8]">
        Open to software engineering internships, full-stack collaborations, and technical speaking opportunities.
      </div>
      <div className="divide-y divide-[#2A3144]">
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

export default function HudOverlay({
  activeIndex,
  isPanelOpen,
  telemetryEnabled,
  lockTarget,
  telemetry,
  selectedProjectIndex,
  onSelectStop,
  onSelectProject,
  onPrev,
  onNext,
  onClosePanel,
  onReopenPanel,
  onGoLanding,
  onResetCamera,
  onToggleTelemetry,
  onSetLockTarget,
  onSwitchEditorial,
}: HudOverlayProps) {
  const current = STOPS[activeIndex];
  const next = STOPS[(activeIndex + 1) % STOPS.length];
  const activeMeta = STOP_RAIL[activeIndex] ?? STOP_RAIL[0];
  const nextMeta = STOP_RAIL[(activeIndex + 1) % STOP_RAIL.length];
  const [sheetMode, setSheetMode] = useState<SheetMode>('compact');
  const [projectTab, setProjectTab] = useState<ProjectTab>('overview');

  useEffect(() => {
    if (isPanelOpen) setSheetMode('compact');
  }, [activeIndex, isPanelOpen]);

  const cycleSheetMode = () => {
    setSheetMode((prev) =>
      prev === 'compact' ? 'expanded' : prev === 'expanded' ? 'minimized' : 'compact'
    );
  };

  const handleCloseClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onClosePanel();
  };

  const activeProject =
    current.id === 'projects'
      ? PORTFOLIO.projects[selectedProjectIndex] ?? PORTFOLIO.projects[0]
      : null;
  const projectIsRepo = Boolean(activeProject?.link?.includes('github.com'));
  const showMobileDock = !isPanelOpen || sheetMode === 'minimized';

  const renderPrimaryCta = () => {
    if (activeProject?.link && !projectIsRepo) {
      return (
        <a
          href={activeProject.link}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#EBD29A] px-4 text-[12.5px] font-semibold text-[#151B2C] transition-colors hover:bg-[#F3DEAF]"
        >
          <span>Visit Live App</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      );
    }
    if (activeProject?.link && projectIsRepo) {
      return (
        <a
          href={activeProject.link}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#EBD29A] px-4 text-[12.5px] font-semibold text-[#151B2C] transition-colors hover:bg-[#F3DEAF]"
        >
          <span>View Source on GitHub</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      );
    }
    if (current.id === 'contact') {
      return (
        <a
          href={`mailto:${PORTFOLIO.contact.email}`}
          className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#EBD29A] px-4 text-[12.5px] font-semibold text-[#151B2C] transition-colors hover:bg-[#F3DEAF]"
        >
          <span>Send Email</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      );
    }
    return (
      <button
        type="button"
        onClick={onNext}
        className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#EBD29A] px-4 text-[12.5px] font-semibold text-[#151B2C] transition-colors hover:bg-[#F3DEAF]"
      >
        <span>Continue to {next.shortLabel}</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    );
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 text-[#F5EFE4]">
      {telemetryEnabled && (
        <BrassReticle
          telemetry={telemetry}
          activeMeta={activeMeta}
          isPanelOpen={isPanelOpen}
          lockTarget={lockTarget}
        />
      )}

      <div className="relative z-20 flex items-start justify-between gap-2 px-3 pt-[calc(0.65rem+env(safe-area-inset-top))] md:px-5">
        <div className="pointer-events-auto flex flex-col items-start gap-2">
          <div className={`inline-flex items-center rounded-full p-1 ${GLASS}`}>
            <button
              type="button"
              onClick={onGoLanding}
              title="Return to Intro"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E8CA8A]/25 bg-[#2A282B] px-2.5 py-1 text-[10px] font-semibold tracking-[0.08em] text-[#E8CA8A] uppercase md:px-3 md:text-[10.5px]"
            >
              <Sparkles className="h-3 w-3" />
              <span className="hidden sm:inline">3D Observatory</span>
              <span className="sm:hidden">3D</span>
            </button>
            <button
              type="button"
              onClick={onSwitchEditorial}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium tracking-[0.08em] text-[#9FA8BE] uppercase transition-colors hover:text-[#F5EFE4] md:px-3 md:text-[10.5px]"
            >
              <PenLine className="h-3 w-3" />
              <span className="hidden sm:inline">Editorial</span>
              <span className="sm:hidden">Read</span>
            </button>
          </div>

          <div className="hidden items-center gap-1.5 md:flex">
            <button
              type="button"
              onClick={onGoLanding}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-[#DCE1EC] transition-colors hover:border-[#E8CA8A]/45 hover:text-[#EBD29A] ${GLASS}`}
            >
              <Home className="h-3 w-3 text-[#EBD29A]" />
              <span>Intro</span>
            </button>
            <a
              href={PORTFOLIO.resume}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-[#DCE1EC] transition-colors hover:border-[#E8CA8A]/45 hover:text-[#EBD29A] ${GLASS}`}
            >
              <span>Résumé</span>
            </a>
          </div>
        </div>

        <div
          className={`pointer-events-auto relative hidden overflow-hidden rounded-2xl px-5 py-2 shadow-[0_12px_36px_rgba(4,7,18,0.65)] lg:block ${GLASS}`}
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E8CA8A]/45 to-transparent" />
          <p className="font-mono-tech text-center text-[10px] tracking-[0.12em] text-[#A3A8B9] uppercase">
            RA {formatRa(telemetry.az)} · DEC {formatDec(telemetry.alt)} · FOV {Math.round(telemetry.fov)}°
          </p>
          <div className="mt-1.5 flex items-center justify-center whitespace-nowrap">
            {STOP_RAIL.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <div key={item.num} className="flex items-center">
                  <button
                    type="button"
                    onClick={() => onSelectStop(idx)}
                    className={`font-mono-tech cursor-pointer text-[10.5px] tracking-[0.06em] uppercase transition-colors ${
                      isActive ? 'text-[#EBD095]' : 'text-[#8E96AA] hover:text-[#F5EFE4]'
                    }`}
                  >
                    {isActive ? `[${item.num} ${item.rail}]` : `${item.num} ${item.rail}`}
                  </button>
                  {idx < STOP_RAIL.length - 1 && (
                    <span className="mx-2 inline-block h-px w-4 bg-[#3A4054]" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <div className="flex items-center gap-1.5">
            <a
              href={PORTFOLIO.resume}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center rounded-full px-3 py-1.5 text-[11px] font-medium text-[#DCE1EC] md:hidden ${GLASS}`}
            >
              Résumé
            </a>
            <button
              type="button"
              onClick={() => onSelectStop(6)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium text-[#DCE1EC] transition-colors hover:border-[#E8CA8A]/45 hover:text-[#EBD29A] md:px-4 md:text-xs ${GLASS}`}
            >
              <Radio className="h-3 w-3 text-[#EBD29A]" />
              <span>Contact</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleTelemetry}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition-colors md:px-3.5 ${GLASS} ${
              telemetryEnabled ? 'border-[#E8CA8A]/45 text-[#F5EFE4]' : 'text-[#8E96AA]'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                telemetryEnabled ? 'bg-[#EBD29A] shadow-[0_0_8px_#EBD29A]' : 'bg-[#5A6278]'
              }`}
            />
            <span>Telemetry Mode</span>
          </button>
        </div>
      </div>

      <div className="mt-2 flex justify-center px-3 lg:hidden">
        <div
          className={`pointer-events-auto relative flex w-full max-w-[360px] items-center justify-between overflow-hidden rounded-2xl px-2 py-1.5 ${GLASS}`}
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E8CA8A]/45 to-transparent" />
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous stop"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#C4CAD8] hover:text-[#EBD29A]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-mono-tech text-[10.5px] tracking-[0.1em] text-[#EBD095] uppercase">
            [{activeMeta.num} {activeMeta.rail}]
          </span>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next stop"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#C4CAD8] hover:text-[#EBD29A]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <aside
        className={`fixed top-1/2 right-5 z-20 hidden max-h-[82dvh] w-[356px] -translate-y-1/2 flex-col overflow-hidden rounded-2xl p-4 shadow-[0_24px_80px_rgba(4,7,18,0.82)] transition-all duration-300 md:flex ${GLASS} ${
          isPanelOpen
            ? 'pointer-events-auto translate-x-0 opacity-100'
            : 'pointer-events-none translate-x-[114%] opacity-0'
        }`}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#2C3346] pb-2.5">
          <div className="min-w-0">
            <p className="font-mono-tech text-[9.5px] tracking-[0.14em] text-[#9EA6B9] uppercase">
              {activeMeta.eyebrow}
            </p>
            <h2 className="font-display mt-0.5 text-[26px] leading-tight text-[#F5EFE4]">
              {activeMeta.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCloseClick}
            aria-label="Close panel"
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#2F364A] bg-[#1E2538]/75 text-[#8E96AA] transition-colors hover:border-[#E8CA8A]/45 hover:text-[#F5EFE4]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto py-2.5 pr-1">
          <DrawerBody
            stopId={current.id}
            selectedProjectIndex={selectedProjectIndex}
            projectTab={projectTab}
            onSelectProject={onSelectProject}
            onSetProjectTab={setProjectTab}
          />
        </div>

        <div className="shrink-0 space-y-2 pt-2.5">
          {renderPrimaryCta()}
          {current.id === 'projects' && !projectIsRepo && (
            <button
              type="button"
              onClick={() =>
                onSelectProject((selectedProjectIndex + 1) % PORTFOLIO.projects.length)
              }
              className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#3C4359] bg-[#21283B] px-4 text-[12.5px] font-medium text-[#E9ECF4] transition-colors hover:border-[#E8CA8A]/45 hover:text-[#F5EFE4]"
            >
              <span>Next Project</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
          {current.id !== 'projects' && (
            <a
              href={PORTFOLIO.resume}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-[#3C4359] bg-[#21283B] px-4 text-[12.5px] font-medium text-[#E9ECF4] transition-colors hover:border-[#E8CA8A]/45 hover:text-[#F5EFE4]"
            >
              <span>Open Résumé PDF</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
          <div className="flex items-center justify-between border-t border-[#2A3144] pt-2">
            {current.id === 'contact' ? (
              <>
                <button
                  type="button"
                  onClick={handleCloseClick}
                  className="cursor-pointer rounded-md border border-[#3C4359] bg-[#1E2538]/80 px-2.5 py-1 text-[11px] font-medium text-[#E9ECF4] transition-colors hover:border-[#E8CA8A]/45 hover:text-[#EBD29A]"
                >
                  Close Panel
                </button>
                <button
                  type="button"
                  onClick={() => onSelectStop(0)}
                  className="cursor-pointer text-[11px] text-[#9FA7BA] transition-colors hover:text-[#EBD29A]"
                >
                  Overview ↺
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleCloseClick}
                  className="cursor-pointer text-[11px] text-[#8E96AA] transition-colors hover:text-[#F5EFE4]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  className="cursor-pointer text-[11px] text-[#9FA7BA] transition-colors hover:text-[#EBD29A]"
                >
                  Continue to {nextMeta.dock} →
                </button>
              </>
            )}
          </div>
        </div>
      </aside>

      <section
        className={`fixed inset-x-0 z-20 flex flex-col overflow-hidden border-t border-[#E8CA8A]/28 bg-[#141B2D]/88 backdrop-blur-xl transition-all duration-300 md:hidden ${
          sheetMode === 'minimized'
            ? 'inset-x-3 bottom-[calc(4.8rem+env(safe-area-inset-bottom))] rounded-2xl border px-4 py-2'
            : `bottom-0 rounded-t-3xl px-4 pt-2 pb-[calc(0.75rem+env(safe-area-inset-bottom))] ${
                sheetMode === 'expanded' ? 'max-h-[70dvh]' : 'max-h-[43dvh]'
              }`
        } ${
          isPanelOpen
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-[115%] opacity-0'
        }`}
      >
        <button
          type="button"
          onClick={cycleSheetMode}
          aria-label="Cycle sheet height"
          className="mx-auto mb-1.5 flex w-16 shrink-0 cursor-pointer items-center justify-center py-0.5"
        >
          <span className="h-1 w-10 rounded-full bg-[#E8CA8A]/40" />
        </button>

        <div className="flex shrink-0 items-center justify-between gap-2 pb-2">
          <button
            type="button"
            onClick={cycleSheetMode}
            className="min-w-0 flex-1 cursor-pointer text-left"
          >
            <p className="font-mono-tech text-[9px] tracking-[0.14em] text-[#9EA6B9] uppercase">
              {activeMeta.eyebrow}
            </p>
            <h2 className="font-display truncate text-[22px] leading-tight text-[#F5EFE4]">
              {activeMeta.title}
            </h2>
          </button>
          <button
            type="button"
            onClick={handleCloseClick}
            aria-label="Close panel"
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#2F364A] bg-[#1E2538]/80 text-[#8E96AA]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {sheetMode !== 'minimized' && (
          <>
            <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto border-t border-[#2C3346] py-2.5">
              <DrawerBody
                stopId={current.id}
                selectedProjectIndex={selectedProjectIndex}
                projectTab={projectTab}
                onSelectProject={onSelectProject}
                onSetProjectTab={setProjectTab}
              />
            </div>

            <div className="flex shrink-0 items-center gap-2 border-t border-[#2A3144] pt-2.5">
              {current.id === 'contact' ? (
                <>
                  <button
                    type="button"
                    onClick={handleCloseClick}
                    className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center rounded-lg border border-[#3C4359] bg-[#21283B] px-3 text-[12px] font-medium text-[#E9ECF4]"
                  >
                    Close Panel
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectStop(0)}
                    className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#EBD29A] px-3.5 text-[12px] font-semibold text-[#151B2C]"
                  >
                    Overview ↺
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onNext}
                    className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#EBD29A] px-3 text-[12px] font-semibold text-[#151B2C]"
                  >
                    <span className="truncate">Continue to {nextMeta.dock}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseClick}
                    className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#3C4359] bg-[#21283B] px-3.5 text-[12px] font-medium text-[#E9ECF4]"
                  >
                    Close
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </section>

      <div
        className={`fixed inset-x-0 bottom-0 z-20 flex-col items-center pb-[env(safe-area-inset-bottom)] ${
          showMobileDock ? 'flex' : 'hidden md:flex'
        }`}
      >
        <div className="pointer-events-auto mb-2.5 flex items-center gap-2">
          {!isPanelOpen && (
            <button
              type="button"
              onClick={onReopenPanel}
              className={`cursor-pointer rounded-full px-3.5 py-1 text-[11px] font-medium text-[#EBD29A] transition-colors hover:border-[#E8CA8A]/60 hover:text-[#F5EFE4] ${GLASS}`}
            >
              Open {activeMeta.dock}
            </button>
          )}
          <div className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] ${GLASS}`}>
            <button
              type="button"
              onClick={() => onSetLockTarget(true)}
              className={`cursor-pointer transition-colors ${
                lockTarget ? 'font-medium text-[#F5EFE4]' : 'text-[#8E96AA] hover:text-[#C4CAD8]'
              }`}
            >
              Lock Target
            </button>
            <span className="text-[#4F566B]">·</span>
            <button
              type="button"
              onClick={() => onSetLockTarget(false)}
              className={`cursor-pointer transition-colors ${
                !lockTarget ? 'font-medium text-[#F5EFE4]' : 'text-[#8E96AA] hover:text-[#C4CAD8]'
              }`}
            >
              Orbit
            </button>
          </div>
        </div>

        <div className="pointer-events-auto relative flex w-full max-w-[680px] items-end justify-center">
          <svg
            viewBox="0 0 680 68"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[68px] w-full"
          >
            <path
              d="M 0,68 C 36,68 48,14 84,14 L 596,14 C 632,14 644,68 680,68 Z"
              fill="rgba(18, 24, 40, 0.88)"
              stroke="rgba(200, 173, 118, 0.35)"
              strokeWidth="1"
            />
          </svg>

          <nav className="no-scrollbar relative z-10 flex w-full max-w-[560px] items-stretch justify-between gap-0.5 overflow-x-auto px-4 pb-1 pt-3.5 md:px-6">
            {STOP_RAIL.map((item, idx) => {
              const Icon = DOCK_ICONS[idx];
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.num}
                  type="button"
                  onClick={() => onSelectStop(idx)}
                  className={`relative flex min-w-[54px] shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-t-lg px-1.5 py-2 transition-colors ${
                    isActive
                      ? 'bg-[#E8CA8A]/10 text-[#EED398]'
                      : 'text-[#8F98AE] hover:text-[#F5EFE4]'
                  }`}
                >
                  {isActive && (
                    <span className="absolute inset-x-1 top-0 h-[2px] rounded-full bg-[#EBD095]" />
                  )}
                  <Icon className="h-4 w-4" />
                  <span className="text-[9.5px] leading-none font-medium tracking-[0.02em]">
                    {item.dock}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={onResetCamera}
              className="relative flex min-w-[54px] shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-t-lg px-1.5 py-2 text-[#8F98AE] transition-colors hover:text-[#EBD29A]"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="text-[9.5px] leading-none font-medium tracking-[0.02em]">Reset</span>
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
}
