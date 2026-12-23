import { useCallback, useEffect, useState } from 'react';
import Scene3D from './components/Scene3D';
import LandingCard from './components/LandingCard';
import HudOverlay from './components/HudOverlay';
import ExpressView from './components/ExpressView';
import { STOPS } from './data/portfolio';

type ViewMode = 'landing' | 'journey' | 'express';

export default function App() {
  const [mode, setMode] = useState<ViewMode>('landing');
  const [activeIndex, setActiveIndex] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [resetCount, setResetCount] = useState(0);

  const selectStop = useCallback((index: number) => {
    const normalized = ((index % STOPS.length) + STOPS.length) % STOPS.length;
    setActiveIndex(normalized);
    setDrawerOpen(true);
    setMode('journey');
  }, []);

  const goPrev = useCallback(() => {
    selectStop(activeIndex - 1);
  }, [activeIndex, selectStop]);

  const goNext = useCallback(() => {
    selectStop(activeIndex + 1);
  }, [activeIndex, selectStop]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (mode === 'express') {
        if (e.key === 'Escape') setMode('journey');
        return;
      }
      if (mode !== 'journey') return;
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'Escape') setDrawerOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, goNext, goPrev]);

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#18233A] font-sans text-[#F2F4F8] antialiased">
      <div className="h-full w-full">
        <Scene3D
          mode={mode === 'journey' ? 'journey' : 'landing'}
          activeIndex={activeIndex}
          drawerOpen={drawerOpen}
          resetCount={resetCount}
          onSelectStop={selectStop}
        />
      </div>

      {mode === 'landing' && (
        <LandingCard
          onBeginJourney={() => {
            setActiveIndex(0);
            setDrawerOpen(true);
            setMode('journey');
          }}
          onExpress={() => setMode('express')}
        />
      )}

      {mode === 'journey' && (
        <HudOverlay
          activeIndex={activeIndex}
          drawerOpen={drawerOpen}
          onSelectStop={selectStop}
          onPrev={goPrev}
          onNext={goNext}
          onCloseDrawer={() => setDrawerOpen(false)}
          onResetCamera={() => setResetCount((c) => c + 1)}
          onGoLanding={() => setMode('landing')}
          onExpress={() => setMode('express')}
        />
      )}

      {mode === 'express' && <ExpressView onBack={() => setMode('journey')} />}
    </div>
  );
}
