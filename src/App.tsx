import { useCallback, useEffect, useRef, useState } from 'react';
import Scene3D, { type CameraTelemetry } from './components/Scene3D';
import LandingCard from './components/LandingCard';
import HudOverlay from './components/HudOverlay';
import ExpressView from './components/ExpressView';
import { STOPS } from './data/portfolio';

export default function App() {
  const [entered, setEntered] = useState(false);
  const [viewMode, setViewMode] = useState<'3d' | 'editorial'>('3d');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [resetCount, setResetCount] = useState(0);
  const [telemetryEnabled, setTelemetryEnabled] = useState(true);
  const [lockTarget, setLockTarget] = useState(true);
  const [selectedProjectIndex, setSelectedProjectIndex] = useState(0);
  const [telemetry, setTelemetry] = useState<CameraTelemetry>({
    az: '214.5',
    alt: '28.4',
    fov: 42,
  });
  const lastTelemetryRef = useRef<CameraTelemetry>({
    az: '214.5',
    alt: '28.4',
    fov: 42,
  });

  const selectStop = useCallback(
    (index: number) => {
      const normalized = ((index % STOPS.length) + STOPS.length) % STOPS.length;
      if (entered && viewMode === '3d' && normalized === activeIndex) {
        setIsPanelOpen((open) => !open);
        return;
      }
      setActiveIndex(normalized);
      setIsPanelOpen(true);
      setLockTarget(true);
      setViewMode('3d');
      setEntered(true);
    },
    [entered, viewMode, activeIndex]
  );

  const openStopForce = useCallback((index: number) => {
    const normalized = ((index % STOPS.length) + STOPS.length) % STOPS.length;
    setActiveIndex(normalized);
    setIsPanelOpen(true);
    setLockTarget(true);
    setViewMode('3d');
    setEntered(true);
  }, []);

  const goPrev = useCallback(() => {
    openStopForce(activeIndex - 1);
  }, [activeIndex, openStopForce]);

  const goNext = useCallback(() => {
    openStopForce(activeIndex + 1);
  }, [activeIndex, openStopForce]);

  const closePanel = useCallback(() => {
    setIsPanelOpen(false);
  }, []);

  const reopenPanel = useCallback(() => {
    setIsPanelOpen(true);
  }, []);

  const resetCamera = useCallback(() => {
    setLockTarget(false);
    setResetCount((c) => c + 1);
  }, []);

  const toggleTelemetry = useCallback(() => {
    setTelemetryEnabled((v) => !v);
  }, []);

  const switchEditorial = useCallback(() => {
    setViewMode('editorial');
  }, []);

  const goLanding = useCallback(() => {
    setEntered(false);
    setViewMode('3d');
  }, []);

  const handleTelemetry = useCallback((next: CameraTelemetry) => {
    const prev = lastTelemetryRef.current;
    if (prev.az === next.az && prev.alt === next.alt && prev.fov === next.fov) {
      return;
    }
    lastTelemetryRef.current = next;
    setTelemetry(next);
  }, []);

  const handleBeginJourney = useCallback(() => {
    setActiveIndex(0);
    setIsPanelOpen(true);
    setLockTarget(true);
    setViewMode('3d');
    setEntered(true);
  }, []);

  const handleOpenExpress = useCallback(() => {
    setEntered(true);
    setViewMode('editorial');
  }, []);

  const handleBackFromExpress = useCallback(() => {
    setEntered(true);
    setViewMode('3d');
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (viewMode === 'editorial') {
          e.stopPropagation();
          setViewMode('3d');
          return;
        }
        if (entered && isPanelOpen) {
          e.stopPropagation();
          setIsPanelOpen(false);
        }
        return;
      }
      if (!entered || viewMode !== '3d') return;
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [entered, viewMode, isPanelOpen, goNext, goPrev]);

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#11162E] font-sans text-[#F5EFE4] antialiased">
      <div className="h-full w-full">
        <Scene3D
          mode={entered && viewMode === '3d' ? 'journey' : 'landing'}
          activeIndex={activeIndex}
          isPanelOpen={isPanelOpen}
          resetCount={resetCount}
          lockTarget={lockTarget}
          selectedProjectIndex={selectedProjectIndex}
          onSelectStop={openStopForce}
          onDismissPanel={closePanel}
          onSelectProject={setSelectedProjectIndex}
          onTelemetry={handleTelemetry}
        />
      </div>

      {!entered && viewMode === '3d' && (
        <LandingCard
          onBeginJourney={handleBeginJourney}
          onExpress={handleOpenExpress}
        />
      )}

      {entered && viewMode === '3d' && (
        <HudOverlay
          activeIndex={activeIndex}
          isPanelOpen={isPanelOpen}
          telemetryEnabled={telemetryEnabled}
          lockTarget={lockTarget}
          telemetry={telemetry}
          selectedProjectIndex={selectedProjectIndex}
          onSelectStop={selectStop}
          onSelectProject={setSelectedProjectIndex}
          onPrev={goPrev}
          onNext={goNext}
          onClosePanel={closePanel}
          onReopenPanel={reopenPanel}
          onGoLanding={goLanding}
          onResetCamera={resetCamera}
          onToggleTelemetry={toggleTelemetry}
          onSetLockTarget={setLockTarget}
          onSwitchEditorial={switchEditorial}
        />
      )}

      {viewMode === 'editorial' && <ExpressView onBack={handleBackFromExpress} />}
    </div>
  );
}
