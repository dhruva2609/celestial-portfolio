import { type MouseEvent, type ReactNode } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { GLASS, type STOP_RAIL } from './NavigationChrome';

export const CLOSE_BTN =
  'appearance-none bg-[#EBD29A] hover:bg-[#F3DEAF] text-[#151B2C] font-semibold rounded-lg h-9 px-3.5 text-[12.5px] inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0';
export const NEXT_BTN =
  'appearance-none bg-transparent border border-[#E8CA8A]/40 hover:border-[#EBD29A] hover:bg-[#E8CA8A]/10 text-[#F5EFE4] rounded-lg h-9 px-3.5 text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer';
export const HEADER_CLOSE_BTN =
  'appearance-none bg-transparent border border-[#3C4359]/70 text-[#C4CAD8] hover:text-[#F5EFE4] hover:border-[#E8CA8A]/45 hover:bg-white/5 rounded-lg w-8 h-8 flex items-center justify-center shrink-0 cursor-pointer transition-colors';

export type SheetMode = 'compact' | 'expanded' | 'minimized';

export interface DrawerShellProps {
  activeMeta: (typeof STOP_RAIL)[number];
  nextMeta: (typeof STOP_RAIL)[number];
  isContact: boolean;
  isPanelOpen: boolean;
  sheetMode: SheetMode;
  primaryCta: ReactNode;
  secondaryCta?: ReactNode;
  onCycleSheetMode: () => void;
  onClosePanel: () => void;
  onNext: () => void;
  onGoOverview: () => void;
  children: ReactNode;
}

export default function DrawerShell({
  activeMeta,
  nextMeta,
  isContact,
  isPanelOpen,
  sheetMode,
  primaryCta,
  secondaryCta,
  onCycleSheetMode,
  onClosePanel,
  onNext,
  onGoOverview,
  children,
}: DrawerShellProps) {
  const handleCloseClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onClosePanel();
  };

  return (
    <>
      <aside
        className={`fixed top-1/2 right-5 z-20 hidden max-h-[82dvh] w-[356px] -translate-y-1/2 flex-col overflow-hidden rounded-2xl p-4 shadow-[0_24px_80px_rgba(4,7,18,0.82)] transition-all duration-300 md:flex ${GLASS} ${
          isPanelOpen
            ? 'pointer-events-auto translate-x-0 opacity-100'
            : 'pointer-events-none translate-x-[114%] opacity-0'
        }`}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#2F364A] pb-2.5">
          <div className="min-w-0">
            <p className="font-mono-tech text-[9.5px] tracking-[0.14em] text-[#8E96AA] uppercase">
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
            className={HEADER_CLOSE_BTN}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto py-2.5 pr-0.5">
          {children}
        </div>

        <div className="shrink-0 space-y-2 pt-2.5">
          {primaryCta}
          {secondaryCta}
          <div className="flex items-center justify-between gap-2 border-t border-[#2F364A] pt-2.5">
            <button type="button" onClick={handleCloseClick} className={CLOSE_BTN}>
              <X className="h-3.5 w-3.5 text-[#151B2C]" />
              <span>Close Panel</span>
            </button>
            {isContact ? (
              <button type="button" onClick={onGoOverview} className={NEXT_BTN}>
                <span>Overview</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button type="button" onClick={onNext} className={NEXT_BTN}>
                <span>Next: {nextMeta.dock}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </aside>

      <section
        className={`fixed inset-x-0 z-20 flex flex-col overflow-hidden border-t border-[#E8CA8A]/25 bg-[#141B2D]/90 backdrop-blur-xl transition-all duration-300 md:hidden ${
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
          onClick={onCycleSheetMode}
          aria-label="Cycle sheet height"
          className="mx-auto mb-1.5 flex w-16 shrink-0 cursor-pointer appearance-none items-center justify-center bg-transparent py-0.5"
        >
          <span className="h-1 w-10 rounded-full bg-[#E8CA8A]/35" />
        </button>

        <div className="flex shrink-0 items-center justify-between gap-2 pb-2">
          <button
            type="button"
            onClick={onCycleSheetMode}
            className="min-w-0 flex-1 cursor-pointer appearance-none bg-transparent text-left"
          >
            <p className="font-mono-tech text-[9px] tracking-[0.14em] text-[#8E96AA] uppercase">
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
            className={HEADER_CLOSE_BTN}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {sheetMode !== 'minimized' && (
          <>
            <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto border-t border-[#2F364A] py-2.5 pr-0.5">
              {children}
            </div>

            <div className="flex shrink-0 items-center justify-between gap-2 border-t border-[#2F364A] pt-2.5">
              <button type="button" onClick={handleCloseClick} className={CLOSE_BTN}>
                <X className="h-3.5 w-3.5 text-[#151B2C]" />
                <span>Close Panel</span>
              </button>
              {isContact ? (
                <button type="button" onClick={onGoOverview} className={NEXT_BTN}>
                  <span>Overview</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button type="button" onClick={onNext} className={`${NEXT_BTN} min-w-0`}>
                  <span className="truncate">Next: {nextMeta.dock}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </button>
              )}
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[env(safe-area-inset-bottom)] bg-[#141B2D]" />
          </>
        )}
      </section>
    </>
  );
}
