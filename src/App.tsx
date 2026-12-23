import { useCallback, useEffect, useState } from 'react';
import Scene3D, { type CameraTelemetry } from './components/Scene3D';
import LandingCard from './components/LandingCard';
import HudOverlay from './components/HudOverlay';
import ExpressView from './components/ExpressView';
import { STOPS } from './data/portfolio';

export default function App() {
  const [entered, setEntered] = useState(false);
  const [viewMode, setViewMode] = useState<'3d' | 'editorial'>('3d');
  const [activeIndex, setActiveIndex] = useState(4);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [resetCount, setResetCount] = useState(0);
  const [telemetryEnabled, setTelemetryEnabled] = useState(true);
  const [lockTarget, setLockTarget] = useState(true);
  const [selectedProjectIndex, setSelectedProjectIndex] = useState(0);
  const [telemetry, setTelemetry] = useState<CameraTelemetry>({
    az: 214.5,
    alt: 28.4,
    fov: 42,
  });

  const selectStop = useCallback((index: number) => {
    const normalized = ((index % STOPS.length) + STOPS.length) % STOPS.length;
    setActiveIndex(normalized);
    setDrawerOpen(true);
    setLockTarget(true);
    setViewMode('3d');
    setEntered(true);
  }, []);

  const goPrev = useCallback(() => {
    selectStop(activeIndex - 1);
  }, [activeIndex, selectStop]);

  const goNext = useCallback(() => {
    selectStop(activeIndex + 1);
  }, [activeIndex, selectStop]);

  const handleTelemetry = useCallback((next: CameraTelemetry) => {
    setTelemetry((prev) => {
      if (
        Math.abs(prev.az - next.az) < 0.25 &&
        Math.abs(prev.alt - next.alt) < 0.25 &&
        Math.abs(prev.fov - next.fov) < 0.25
      ) {
        return prev;
      }
      return next;
    });
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (viewMode === 'editorial') {
        if (e.key === 'Escape') setViewMode('3d');
        return;
      }
      if (!entered) return;
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'Escape') setDrawerOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [entered, viewMode, goNext, goPrev]);

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#0D1122] font-sans text-[#F5EFE4] antialiased">
      <div className="h-full w-full">
        <Scene3D
          mode={entered && viewMode === '3d' ? 'journey' : 'landing'}
          activeIndex={activeIndex}
          drawerOpen={drawerOpen}
          resetCount={resetCount}
          lockTarget={lockTarget}
          selectedProjectIndex={selectedProjectIndex}
          onSelectStop={selectStop}
          onSelectProject={setSelectedProjectIndex}
          onTelemetry={handleTelemetry}
        />
      </div>

      {!entered && viewMode === '3d' && (
        <LandingCard
          onBeginJourney={() => {
            setActiveIndex(4);
            setDrawerOpen(true);
            setLockTarget(true);
            setEntered(true);
          }}
          onExpress={() => {
            setEntered(true);
            setViewMode('editorial');
          }}
        />
      )}

      {entered && viewMode === '3d' && (
        <HudOverlay
          activeIndex={activeIndex}
          drawerOpen={drawerOpen}
          telemetryEnabled={telemetryEnabled}
          lockTarget={lockTarget}
          telemetry={telemetry}
          selectedProjectIndex={selectedProjectIndex}
          onSelectStop={selectStop}
          onSelectProject={setSelectedProjectIndex}
          onPrev={goPrev}
          onNext={goNext}
          onCloseDrawer={() => setDrawerOpen(false)}
          onResetCamera={() => {
            setLockTarget(false);
            setResetCount((c) => c + 1);
          }}
          onToggleTelemetry={() => setTelemetryEnabled((v) => !v)}
          onSetLockTarget={setLockTarget}
          onSwitchEditorial={() => setViewMode('editorial')}
        />
      )}

      {viewMode === 'editorial' && (
        <ExpressView
          onBack={() => {
            setEntered(true);
            setViewMode('3d');
          }}
        />
      )}
    </div>
  );
}
