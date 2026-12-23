import { PORTFOLIO } from '../../../data/portfolio';

function shortProjectLabel(name: string) {
  return name.replace(' Official Website', '');
}

export default function ProjectsPanel({
  selectedProjectIndex,
  onSelectProject,
}: {
  selectedProjectIndex: number;
  onSelectProject: (idx: number) => void;
}) {
  const proj = PORTFOLIO.projects[selectedProjectIndex] ?? PORTFOLIO.projects[0];
  const eyebrowTag = proj.highlight ?? proj.stack[0] ?? 'Project';

  return (
    <div className="space-y-3.5">
      <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto pb-0.5 md:flex-wrap md:overflow-visible">
        {PORTFOLIO.projects.map((item, idx) => {
          const active = idx === selectedProjectIndex;
          return (
            <button
              key={item.name}
              type="button"
              onClick={() => onSelectProject(idx)}
              className={`shrink-0 cursor-pointer appearance-none rounded-full border px-2.5 py-1 text-[10.5px] font-medium transition-colors ${
                active
                  ? 'border-[#E8CA8A]/55 bg-[#E8CA8A]/16 text-[#EBD29A]'
                  : 'border-[#2F364A] bg-[#1E2538]/75 text-[#8E96AA] hover:text-[#F5EFE4]'
              }`}
            >
              {shortProjectLabel(item.name)}
            </button>
          );
        })}
      </div>

      <div className="space-y-1.5">
        <p className="font-mono-tech text-[10px] tracking-[0.14em] text-[#E8CA8A]/85 uppercase">
          {eyebrowTag}
        </p>
        <h3 className="font-display text-2xl leading-tight text-[#F5EFE4] md:text-[26px]">
          {proj.name}
        </h3>
        <p className="text-[12px] leading-relaxed text-[#C4CAD8]">{proj.desc}</p>
      </div>

      {proj.highlight && (
        <div className="rounded-xl border border-[#2F364A] bg-[#1E2538]/75 px-3 py-2.5">
          <p className="font-mono-tech text-[9.5px] tracking-[0.14em] text-[#8E96AA] uppercase">
            Highlight
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-[12px] font-medium text-[#F5EFE4]">
            <span className="text-[#EBD29A]">✦</span>
            <span>{proj.highlight}</span>
          </p>
        </div>
      )}

      <div className="space-y-2">
        <p className="font-mono-tech text-[9.5px] tracking-[0.14em] text-[#8E96AA] uppercase">
          Tech Stack
        </p>
        <div className="flex flex-wrap gap-1.5">
          {proj.stack.map((tech) => (
            <span
              key={tech}
              className="font-mono-tech rounded-md border border-[#2F364A] bg-[#1E2538]/75 px-2 py-1 text-[10.5px] text-[#C4CAD8]"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
