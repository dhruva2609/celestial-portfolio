import { ArrowRight, BookOpen } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';

export interface LandingCardProps {
  onBeginJourney: () => void;
  onExpress: () => void;
}

export default function LandingCard({ onBeginJourney, onExpress }: LandingCardProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-30 md:flex md:items-center md:justify-center md:p-6">
      <div className="no-scrollbar pointer-events-auto fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] max-h-[60dvh] overflow-y-auto rounded-3xl border border-[#E8CA8A]/25 bg-[#141B2D]/90 p-4 shadow-[0_30px_90px_rgba(4,7,18,0.86)] backdrop-blur-2xl sm:p-5 md:static md:grid md:max-h-none md:w-full md:max-w-[660px] md:grid-cols-[230px_1fr] md:gap-7 md:overflow-visible md:p-6">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px rounded-t-3xl bg-gradient-to-r from-transparent via-[#E8CA8A]/45 to-transparent" />

        <div className="overflow-hidden rounded-2xl border border-[#E8CA8A]/25 bg-[#141B2D]">
          <img
            src={PORTFOLIO.photo}
            alt={PORTFOLIO.name}
            className="h-36 w-full object-cover object-top sm:h-40 md:h-full md:min-h-[264px]"
          />
        </div>

        <div className="mt-4 flex flex-col justify-center md:mt-0">
          <p className="font-mono-tech text-[10px] tracking-[0.18em] text-[#EBD29A]/85 uppercase">
            {PORTFOLIO.title} · {PORTFOLIO.location}
          </p>

          <h1 className="font-display mt-1.5 text-[34px] leading-[1.02] tracking-tight text-[#F5EFE4] sm:text-[38px] md:text-[52px]">
            {PORTFOLIO.name}
          </h1>

          <p className="mt-2.5 line-clamp-2 text-[12.5px] leading-relaxed text-[#C4CAD8] sm:text-[13px] md:text-[13.5px]">
            {PORTFOLIO.tagline}
          </p>

          <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] font-medium text-[#EBD29A]/90">
            <a
              href={PORTFOLIO.resume}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-[#E8CA8A]/40 underline-offset-4 transition-colors hover:text-[#F5EFE4] hover:decoration-[#EBD29A]"
            >
              Résumé
            </a>
            <a
              href={PORTFOLIO.contact.linkedin}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-[#E8CA8A]/40 underline-offset-4 transition-colors hover:text-[#F5EFE4] hover:decoration-[#EBD29A]"
            >
              LinkedIn
            </a>
            <a
              href={PORTFOLIO.contact.github}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-[#E8CA8A]/40 underline-offset-4 transition-colors hover:text-[#F5EFE4] hover:decoration-[#EBD29A]"
            >
              GitHub
            </a>
            <a
              href={`mailto:${PORTFOLIO.contact.email}`}
              className="underline decoration-[#E8CA8A]/40 underline-offset-4 transition-colors hover:text-[#F5EFE4] hover:decoration-[#EBD29A]"
            >
              Email
            </a>
          </div>

          <div className="mt-4 flex flex-col gap-2.5 md:mt-5">
            <button
              type="button"
              onClick={onBeginJourney}
              className="inline-flex h-11 w-full cursor-pointer appearance-none items-center justify-center gap-2 rounded-full bg-[#EBD29A] px-5 text-[13px] font-semibold text-[#151B2C] transition-colors hover:bg-[#F3DEAF]"
            >
              <span>Enter Observatory</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onExpress}
              className="inline-flex h-10 w-full cursor-pointer appearance-none items-center justify-center gap-2 rounded-full border border-[#2F364A] bg-[#1E2538]/75 px-5 text-[12.5px] font-medium text-[#F5EFE4] transition-colors hover:border-[#E8CA8A]/45 hover:bg-[#1E2538]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#EBD29A]" />
              <span>Read Editorial Version</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
