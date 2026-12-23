import { useMemo } from 'react';
import {
  BookOpen,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Home,
  Mail,
  PenLine,
  Radio,
  RotateCcw,
  Sparkles,
  User,
  Wrench,
} from 'lucide-react';
import { PORTFOLIO } from '../../data/portfolio';
import type { CameraTelemetry } from '../Scene3D';

export const STOP_RAIL = [
  { num: '01', rail: 'HOME', dock: 'Overview', eyebrow: 'LEVEL 01 // OVERVIEW', title: 'Observatory Core', target: 'OVERVIEW' },
  { num: '02', rail: 'ABOUT', dock: 'About', eyebrow: 'LEVEL 02 // ABOUT ME', title: 'About Dhruva', target: 'ABOUT' },
  { num: '03', rail: 'EDUCATION', dock: 'Study', eyebrow: 'LEVEL 03 // ACADEMICS', title: 'Education', target: 'STUDY' },
  { num: '04', rail: 'EXPERIENCE', dock: 'Experience', eyebrow: 'LEVEL 04 // INTERNSHIPS', title: 'Experience', target: 'EXPERIENCE' },
  { num: '05', rail: 'PROJECTS', dock: 'Projects', eyebrow: 'LEVEL 05 // PROJECT ARCHIVE', title: 'The High Archive', target: 'PROJECTS' },
  { num: '06', rail: 'SKILLS', dock: 'Skills', eyebrow: 'LEVEL 06 // CAPABILITIES', title: 'Skills & Leadership', target: 'SKILLS' },
  { num: '07', rail: 'CONTACT', dock: 'Contact', eyebrow: 'LEVEL 07 // CHANNELS', title: 'Open Channels', target: 'CONTACT' },
];

export const GLASS = 'border border-[#E8CA8A]/25 bg-[#141B2D]/90 backdrop-blur-xl';

const DOCK_ICONS = [Home, User, BookOpen, Briefcase, FolderOpen, Wrench, Mail];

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

export interface NavigationChromeProps {
  activeIndex: number;
  activeMeta: (typeof STOP_RAIL)[number];
  isPanelOpen: boolean;
  showMobileDock: boolean;
  telemetryEnabled: boolean;
  lockTarget: boolean;
  telemetry: CameraTelemetry;
  onSelectStop: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onReopenPanel: () => void;
  onGoLanding: () => void;
  onResetCamera: () => void;
  onToggleTelemetry: () => void;
  onSetLockTarget: (lock: boolean) => void;
  onSwitchEditorial: () => void;
}

