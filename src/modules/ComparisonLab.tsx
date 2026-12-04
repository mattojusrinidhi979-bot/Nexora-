import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  GitCompare,
  Play,
  ShieldAlert,
  Sliders,
  Sparkles,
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
import type {
  CareerCategoryId,
  ExplorerJourneyState,
  LearningPathway,
  QualificationLevel,
} from '../types/world';
import {
  computeDemonstratedSkills,
  isSafeHttpUrl,
  PATHWAY_LABELS,
  QUALIFICATION_LABELS,
  simulateCareerScenario,
} from '../utils/worldEngine';

interface ComparisonLabProps {
  state: ExplorerJourneyState;
  initialCareerId: string | null;
  onClearInitialCareer: () => void;
  onStartExperience: (experienceId: string) => void;
  onAdoptScenario: (scenario: {
    careerId: string;
    qualificationLevel: QualificationLevel;
    weeklyStudyHours: number;
    learningPathway: LearningPathway;
  }) => void;
}

interface ScenarioConfig {
  careerId: string;
  qualificationLevel: QualificationLevel;
  weeklyStudyHours: number;
  learningPathway: LearningPathway;
}

const LINE_COLORS = ['#2DD4BF', '#F59E0B', '#38BDF8'];

export function ComparisonLab({
  state,
  initialCareerId,
  onClearInitialCareer,
  onStartExperience,
  onAdoptScenario,
}: ComparisonLabProps) {
  const [labMode, setLabMode] = useState<'compare' | 'simulator'>('simulator');
  const [realmFilter, setRealmFilter] = useState<'all' | CareerCategoryId>('all');
  const [selectedCareerIds, setSelectedCareerIds] = useState<string[]>(() => {
    if (initialCareerId && CAREER_MAP[initialCareerId]) {
      const peer =
        CAREER_OPTIONS.find((c) => c.id !== initialCareerId)?.id ?? 'career_ux_designer';
      return [initialCareerId, peer];
    }
    return ['career_physician', 'career_ux_designer', 'career_fin_analyst'];
  });

  const [scenarioA, setScenarioA] = useState<ScenarioConfig>(() => ({
    careerId: initialCareerId && CAREER_MAP[initialCareerId] ? initialCareerId : state.targetCareerId,
    qualificationLevel: state.qualificationLevel,
    weeklyStudyHours: state.weeklyStudyHours,
    learningPathway: state.activeLearningPathway,
  }));

  const [scenarioB, setScenarioB] = useState<ScenarioConfig>(() => {
    const alternate =
      CAREER_OPTIONS.find((c) => c.id !== (initialCareerId || state.targetCareerId))?.id ??
      'career_public_health';
    return {
      careerId: alternate,
      qualificationLevel: state.qualificationLevel,
      weeklyStudyHours: Math.min(30, state.weeklyStudyHours + 4),
      learningPathway: 'structured_degree',
    };
  });

  const [adoptedSlot, setAdoptedSlot] = useState<'A' | 'B' | null>(null);

  useEffect(() => {
    if (initialCareerId && CAREER_MAP[initialCareerId]) {
      setSelectedCareerIds((prev) => {
        if (prev.includes(initialCareerId)) return prev;
        return [initialCareerId, ...prev.slice(0, 2)];
      });
      setScenarioA((prev) => ({ ...prev, careerId: initialCareerId }));
      setLabMode('simulator');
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

  const simResultA = useMemo(
    () => simulateCareerScenario({ ...scenarioA, state }),
    [scenarioA, state]
  );

  const simResultB = useMemo(
    () => simulateCareerScenario({ ...scenarioB, state }),
    [scenarioB, state]
  );

  const handleAdopt = (slot: 'A' | 'B', cfg: ScenarioConfig) => {
    onAdoptScenario(cfg);
    setAdoptedSlot(slot);
    setTimeout(() => setAdoptedSlot(null), 3000);
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wide text-teal-300">
            Career Comparison & What-If Lab
          </p>
          <h1 className="mt-1.5 font-['Outfit'] text-3xl font-bold text-white">
            Compare Careers & Simulate "What-If" Pathways
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Test how changing target roles, qualification stage, weekly study hours, or learning pathway reshapes your priority skills and timeline—or compare up to 3 careers side by side.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Comparison Lab mode"
          className="inline-flex shrink-0 rounded-xl border border-slate-800 bg-[#111827] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={labMode === 'simulator'}
            onClick={() => setLabMode('simulator')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              labMode === 'simulator'
                ? 'bg-teal-400 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>What-If Simulator</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={labMode === 'compare'}
            onClick={() => setLabMode('compare')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              labMode === 'compare'
                ? 'bg-teal-400 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <GitCompare className="h-3.5 w-3.5" />
            <span>Compare Roles (2–3)</span>
          </button>
        </div>
      </section>

      {labMode === 'simulator' ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-400/25 bg-[#101B29] px-5 py-4 text-xs text-slate-200">
            <div className="flex items-start gap-2.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
              <p>
                <strong>Interactive Career What-If Simulator:</strong> Adjust qualification level, weekly study hours (2–30 hrs/wk), and learning pathway on either card to preview real changes in skill focus, phased roadmap weeks, and trade-offs. Time projections are exploratory learning estimates, never placement guarantees.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setScenarioA({
                  careerId: state.targetCareerId,
                  qualificationLevel: state.qualificationLevel,
                  weeklyStudyHours: state.weeklyStudyHours,
                  learningPathway: state.activeLearningPathway,
                })
              }
              className="shrink-0 rounded-lg border border-slate-700 bg-[#090D16] px-3 py-1.5 font-medium text-teal-300 hover:border-teal-400/50"
            >
              Sync A with My Profile
            </button>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {(
              [
                {
                  slot: 'A' as const,
                  label: 'Scenario A',
                  accentText: 'text-teal-300',
                  dotColor: '#2DD4BF',
                  cfg: scenarioA,
                  setCfg: setScenarioA,
                  sim: simResultA,
                },
                {
                  slot: 'B' as const,
                  label: 'Scenario B',
                  accentText: 'text-amber-300',
                  dotColor: '#F59E0B',
                  cfg: scenarioB,
                  setCfg: setScenarioB,
                  sim: simResultB,
                },
              ] as const
            ).map(({ slot, label, accentText, dotColor, cfg, setCfg, sim }) => {
              const isAdopted =
                state.targetCareerId === cfg.careerId &&
                state.qualificationLevel === cfg.qualificationLevel &&
                state.weeklyStudyHours === cfg.weeklyStudyHours &&
                state.activeLearningPathway === cfg.learningPathway;

              return (
                <section
                  key={slot}
                  className="flex flex-col justify-between space-y-5 rounded-2xl border border-slate-800 bg-[#111827]/95 p-6"
                >
                  <div className="space-y-5">
                    {/* Scenario Header & Controls */}
                    <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-4">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ backgroundColor: dotColor }}
                        />
                        <h2 className="font-['Outfit'] text-xl font-bold text-white">{label}</h2>
                      </div>
                      <span className={`font-mono text-sm font-semibold tabular-nums ${accentText}`}>
                        ~{sim.totalEstimatedWeeks} weeks ({Math.max(1, Math.round(sim.totalEstimatedWeeks / 4.3))} mo)
                      </span>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`sim-career-${slot}`}
                          className="block text-[11px] font-medium text-slate-400"
                        >
                          Career Path
                        </label>
                        <select
                          id={`sim-career-${slot}`}
                          value={cfg.careerId}
                          onChange={(e) =>
                            setCfg((prev) => ({ ...prev, careerId: e.target.value }))
                          }
                          className="mt-1 w-full rounded-xl border border-slate-700 bg-[#090D16] px-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
                        >
                          {CAREER_OPTIONS.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.title} ({REALM_MAP[c.categoryId].shortName})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`sim-qual-${slot}`}
                          className="block text-[11px] font-medium text-slate-400"
                        >
                          Qualification Stage
                        </label>
                        <select
                          id={`sim-qual-${slot}`}
                          value={cfg.qualificationLevel}
                          onChange={(e) =>
                            setCfg((prev) => ({
                              ...prev,
                              qualificationLevel: e.target.value as QualificationLevel,
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-slate-700 bg-[#090D16] px-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
                        >
                          {(Object.keys(QUALIFICATION_LABELS) as QualificationLevel[]).map((q) => (
                            <option key={q} value={q}>
                              {QUALIFICATION_LABELS[q]}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`sim-pathway-${slot}`}
                          className="block text-[11px] font-medium text-slate-400"
                        >
                          Learning Pathway
                        </label>
                        <select
                          id={`sim-pathway-${slot}`}
                          value={cfg.learningPathway}
                          onChange={(e) =>
                            setCfg((prev) => ({
                              ...prev,
                              learningPathway: e.target.value as LearningPathway,
                            }))
                          }
                          className="mt-1 w-full rounded-xl border border-slate-700 bg-[#090D16] px-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
                        >
                          {(Object.keys(PATHWAY_LABELS) as LearningPathway[]).map((p) => (
                            <option key={p} value={p}>
                              {PATHWAY_LABELS[p]}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[11px]">
                          <label htmlFor={`sim-hours-${slot}`} className="font-medium text-slate-400">
                            Weekly Study Time
                          </label>
                          <span className="font-mono font-semibold tabular-nums text-white">
                            {cfg.weeklyStudyHours} hrs/wk
                          </span>
                        </div>
                        <input
                          id={`sim-hours-${slot}`}
                          type="range"
                          min={2}
                          max={30}
                          step={1}
                          value={cfg.weeklyStudyHours}
                          onChange={(e) =>
                            setCfg((prev) => ({
                              ...prev,
                              weeklyStudyHours: Number(e.target.value),
                            }))
                          }
                          className="mt-3 w-full accent-teal-400"
                        />
                      </div>
                    </div>

                    {/* Pathway Summary */}
                    <p className="rounded-xl border border-slate-800 bg-[#090D16] p-3.5 text-xs leading-relaxed text-slate-300">
                      {sim.pathwaySummary}
                    </p>

                    {/* Skill Fit Breakdown */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-slate-800 bg-[#090D16] p-3.5">
                        <p className="text-[11px] font-semibold text-emerald-300">
                          Demonstrated Skills Ready ({sim.demonstratedSkillsReady.length})
                        </p>
                        <p className="mt-1 text-xs text-slate-300">
                          {sim.demonstratedSkillsReady.length > 0
                            ? sim.demonstratedSkillsReady.map((id) => SKILL_MAP[id].name).join(' · ')
                            : 'No 50%+ demonstrated skill overlap yet'}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-800 bg-[#090D16] p-3.5">
                        <p className="text-[11px] font-semibold text-amber-300">
                          Priority Skills to Build ({sim.prioritySkillsToBuild.length})
                        </p>
                        <p className="mt-1 text-xs text-slate-300">
                          {sim.prioritySkillsToBuild.length > 0
                            ? sim.prioritySkillsToBuild.map((id) => SKILL_MAP[id].name).join(' · ')
                            : 'All core career skills demonstrated >=50%'}
                        </p>
                      </div>
                    </div>

                    {/* Phased Roadmap Preview */}
                    <div>
                      <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                        <Clock className="h-3.5 w-3.5 text-teal-300" />
                        <span>Time-Calibrated Learning Roadmap</span>
                      </h3>
                      <div className="mt-2 space-y-2">
                        {sim.roadmapSteps.map((step) => (
                          <div
                            key={step.id}
                            className="rounded-xl border border-slate-800 bg-[#090D16] p-3 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[11px] text-teal-300">
                                {step.phase}
                              </span>
                              <span className="font-mono text-[11px] tabular-nums text-slate-400">
                                ~{step.estimatedWeeks} wk
                              </span>
                            </div>
                            <p className="mt-1 font-semibold text-white">{step.title}</p>
                            <p className="mt-0.5 text-slate-400">{step.detail}</p>
                            {step.linkedExperienceId && (
                              <button
                                type="button"
                                onClick={() => onStartExperience(step.linkedExperienceId!)}
                                className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-teal-300 hover:underline"
                              >
                                <Play className="h-3 w-3 fill-current" />
                                <span>Launch Linked Experience</span>
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Next Steps & Honest Challenges */}
                    <div className="space-y-3 border-t border-slate-800 pt-4 text-xs">
                      <div>
                        <p className="font-semibold text-slate-200">Recommended Next Steps</p>
                        <ul className="mt-1 space-y-1 text-slate-300">
                          {sim.nextSteps.map((ns) => (
                            <li key={ns}>• {ns}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="flex items-center gap-1 font-semibold text-amber-300">
                          <ShieldAlert className="h-3.5 w-3.5" />
                          <span>Challenges & Alternative Pathways</span>
                        </p>
                        <ul className="mt-1 space-y-1 text-slate-400">
                          {sim.challengesAndAlternatives.map((ch) => (
                            <li key={ch}>• {ch}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Adopt Action */}
                  <div className="border-t border-slate-800 pt-4">
                    <button
                      type="button"
                      onClick={() => handleAdopt(slot, cfg)}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
                        isAdopted || adoptedSlot === slot
                          ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-400/40'
                          : 'bg-teal-400 text-slate-950 hover:bg-teal-300'
                      }`}
                    >
                      <Check className="h-4 w-4" />
                      <span>
                        {adoptedSlot === slot
                          ? 'Saved as Your Active Roadmap!'
                          : isAdopted
                            ? 'Currently Your Active Roadmap'
                            : `Adopt Scenario ${slot} as My Active Roadmap`}
                      </span>
                    </button>
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          {/* Filter by World + Role Picker */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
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
              <span className="font-mono text-xs text-slate-400">
                Comparing {selectedCareers.length} roles (choose 2–3)
              </span>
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

                <div className="mt-6 flex gap-2 border-t border-slate-800 pt-4">
                  <button
                    type="button"
                    onClick={() => onStartExperience(career.experienceId)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-400/15 px-4 py-2.5 text-xs font-semibold text-teal-200 transition-colors hover:bg-teal-400 hover:text-slate-950"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Try Activity</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setScenarioA((prev) => ({ ...prev, careerId: career.id }));
                      setLabMode('simulator');
                    }}
                    className="rounded-xl border border-slate-700 bg-[#090D16] px-3 py-2.5 text-xs font-medium text-slate-200 hover:border-teal-400/50"
                  >
                    Simulate
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
