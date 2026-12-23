import { useState } from 'react';
import { PORTFOLIO } from '../../../data/portfolio';

type TabKey = 'skills' | 'leadership' | 'certs';

const SKILL_GROUPS = [
  { label: 'Languages', items: PORTFOLIO.skills.languages },
  { label: 'Technologies', items: PORTFOLIO.skills.technologies },
  { label: 'Concepts', items: PORTFOLIO.skills.concepts },
  { label: 'Soft Skills', items: PORTFOLIO.skills.soft },
].filter((g) => g.items.length > 0);

const TABS: Array<{ key: TabKey; label: string }> = [
  ...(SKILL_GROUPS.length > 0 ? [{ key: 'skills' as const, label: 'Skills' }] : []),
  ...(PORTFOLIO.leadership.length > 0 ? [{ key: 'leadership' as const, label: 'Leadership' }] : []),
  ...(PORTFOLIO.certifications.length > 0 ? [{ key: 'certs' as const, label: 'Certs' }] : []),
];

const CERT_ISSUERS = ['Oracle', 'NPTEL', 'Udemy', 'Cisco'];

function parseCert(raw: string): { title: string; issuer: string } {
  for (const issuer of CERT_ISSUERS) {
    if (raw.startsWith(`${issuer} `)) {
      return { title: raw.slice(issuer.length + 1), issuer };
    }
  }
  return { title: raw, issuer: '' };
}

export default function SkillsLeadershipPanel() {
  const [activeTab, setActiveTab] = useState<TabKey>(TABS[0]?.key ?? 'skills');

  return (
    <div className="flex flex-col gap-3">
      {TABS.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {TABS.map((tab) => {
            const active = tab.key === activeTab;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`cursor-pointer appearance-none rounded-full border px-3 py-1 text-[11px] transition-colors ${
                  active
                    ? 'border-[#E8CA8A]/50 bg-[#E8CA8A]/15 font-medium text-[#F3D89B]'
                    : 'border-[#2F364A] bg-transparent text-[#98A1B5] hover:text-[#F5EFE4]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {activeTab === 'skills' && (
        <div>
          {SKILL_GROUPS.map((group) => (
            <div
              key={group.label}
              className="border-b border-white/[0.07] py-3 first:pt-1 last:border-b-0 last:pb-1"
            >
              <p className="font-mono-tech mb-2 text-[10px] tracking-[0.14em] text-[#E8CA8A]/85 uppercase">
                {group.label}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="font-mono-tech rounded-md border border-[#2F364A] bg-[#1E2538]/75 px-2.5 py-1 text-[11px] text-[#DCE2EE]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'leadership' && (
        <div className="ml-1 space-y-4 border-l border-[#E8CA8A]/25 py-1 pl-4">
          {PORTFOLIO.leadership.map((item) => (
            <div key={`${item.role}-${item.org}`} className="relative">
              <div className="flex items-start gap-2">
                <span className="mt-1.5 -ml-[20.5px] h-2 w-2 shrink-0 rounded-full bg-[#EBD29A]" />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] leading-snug font-semibold text-[#F5EFE4]">
                    {item.role}
                  </p>
                  <p className="font-mono-tech mt-0.5 text-[10.5px] text-[#8E96AA]">
                    {item.org} · {item.duration}
                  </p>
                  <p className="mt-1 text-[12px] leading-relaxed text-[#C4CAD8]">
                    {item.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'certs' && (
        <div>
          {PORTFOLIO.certifications.map((cert) => {
            const { title, issuer } = parseCert(cert);
            return (
              <div
                key={cert}
                className="flex items-start justify-between gap-3 border-b border-white/[0.06] py-2.5 first:pt-1 last:border-b-0 last:pb-1"
              >
                <div className="flex min-w-0 items-start gap-2">
                  <span className="mt-0.5 shrink-0 text-[11px] leading-none text-[#EBD29A]">
                    ✦
                  </span>
                  <span className="text-[12px] leading-snug text-[#E6EBF5]">{title}</span>
                </div>
                {issuer && (
                  <span className="font-mono-tech shrink-0 text-[10px] text-[#8E96AA]">
                    {issuer}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
