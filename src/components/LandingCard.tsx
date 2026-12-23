import { ArrowRight, Zap } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

export interface LandingCardProps {
  onBeginJourney: () => void;
  onExpress: () => void;
}

export default function LandingCard({ onBeginJourney, onExpress }: LandingCardProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-30 md:flex md:items-center md:justify-center md:p-6">
      <div className="no-scrollbar pointer-events-auto fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] max-h-[60dvh] overflow-y-auto rounded-3xl border border-[#F3E5AB]/20 bg-[#0F1A33]/78 p-5 shadow-[0_30px_90px_rgba(2,6,20,0.85)] ring-1 ring-inset ring-white/5 backdrop-blur-2xl md:static md:grid md:max-h-none md:w-full md:max-w-[680px] md:grid-cols-[240px_1fr] md:gap-7 md:overflow-visible md:p-6">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px rounded-t-3xl bg-gradient-to-r from-transparent via-[#F3E5AB]/45 to-transparent" />

        <div className="overflow-hidden rounded-2xl ring-1 ring-white/10">
          <img
            src={PORTFOLIO.photo}
            alt={PORTFOLIO.name}
            className="h-44 w-full object-cover object-top md:h-full md:min-h-[270px]"
          />
        </div>

        <div className="mt-4 flex flex-col justify-center md:mt-0">
          <h1 className="text-3xl leading-[1.02] font-extrabold tracking-tight text-[#F7E8C3] md:text-5xl">
            {PORTFOLIO.name}
          </h1>

          <p className="mt-2.5 line-clamp-2 text-[13px] leading-relaxed text-slate-300/90 md:mt-3 md:text-[14px]">
            {PORTFOLIO.tagline}
          </p>

          <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] font-medium text-[#F3E5AB]/90 md:mt-4">
            <a
              href={PORTFOLIO.resume}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-[#F3E5AB]/40 underline-offset-4 transition-colors hover:text-[#FFF8E7] hover:decoration-[#F3E5AB]"
            >
              Résumé
            </a>
            <a
              href={PORTFOLIO.contact.linkedin}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-[#F3E5AB]/40 underline-offset-4 transition-colors hover:text-[#FFF8E7] hover:decoration-[#F3E5AB]"
            >
              LinkedIn
            </a>
            <a
              href={PORTFOLIO.contact.github}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-[#F3E5AB]/40 underline-offset-4 transition-colors hover:text-[#FFF8E7] hover:decoration-[#F3E5AB]"
            >
              GitHub
            </a>
            <a
              href={`mailto:${PORTFOLIO.contact.email}`}
              className="underline decoration-[#F3E5AB]/40 underline-offset-4 transition-colors hover:text-[#FFF8E7] hover:decoration-[#F3E5AB]"
            >
              Email
            </a>
          </div>

          <div className="mt-4 flex flex-col gap-2.5 md:mt-6">
            <button
              type="button"
              onClick={onBeginJourney}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#F5E3B3] px-5 text-sm font-semibold text-[#0B1226] shadow-[0_10px_28px_rgba(243,229,171,0.2)] transition-all hover:-translate-y-0.5 hover:brightness-105 md:h-12"
            >
              <span>Begin Journey</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onExpress}
              className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 text-xs font-medium text-slate-200 transition-all hover:border-[#F3E5AB]/40 hover:bg-white/[0.08] md:h-11"
            >
              <Zap className="h-3.5 w-3.5 text-[#F3E5AB]" />
              <span>Express: 30-second version</span>
            </button>
          </div>

          <p className="mt-3 text-center font-mono text-[10px] tracking-[0.16em] text-slate-400/80 uppercase md:hidden">
            Drag to orbit · Pinch to zoom
          </p>
        </div>
      </div>
    </div>
  );
}
