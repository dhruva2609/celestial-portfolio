import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { PORTFOLIO, STOPS, type StopId } from '../data/portfolio';
import type { CameraTelemetry } from './Scene3D';
import NavigationChrome, { STOP_RAIL } from './hud/NavigationChrome';
import DrawerShell, { NEXT_BTN, type SheetMode } from './hud/DrawerShell';
import AboutPanel from './hud/panels/AboutPanel';
import ProjectsPanel from './hud/panels/ProjectsPanel';
import SkillsLeadershipPanel from './hud/panels/SkillsLeadershipPanel';
import {
  ContactPanel,
  EducationPanel,
  ExperiencePanel,
  OverviewPanel,
} from './hud/panels/OtherPanels';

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

function ActivePanel({
  stopId,
  selectedProjectIndex,
  onSelectProject,
}: {
  stopId: StopId;
  selectedProjectIndex: number;
  onSelectProject: (idx: number) => void;
}) {
  switch (stopId) {
    case 'home':
      return <OverviewPanel />;
    case 'about':
      return <AboutPanel />;
    case 'education':
      return <EducationPanel />;
    case 'experience':
      return <ExperiencePanel />;
    case 'projects':
      return (
        <ProjectsPanel
          selectedProjectIndex={selectedProjectIndex}
          onSelectProject={onSelectProject}
        />
      );
    case 'skills':
      return <SkillsLeadershipPanel />;
    case 'contact':
      return <ContactPanel />;
  }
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

  useEffect(() => {
    if (isPanelOpen) setSheetMode('compact');
  }, [activeIndex, isPanelOpen]);

  const cycleSheetMode = () => {
    setSheetMode((prev) =>
      prev === 'compact' ? 'expanded' : prev === 'expanded' ? 'minimized' : 'compact'
    );
  };

  const activeProject =
    current.id === 'projects'
      ? PORTFOLIO.projects[selectedProjectIndex] ?? PORTFOLIO.projects[0]
      : null;
  const projectIsRepo = Boolean(activeProject?.link?.includes('github.com'));
  const projectHasLive = Boolean(activeProject?.link && !projectIsRepo);
  const showMobileDock = !isPanelOpen || sheetMode === 'minimized';

  const primaryCta = (() => {
    if (current.id === 'projects') {
      if (projectHasLive && activeProject?.link) {
        return (
          <a
            href={activeProject.link}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#EBD29A] px-3.5 text-[12.5px] font-semibold text-[#151B2C] shadow-sm transition-colors hover:bg-[#F3DEAF]"
          >
            <span>Visit Live App</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        );
      }
      if (projectIsRepo && activeProject?.link) {
        return (
          <a
            href={activeProject.link}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-[#2F364A] bg-[#1E2538]/75 px-3.5 text-[12.5px] font-medium text-[#F5EFE4] transition-colors hover:border-[#E8CA8A]/45 hover:text-[#EBD29A]"
          >
            <span>View Source</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        );
      }
      return null;
    }

    if (current.id === 'contact') {
      return (
        <a
          href={`mailto:${PORTFOLIO.contact.email}`}
          className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#EBD29A] px-3.5 text-[12.5px] font-semibold text-[#151B2C] shadow-sm transition-colors hover:bg-[#F3DEAF]"
        >
          <span>Send Email</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      );
    }

    return (
      <button type="button" onClick={onNext} className={`${NEXT_BTN} w-full`}>
        <span>Continue to {next.shortLabel}</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    );
  })();

  const secondaryCta =
    current.id === 'contact' ? (
      <a
        href={PORTFOLIO.resume}
        target="_blank"
        rel="noreferrer"
        className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-[#2F364A] bg-[#1E2538]/75 px-3.5 text-[12.5px] font-medium text-[#F5EFE4] transition-colors hover:border-[#E8CA8A]/45 hover:text-[#EBD29A]"
      >
        <span>Open Résumé PDF</span>
        <ArrowUpRight className="h-3.5 w-3.5" />
      </a>
    ) : null;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 text-[#F5EFE4]">
      <NavigationChrome
        activeIndex={activeIndex}
        activeMeta={activeMeta}
        isPanelOpen={isPanelOpen}
        showMobileDock={showMobileDock}
        telemetryEnabled={telemetryEnabled}
        lockTarget={lockTarget}
        telemetry={telemetry}
        onSelectStop={onSelectStop}
        onPrev={onPrev}
        onNext={onNext}
        onReopenPanel={onReopenPanel}
        onGoLanding={onGoLanding}
        onResetCamera={onResetCamera}
        onToggleTelemetry={onToggleTelemetry}
        onSetLockTarget={onSetLockTarget}
        onSwitchEditorial={onSwitchEditorial}
      />

      <DrawerShell
        activeMeta={activeMeta}
        nextMeta={nextMeta}
        isContact={current.id === 'contact'}
        isPanelOpen={isPanelOpen}
        sheetMode={sheetMode}
        primaryCta={primaryCta}
        secondaryCta={secondaryCta}
        onCycleSheetMode={cycleSheetMode}
        onClosePanel={onClosePanel}
        onNext={onNext}
        onGoOverview={() => onSelectStop(0)}
      >
        <ActivePanel
          stopId={current.id}
          selectedProjectIndex={selectedProjectIndex}
          onSelectProject={onSelectProject}
        />
      </DrawerShell>
    </div>
  );
}