export default function NavigationChrome({
  activeIndex,
  activeMeta,
  isPanelOpen,
  showMobileDock,
  telemetryEnabled,
  lockTarget,
  telemetry,
  onSelectStop,
  onPrev,
  onNext,
  onReopenPanel,
  onGoLanding,
  onResetCamera,
  onToggleTelemetry,
  onSetLockTarget,
  onSwitchEditorial,
}: NavigationChromeProps) {
  return (
    <>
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
              className="inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-full border border-[#E8CA8A]/25 bg-[#1E2538]/75 px-2.5 py-1 text-[10px] font-semibold tracking-[0.08em] text-[#EBD29A] uppercase md:px-3 md:text-[10.5px]"
            >
              <Sparkles className="h-3 w-3" />
              <span className="hidden sm:inline">3D Observatory</span>
              <span className="sm:hidden">3D</span>
            </button>
            <button
              type="button"
              onClick={onSwitchEditorial}
              className="inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-full bg-transparent px-2.5 py-1 text-[10px] font-medium tracking-[0.08em] text-[#C4CAD8] uppercase transition-colors hover:text-[#F5EFE4] md:px-3 md:text-[10.5px]"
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
              className={`inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-[#C4CAD8] transition-colors hover:border-[#E8CA8A]/45 hover:text-[#EBD29A] ${GLASS}`}
            >
              <Home className="h-3 w-3 text-[#EBD29A]" />
              <span>Intro</span>
            </button>
            <a
              href={PORTFOLIO.resume}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-[#C4CAD8] transition-colors hover:border-[#E8CA8A]/45 hover:text-[#EBD29A] ${GLASS}`}
            >
              <span>Résumé</span>
            </a>
          </div>
        </div>

        <div
          className={`pointer-events-auto relative hidden overflow-hidden rounded-2xl px-5 py-2 shadow-[0_12px_36px_rgba(4,7,18,0.65)] lg:block ${GLASS}`}
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E8CA8A]/45 to-transparent" />
          <p className="font-mono-tech text-center text-[10px] tracking-[0.12em] text-[#8E96AA] uppercase">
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
                    className={`font-mono-tech cursor-pointer appearance-none bg-transparent text-[10.5px] tracking-[0.06em] uppercase transition-colors ${
                      isActive ? 'text-[#EBD29A]' : 'text-[#8E96AA] hover:text-[#F5EFE4]'
                    }`}
                  >
                    {isActive ? `[${item.num} ${item.rail}]` : `${item.num} ${item.rail}`}
                  </button>
                  {idx < STOP_RAIL.length - 1 && (
                    <span className="mx-2 inline-block h-px w-4 bg-[#2F364A]" />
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
              className={`inline-flex items-center rounded-full px-3 py-1.5 text-[11px] font-medium text-[#C4CAD8] md:hidden ${GLASS}`}
            >
              Résumé
            </a>
            <button
              type="button"
              onClick={() => onSelectStop(6)}
              className={`inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-medium text-[#C4CAD8] transition-colors hover:border-[#E8CA8A]/45 hover:text-[#EBD29A] md:px-4 md:text-xs ${GLASS}`}
            >
              <Radio className="h-3 w-3 text-[#EBD29A]" />
              <span>Contact</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleTelemetry}
            className={`inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition-colors md:px-3.5 ${GLASS} ${
              telemetryEnabled ? 'border-[#E8CA8A]/45 text-[#F5EFE4]' : 'text-[#8E96AA]'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                telemetryEnabled ? 'bg-[#EBD29A] shadow-[0_0_8px_#EBD29A]' : 'bg-[#8E96AA]/60'
              }`}
            />
            <span>Viewfinder Mode</span>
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
            className="flex h-7 w-7 cursor-pointer appearance-none items-center justify-center rounded-full bg-transparent text-[#C4CAD8] hover:text-[#EBD29A]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-mono-tech text-[10.5px] tracking-[0.1em] text-[#EBD29A] uppercase">
            [{activeMeta.num} {activeMeta.rail}]
          </span>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next stop"
            className="flex h-7 w-7 cursor-pointer appearance-none items-center justify-center rounded-full bg-transparent text-[#C4CAD8] hover:text-[#EBD29A]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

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
              className={`cursor-pointer appearance-none rounded-full px-3.5 py-1 text-[11px] font-medium text-[#EBD29A] transition-colors hover:border-[#E8CA8A]/60 hover:text-[#F5EFE4] ${GLASS}`}
            >
              Open {activeMeta.dock}
            </button>
          )}
          <div className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] ${GLASS}`}>
            <button
              type="button"
              onClick={() => onSetLockTarget(true)}
              className={`cursor-pointer appearance-none bg-transparent transition-colors ${
                lockTarget ? 'font-medium text-[#F5EFE4]' : 'text-[#8E96AA] hover:text-[#C4CAD8]'
              }`}
            >
              Lock Target
            </button>
            <span className="text-[#2F364A]">·</span>
            <button
              type="button"
              onClick={() => onSetLockTarget(false)}
              className={`cursor-pointer appearance-none bg-transparent transition-colors ${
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
              fill="rgba(20, 27, 45, 0.9)"
              stroke="rgba(232, 202, 138, 0.25)"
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
                  className={`relative flex min-w-[54px] shrink-0 cursor-pointer appearance-none flex-col items-center justify-center gap-1 rounded-t-lg px-1.5 py-2 transition-colors ${
                    isActive
                      ? 'bg-[#E8CA8A]/10 text-[#EBD29A]'
                      : 'bg-transparent text-[#8E96AA] hover:text-[#F5EFE4]'
                  }`}
                >
                  {isActive && (
                    <span className="absolute inset-x-1 top-0 h-[2px] rounded-full bg-[#EBD29A]" />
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
              className="relative flex min-w-[54px] shrink-0 cursor-pointer appearance-none flex-col items-center justify-center gap-1 rounded-t-lg bg-transparent px-1.5 py-2 text-[#8E96AA] transition-colors hover:text-[#EBD29A]"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="text-[9.5px] leading-none font-medium tracking-[0.02em]">Reset</span>
            </button>
          </nav>
        </div>
        <div className="pointer-events-none fixed inset-x-0 bottom-0 h-[env(safe-area-inset-bottom)] bg-[#0D1122]" />
      </div>
    </>
  );
}
