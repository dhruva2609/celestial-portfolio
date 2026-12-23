import { PORTFOLIO } from '../../../data/portfolio';

const ABOUT_HIGHLIGHTS = [
  {
    title: 'Full-Stack Engineering',
    desc: 'React, Node.js, Express & MongoDB platforms with encrypted workflows.',
  },
  {
    title: 'Technical Leadership',
    desc: 'Training & Placement Coordinator & Developer Head at BVM.',
  },
  {
    title: 'Applied ML & Mobile',
    desc: 'BoT-SORT CCTV tracking, live ML inference APIs & Flutter apps.',
  },
];

const ABOUT_TAGS = [
  'React.js',
  'Node.js',
  'Express',
  'MongoDB',
  'TypeScript',
  'Python',
  'Flutter',
  'REST APIs',
];

export default function AboutPanel() {
  const city = PORTFOLIO.location.split(',')[0]?.trim() ?? PORTFOLIO.location;
  const primaryEdu = PORTFOLIO.education[0];
  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-xl border border-[#E8CA8A]/25 bg-[#141B2D] shadow-[0_8px_28px_rgba(13,17,34,0.55)]">
        <img
          src="/Dhruva.jpg"
          alt={PORTFOLIO.name}
          className="h-44 w-full object-cover object-top md:h-48"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D1122]/85 via-transparent to-transparent" />
        <div className="absolute bottom-2.5 left-2.5 rounded-full border border-[#E8CA8A]/25 bg-[#141B2D]/90 px-2.5 py-0.5 text-[10.5px] font-medium text-[#F5EFE4] backdrop-blur-md">
          {PORTFOLIO.name} · {city}
        </div>
      </div>

      <div className="rounded-xl border border-[#2F364A] bg-[#1E2538]/75 p-3 text-[12px] leading-relaxed text-[#C4CAD8]">
        {primaryEdu && (
          <p className="mb-1.5 font-medium text-[#F5EFE4]">
            {primaryEdu.degree}, {primaryEdu.institution}
          </p>
        )}
        <p>{PORTFOLIO.whoIAm}</p>
      </div>

      <div className="space-y-2">
        <p className="font-mono-tech text-[9.5px] tracking-[0.14em] text-[#8E96AA] uppercase">
          Focus & Highlights
        </p>
        <div className="space-y-2">
          {ABOUT_HIGHLIGHTS.map((item) => (
            <div key={item.title} className="flex items-start gap-2">
              <span className="mt-0.5 text-[11px] leading-none text-[#EBD29A]">✦</span>
              <div className="min-w-0">
                <p className="text-[12px] font-semibold text-[#F5EFE4]">{item.title}</p>
                <p className="text-[11px] leading-snug text-[#8E96AA]">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 pt-0.5">
        {ABOUT_TAGS.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-[#2F364A] bg-[#1E2538]/75 px-2.5 py-0.5 text-[10.5px] text-[#C4CAD8]"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
