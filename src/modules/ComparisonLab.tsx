import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  GitCompare,
  Play,
  ShieldAlert,
} from 'lucide-react';
import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import {
  CAREER_MAP,
  CAREER_OPTIONS,
  CAREER_REALMS,
  REALM_MAP,
  SKILL_MAP,
} from '../data/careerWorldData';
import type { CareerCategoryId, ExplorerJourneyState } from '../types/world';
import { computeDemonstratedSkills, isSafeHttpUrl } from '../utils/worldEngine';

interface ComparisonLabProps {
  state: ExplorerJourneyState;
  initialCareerId: string | null;
  onClearInitialCareer: () => void;
  onStartExperience: (experienceId: string) => void;
}

const LINE_COLORS = ['#2DD4BF', '#F59E0B', '#38BDF8'];

export function ComparisonLab({
  state,
  initialCareerId,
  onClearInitialCareer,
  onStartExperience,
}: ComparisonLabProps) {
  const [realmFilter, setRealmFilter] = useState<'all' | CareerCategoryId>('all');
  const [selectedCareerIds, setSelectedCareerIds] = useState<string[]>(() => {
    if (initialCareerId && CAREER_MAP[initialCareerId]) {
      const peer =
        CAREER_OPTIONS.find((c) => c.id !== initialCareerId)?.id ?? 'career_ux_designer';
      return [initialCareerId, peer];
    }
    return ['career_physician', 'career_ux_designer', 'career_fin_analyst'];
  });

  useEffect(() => {
    if (initialCareerId && CAREER_MAP[initialCareerId]) {
      setSelectedCareerIds((prev) => {
        if (prev.includes(initialCareerId)) return prev;
        return [initialCareerId, ...prev.slice(0, 2)];
      });
      onClearInitialCareer();
    }
  }, [initialCareerId, onClearInitialCareer]);

  const skillSummaries = useMemo(() => computeDemonstratedSkills(state), [state]);
  const skillScoreMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of skillSummaries) map.set(s.skillId, s.demonstratedScore);
    return map;
  }, [skillSummaries]);

  const visibleOptions = useMemo(
    () =>
      CAREER_OPTIONS.filter((c) =>
        realmFilter === 'all' ? true : c.categoryId === realmFilter
      ),
    [realmFilter]
  );

  const toggleCareer = (careerId: string) => {
    setSelectedCareerIds((prev) => {
      if (prev.includes(careerId)) {
        if (prev.length <= 2) return prev;
        return prev.filter((id) => id !== careerId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), careerId];
      }
      return [...prev, careerId];
    });
  };

  const selectedCareers = selectedCareerIds
    .map((id) => CAREER_MAP[id])
    .filter(Boolean);

  const radarData = useMemo(() => {
    const unionSkills = Array.from(
      new Set(selectedCareers.flatMap((c) => c.skillsRequired))
    );
    return unionSkills.map((sid) => {
      const row: Record<string, string | number> = {
        skill: SKILL_MAP[sid].name,
        You: skillScoreMap.get(sid) ?? 0,
      };
      for (const career of selectedCareers) {
        const idx = career.skillsRequired.indexOf(sid);
        row[career.title] = idx === -1 ? 30 : idx === 0 ? 95 : idx === 1 ? 82 : 70;
      }
      return row;
    });
  }, [selectedCareers, skillScoreMap]);

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wide text-teal-300">
            Career Comparison Lab
          </p>
          <h1 className="mt-1.5 font-['Outfit'] text-3xl font-bold text-white">
            Compare Distinct Careers Side by Side
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Pick 2 or 3 roles across any world—from clinical medicine and architecture to finance and public policy—to compare daily work, environments, challenges, and starter activities without speculative salary claims.
          </p>
        </div>
        <span className="font-mono text-xs text-slate-400">
          Comparing {selectedCareers.length} roles (choose 2–3)
        </span>
      </section>

      {/* Filter by World + Role Picker */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setRealmFilter('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              realmFilter === 'all'
                ? 'bg-teal-400 text-slate-950'
                : 'border border-slate-800 bg-[#111827] text-slate-300 hover:border-slate-700'
            }`}
          >
            All 20 Careers
          </button>
          {CAREER_REALMS.map((realm) => (
            <button
              key={realm.id}
              type="button"
              onClick={() => setRealmFilter(realm.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                realmFilter === realm.id
                  ? 'bg-teal-400 text-slate-950'
                  : 'border border-slate-800 bg-[#111827] text-slate-300 hover:border-slate-700'
              }`}
            >
              {realm.shortName}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {visibleOptions.map((career) => {
            const idx = selectedCareerIds.indexOf(career.id);
            const active = idx !== -1;
            return (
              <button
                key={career.id}
                type="button"
                onClick={() => toggleCareer(career.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                  active
                    ? 'border-teal-400 bg-teal-400/12 text-white'
                    : 'border-slate-800 bg-[#111827] text-slate-300 hover:border-slate-700'
                }`}
              >
                {active && (
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: LINE_COLORS[idx] }}
                  />
                )}
                <span>{career.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Visual Radar Overlap */}
      <section className="grid gap-6 rounded-2xl border border-slate-800 bg-[#0F1624] p-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          <h2 className="flex items-center gap-2 font-['Outfit'] text-lg font-semibold text-white">
            <GitCompare className="h-4 w-4 text-teal-300" />
            Shared Skills & Your Experience Overlap
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Notice how very different careers often share core human capabilities—like analytical reasoning, empathy, or inquiry—alongside your demonstrated activity scores.
          </p>
          <div className="space-y-2 pt-2">
            {selectedCareers.map((career, idx) => (
              <div
                key={career.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#090D16] px-3.5 py-2.5 text-xs"
              >
                <span className="flex items-center gap-2 font-medium text-white">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: LINE_COLORS[idx] }}
                  />
                  {career.title}
                </span>
                <span className="text-slate-400">{REALM_MAP[career.categoryId].shortName}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="h-72 lg:col-span-7">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData}>
              <PolarGrid stroke="#1E293B" />
              <PolarAngleAxis dataKey="skill" tick={{ fill: '#CBD5E1', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#111827',
                  borderColor: '#334155',
                  color: '#F8FAFC',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              {selectedCareers.map((career, idx) => (
                <Radar
                  key={career.id}
                  name={career.title}
                  dataKey={career.title}
                  stroke={LINE_COLORS[idx]}
                  fill={LINE_COLORS[idx]}
                  fillOpacity={0.14}
                />
              ))}
              <Radar
                name="Your Demonstrated"
                dataKey="You"
                stroke="#FB7185"
                fill="#FB7185"
                fillOpacity={0.2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Side-by-Side 7-Dimension Comparison Cards */}
      <div
        className={`grid gap-5 ${
          selectedCareers.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
        }`}
      >
        {selectedCareers.map((career, idx) => (
          <article
            key={career.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#111827]/95 p-6"
          >
            <div className="space-y-5">
              <div className="border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: LINE_COLORS[idx] }}
                  />
                  <span>{REALM_MAP[career.categoryId].name}</span>
                </div>
                <h2 className="mt-1 font-['Outfit'] text-xl font-bold text-white">
                  {career.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">{career.summary}</p>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-400">What Professionals Do</h3>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-200">
                  {career.whatProfessionalsDo.map((act) => (
                    <li key={act} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-300" />
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-400">Skills Required</h3>
                <div className="mt-2 space-y-1.5">
                  {career.skillsRequired.map((sid) => {
                    const demo = skillScoreMap.get(sid) ?? 0;
                    return (
                      <div
                        key={sid}
                        className="flex items-center justify-between rounded-lg bg-[#090D16] px-3 py-1.5 text-xs"
                      >
                        <span className="text-slate-200">{SKILL_MAP[sid].name}</span>
                        <span className={`font-mono ${demo > 0 ? 'text-teal-300' : 'text-slate-500'}`}>
                          {demo > 0 ? `${demo}% demo` : 'Explore'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-400">Education & Preparation</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {career.educationAndPreparation}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-400">Typical Work Environments</h3>
                <p className="mt-1 text-xs text-slate-200">
                  {career.typicalWorkEnvironments.join(' · ')}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-400">Career Opportunities</h3>
                <p className="mt-1 text-xs text-slate-200">
                  {career.careerOpportunities.join(' · ')}
                </p>
              </div>

              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>Challenges & Responsibilities</span>
                </h3>
                <ul className="mt-1.5 space-y-1 text-xs text-slate-300">
                  {career.challengesAndResponsibilities.map((ch) => (
                    <li key={ch}>• {ch}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-400">Verified Learning Links</h3>
                <ul className="mt-1.5 space-y-1">
                  {career.verifiedResources
                    .filter((r) => isSafeHttpUrl(r.url))
                    .map((res) => (
                      <li key={res.url}>
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-teal-300 hover:underline"
                        >
                          <span>{res.title}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </li>
                    ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-800 pt-4">
              <button
                type="button"
                onClick={() => onStartExperience(career.experienceId)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-400/15 px-4 py-2.5 text-xs font-semibold text-teal-200 transition-colors hover:bg-teal-400 hover:text-slate-950"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Try Beginner Activity</span>
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
