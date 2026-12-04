import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Compass,
  GitCompare,
  Heart,
  Info,
  Play,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  CAREER_MAP,
  CAREER_OPTIONS,
  CAREER_REALMS,
  REALM_MAP,
  SKILL_MAP,
} from '../data/careerWorldData';
import { CAREER_EXPERIENCES } from '../data/experiencesData';
import { requestPersonalizedRecommendations } from '../services/aiService';
import type {
  AIRecommendationsBundle,
  CareerCategoryId,
  DomainAccent,
  ExplorerJourneyState,
  WorldViewId,
} from '../types/world';
import {
  computeInterestSuggestions,
  PATHWAY_LABELS,
  QUALIFICATION_LABELS,
  simulateCareerScenario,
} from '../utils/worldEngine';

interface DiscoveryWorldProps {
  state: ExplorerJourneyState;
  onStartExperience: (experienceId: string) => void;
  onCompareCareer: (careerId: string) => void;
  onToggleExploreRealm: (categoryId: CareerCategoryId) => void;
  onToggleInterest: (categoryId: CareerCategoryId) => void;
  onSaveRecommendations: (bundle: AIRecommendationsBundle) => void;
  onOpenSettings: () => void;
  onNavigate: (view: WorldViewId) => void;
}

const ACCENT_PALETTE: Record<
  DomainAccent,
  { hex: string; fillSoft: string; text: string; border: string }
> = {
  teal: {
    hex: '#2DD4BF',
    fillSoft: 'rgba(45, 212, 191, 0.16)',
    text: 'text-teal-300',
    border: 'border-teal-400/45',
  },
  amber: {
    hex: '#F59E0B',
    fillSoft: 'rgba(245, 158, 11, 0.16)',
    text: 'text-amber-300',
    border: 'border-amber-400/45',
  },
  sky: {
    hex: '#38BDF8',
    fillSoft: 'rgba(56, 189, 248, 0.16)',
    text: 'text-sky-300',
    border: 'border-sky-400/45',
  },
  rose: {
    hex: '#FB7185',
    fillSoft: 'rgba(251, 113, 133, 0.16)',
    text: 'text-rose-300',
    border: 'border-rose-400/45',
  },
  indigo: {
    hex: '#818CF8',
    fillSoft: 'rgba(129, 140, 248, 0.18)',
    text: 'text-indigo-300',
    border: 'border-indigo-400/45',
  },
};

export function DiscoveryWorld({
  state,
  onStartExperience,
  onCompareCareer,
  onToggleExploreRealm,
  onToggleInterest,
  onSaveRecommendations,
  onOpenSettings,
  onNavigate,
}: DiscoveryWorldProps) {
  const [selectedRealmId, setSelectedRealmId] = useState<CareerCategoryId>('medicine_healthcare');
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [aiErrorNotice, setAiErrorNotice] = useState<string | null>(null);

  const activeRealm = REALM_MAP[selectedRealmId];
  const activeColors = ACCENT_PALETTE[activeRealm.accent];

  const careersInRealm = useMemo(
    () => CAREER_OPTIONS.filter((c) => c.categoryId === activeRealm.id),
    [activeRealm.id]
  );

  const featuredExp = useMemo(
    () =>
      CAREER_EXPERIENCES.find((e) => e.id === activeRealm.featuredExperienceId) ??
      CAREER_EXPERIENCES[0],
    [activeRealm.featuredExperienceId]
  );

  const completedExpIds = useMemo(
    () => new Set(state.completedExperiences.map((r) => r.experienceId)),
    [state.completedExperiences]
  );

  const suggestions = useMemo(() => computeInterestSuggestions(state), [state]);

  const activeScenario = useMemo(
    () =>
      simulateCareerScenario({
        careerId: state.targetCareerId,
        qualificationLevel: state.qualificationLevel,
        weeklyStudyHours: state.weeklyStudyHours,
        learningPathway: state.activeLearningPathway,
        state,
      }),
    [state]
  );

  const completedStepCount = useMemo(
    () =>
      activeScenario.roadmapSteps.filter((step) =>
        state.completedRoadmapStepIds.includes(step.id)
      ).length,
    [activeScenario.roadmapSteps, state.completedRoadmapStepIds]
  );

  // Deduplicate cross-realm pathways
  const bridges = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ a: CareerCategoryId; b: CareerCategoryId }> = [];
    for (const realm of CAREER_REALMS) {
      for (const target of realm.connectedRealms) {
        const key = [realm.id, target].sort().join('--');
        if (!seen.has(key)) {
          seen.add(key);
          list.push({ a: realm.id, b: target });
        }
      }
    }
    return list;
  }, []);

  const isRealmExplored =
    state.exploredCategories.includes(activeRealm.id) ||
    state.completedExperiences.some((r) => r.categoryId === activeRealm.id);
  const isRealmInterested = state.interestedCategories.includes(activeRealm.id);

  const profileUpdatedSinceAI = Boolean(
    state.aiRecommendations &&
      new Date(state.lastUpdatedAt).getTime() >
        new Date(state.aiRecommendations.generatedAt).getTime() + 1500
  );

  const handleGenerateRecommendations = async () => {
    if (isGeneratingAI) return;
    setIsGeneratingAI(true);
    setAiErrorNotice(null);
    const { bundle, errorNotice } = await requestPersonalizedRecommendations(state);
    onSaveRecommendations(bundle);
    if (errorNotice) {
      setAiErrorNotice(errorNotice);
    }
    setIsGeneratingAI(false);
  };

  return (
    <div className="space-y-10">
      {/* Discovery Hero Header */}
      <section className="space-y-5 border-b border-slate-800/80 pb-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-teal-300">
              Nexora — Discover Your Future
            </p>
            <h1 className="mt-2 font-['Outfit'] text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl">
              Explore Ten Career Worlds Before Choosing a Path
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
              Experience real work across medicine, design, finance, science, teaching, law, engineering, media, and entrepreneurship—grounded in personalized guidance and interactive What-If roadmaps.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-slate-700 bg-[#111827] px-4 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:text-white"
            >
              <SlidersHorizontal className="h-4 w-4 text-amber-300" />
              <span>Edit Goal & Study Time</span>
            </button>
            <button
              type="button"
              onClick={() => onStartExperience(featuredExp.id)}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-teal-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-300"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Try {activeRealm.shortName}</span>
            </button>
          </div>
        </div>

        {/* 3-Second Active Goal & Roadmap Context Bar */}
        <div className="grid gap-3 rounded-2xl border border-slate-800/90 bg-[#111827]/75 p-4 sm:grid-cols-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-slate-400">Active Career Goal</p>
            <p className="mt-0.5 truncate text-sm font-medium text-white">{state.careerGoal}</p>
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-slate-400">Stage & Weekly Study Pace</p>
            <p className="mt-0.5 truncate text-sm text-slate-200">
              {QUALIFICATION_LABELS[state.qualificationLevel]} ·{' '}
              <span className="font-mono font-semibold tabular-nums text-teal-300">
                {state.weeklyStudyHours} hrs/wk
              </span>
            </p>
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-slate-400">Active Roadmap</p>
              <p className="mt-0.5 truncate text-sm text-white">
                {CAREER_MAP[state.targetCareerId]?.title ?? activeScenario.careerTitle} ·{' '}
                <span className="font-mono tabular-nums text-amber-300">
                  {completedStepCount}/{activeScenario.roadmapSteps.length} steps
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('identity')}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-700 bg-[#090D16] px-2.5 py-1.5 text-xs font-medium text-teal-300 hover:border-teal-400/50"
            >
              <Target className="h-3.5 w-3.5" />
              <span>Roadmap</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Split: Interactive Discovery World Map + Realm Expedition Panel */}
      <div className="grid items-stretch gap-6 lg:grid-cols-12">
        {/* Interactive SVG Career World Map */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0F1624] p-4 sm:p-6 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-['Outfit'] text-lg font-semibold text-white">
                Interactive Career World Map
              </h2>
              <p className="text-xs text-slate-400">
                Select any career world to explore roles, connected fields, and interactive activities
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-slate-400">
              {state.exploredCategories.length}/10 realms explored · {completedExpIds.size}/10 activities done
            </span>
          </div>

          <div className="relative mx-auto w-full max-w-[960px]">
            <svg
              viewBox="0 0 1000 620"
              className="h-auto w-full select-none"
              role="img"
              aria-label="Interactive Career Discovery World Map showing 10 connected career fields"
            >
              <defs>
                <radialGradient id="compassWash" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.22" />
                  <stop offset="65%" stopColor="#F59E0B" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#090D16" stopOpacity="0" />
                </radialGradient>
              </defs>

              <circle cx={500} cy={310} r={240} fill="none" stroke="#1E293B" strokeDasharray="5 6" />
              <circle cx={500} cy={310} r={145} fill="none" stroke="#172033" />
              <circle cx={500} cy={310} r={130} fill="url(#compassWash)" />

              {bridges.map(({ a, b }) => {
                const ra = REALM_MAP[a];
                const rb = REALM_MAP[b];
                const touchesSelected = a === selectedRealmId || b === selectedRealmId;
                return (
                  <line
                    key={`${a}-${b}`}
                    x1={ra.mapX}
                    y1={ra.mapY}
                    x2={rb.mapX}
                    y2={rb.mapY}
                    stroke={touchesSelected ? activeColors.hex : '#1E293B'}
                    strokeOpacity={touchesSelected ? 0.65 : 0.55}
                    strokeWidth={touchesSelected ? 2 : 1.1}
                    strokeDasharray={touchesSelected ? undefined : '4 5'}
                  />
                );
              })}

              {CAREER_REALMS.map((realm) => {
                const selected = realm.id === selectedRealmId;
                const done = completedExpIds.has(realm.featuredExperienceId);
                return (
                  <line
                    key={`spoke-${realm.id}`}
                    x1={500}
                    y1={310}
                    x2={realm.mapX}
                    y2={realm.mapY}
                    stroke={selected ? ACCENT_PALETTE[realm.accent].hex : done ? '#2DD4BF' : '#1E293B'}
                    strokeOpacity={selected ? 0.75 : done ? 0.35 : 0.3}
                    strokeWidth={selected ? 2 : 1}
                  />
                );
              })}

              <g>
                <circle
                  cx={500}
                  cy={310}
                  r={52}
                  fill="#0B1220"
                  stroke="#2DD4BF"
                  strokeOpacity="0.6"
                  strokeWidth="2"
                />
                <text
                  x={500}
                  y={305}
                  textAnchor="middle"
                  className="fill-white font-['Outfit'] text-[13px] font-semibold"
                >
                  {state.name.split(' ')[0]}
                </text>
                <text
                  x={500}
                  y={323}
                  textAnchor="middle"
                  className="fill-teal-300 font-mono text-[10px]"
                >
                  NEXORA HUB
                </text>
              </g>

              {CAREER_REALMS.map((realm) => {
                const selected = realm.id === selectedRealmId;
                const col = ACCENT_PALETTE[realm.accent];
                const done = completedExpIds.has(realm.featuredExperienceId);
                const interested = state.interestedCategories.includes(realm.id);

                return (
                  <g
                    key={realm.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Explore ${realm.name}`}
                    onClick={() => setSelectedRealmId(realm.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedRealmId(realm.id);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    {selected && (
                      <circle
                        cx={realm.mapX}
                        cy={realm.mapY}
                        r={54}
                        fill="none"
                        stroke={col.hex}
                        strokeOpacity="0.45"
                        strokeWidth="2"
                      />
                    )}
                    <circle
                      cx={realm.mapX}
                      cy={realm.mapY}
                      r={44}
                      fill={selected ? col.fillSoft : '#111827'}
                      stroke={selected || done || interested ? col.hex : '#334155'}
                      strokeWidth={selected ? 2.5 : 1.5}
                    />
                    <text
                      x={realm.mapX}
                      y={realm.mapY - 2}
                      textAnchor="middle"
                      className="fill-white font-['Outfit'] text-[11px] font-semibold"
                    >
                      {realm.shortName}
                    </text>
                    <text
                      x={realm.mapX}
                      y={realm.mapY + 14}
                      textAnchor="middle"
                      className={`font-mono text-[10px] ${
                        done ? 'fill-teal-300' : interested ? 'fill-amber-300' : 'fill-slate-400'
                      }`}
                    >
                      {done ? 'Experienced' : interested ? 'Interested' : '2 roles'}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {CAREER_REALMS.map((realm) => {
              const selected = realm.id === selectedRealmId;
              const done = completedExpIds.has(realm.featuredExperienceId);
              return (
                <button
                  key={realm.id}
                  type="button"
                  onClick={() => setSelectedRealmId(realm.id)}
                  className={`rounded-xl border px-3 py-2 text-left transition-colors ${
                    selected
                      ? 'border-teal-400 bg-teal-400/12 text-white'
                      : 'border-slate-800 bg-[#090D16]/80 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="truncate text-xs font-medium">{realm.shortName}</div>
                  <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                    {done ? 'Done' : 'Explore'}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right Panel: Selected World Expedition Details */}
        <motion.aside
          key={activeRealm.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
          className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#111827]/95 p-6 lg:col-span-5"
        >
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Compass className={`h-3.5 w-3.5 ${activeColors.text}`} />
                  <span>Career World</span>
                  <span aria-hidden="true">·</span>
                  <span>{isRealmExplored ? 'Explored' : 'New Frontier'}</span>
                </div>
                <h2 className="mt-1 font-['Outfit'] text-2xl font-bold text-white">
                  {activeRealm.name}
                </h2>
                <p className={`mt-1 text-sm font-medium ${activeColors.text}`}>
                  {activeRealm.tagline}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggleInterest(activeRealm.id)}
                  title="Save or remove from your interests"
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    isRealmInterested
                      ? 'border-rose-400/50 bg-rose-500/15 text-rose-200'
                      : 'border-slate-700 bg-[#090D16] text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${isRealmInterested ? 'fill-current' : ''}`} />
                  <span>{isRealmInterested ? 'Interested' : 'Interest'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleExploreRealm(activeRealm.id)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    isRealmExplored
                      ? 'border-teal-400/50 bg-teal-400/12 text-teal-200'
                      : 'border-slate-700 bg-[#090D16] text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {isRealmExplored ? 'Explored' : 'Mark Explored'}
                </button>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-300">{activeRealm.description}</p>

            <div>
              <h3 className="text-xs font-semibold tracking-wide text-slate-400">
                Career Options Inside This World (Verified Reference Data)
              </h3>
              <div className="mt-2.5 space-y-3">
                {careersInRealm.map((career) => (
                  <div
                    key={career.id}
                    className="rounded-xl border border-slate-800 bg-[#090D16]/85 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-['Outfit'] text-sm font-semibold text-white">
                          {career.title}
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300">
                          {career.summary}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onCompareCareer(career.id)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-700 bg-[#111827] px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-teal-400/60 hover:text-teal-200"
                      >
                        <GitCompare className="h-3 w-3" />
                        <span>What-If</span>
                      </button>
                    </div>
                    <p className="mt-2 text-[11px] text-slate-400">
                      Key skills:{' '}
                      <span className="text-slate-200">
                        {career.skillsRequired.map((sid) => SKILL_MAP[sid].name).join(' · ')}
                      </span>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className={`rounded-xl border ${activeColors.border} bg-[#090D16] p-4`}>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-slate-200">Hands-On Role Experience</span>
                <span className="font-mono tabular-nums">{featuredExp.estimatedMinutes} min</span>
              </div>
              <h4 className="mt-1 font-['Outfit'] text-base font-semibold text-white">
                {featuredExp.title}
              </h4>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-300">
                {featuredExp.scenario}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-800 pt-5">
            <button
              type="button"
              onClick={() => onStartExperience(featuredExp.id)}
              className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-teal-400 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-300"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Experience {featuredExp.roleTitle}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('companion')}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-700 bg-[#090D16] px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-600 hover:text-white"
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              <span>Ask Companion</span>
            </button>
          </div>
        </motion.aside>
      </div>

      {/* Section 2: Structured 4-Part AI Career Recommendations */}
      <section className="space-y-5 border-t border-slate-800/80 pt-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wide text-teal-300">
              AI-Generated Guidance · Grounded in Your Profile
            </p>
            <h2 className="mt-1 font-['Outfit'] text-2xl font-bold text-white">
              Personalized 4-Part Career Recommendations
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">
              Adapts to your career goal, {QUALIFICATION_LABELS[state.qualificationLevel]} stage, {state.weeklyStudyHours} hrs/week availability, and completed activities—always explaining why it fits, skills needed, next steps, and honest trade-offs.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGenerateRecommendations}
            disabled={isGeneratingAI}
            className="inline-flex items-center gap-2 self-start whitespace-nowrap rounded-xl bg-teal-400 px-4 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-teal-300 disabled:opacity-60 sm:self-auto"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isGeneratingAI ? 'animate-spin' : ''}`} />
            <span>
              {isGeneratingAI
                ? 'Analyzing Your Profile...'
                : state.aiRecommendations
                  ? 'Refresh AI Guidance'
                  : 'Generate AI Guidance'}
            </span>
          </button>
        </div>

        {aiErrorNotice && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/35 bg-amber-500/10 p-3.5 text-xs text-amber-100">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <p>{aiErrorNotice}</p>
          </div>
        )}

        {profileUpdatedSinceAI && !isGeneratingAI && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-teal-400/30 bg-teal-400/8 px-4 py-2.5 text-xs text-teal-100">
            <span>
              Your interests, study pace, or completed experiences changed since your last AI check. Refresh to align guidance.
            </span>
            <button
              type="button"
              onClick={handleGenerateRecommendations}
              className="shrink-0 font-semibold text-teal-300 hover:underline"
            >
              Refresh Now
            </button>
          </div>
        )}

        {isGeneratingAI ? (
          <div className="grid gap-4 lg:grid-cols-3">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="animate-pulse space-y-3 rounded-2xl border border-slate-800 bg-[#111827] p-5"
              >
                <div className="h-4 w-32 rounded bg-slate-800" />
                <div className="h-6 w-48 rounded bg-slate-800" />
                <div className="h-16 w-full rounded bg-slate-800/70" />
                <div className="h-16 w-full rounded bg-slate-800/60" />
              </div>
            ))}
          </div>
        ) : state.aiRecommendations ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#0F1624] px-4 py-3 text-xs text-slate-300">
              <span>{state.aiRecommendations.summary}</span>
              <span className="shrink-0 font-mono text-[11px] text-amber-300">
                {state.aiRecommendations.generatedBy === 'gemini'
                  ? 'AI-Generated Guidance (Gemini)'
                  : 'Local Structured Guidance (Fallback)'}
              </span>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              {state.aiRecommendations.recommendations.map((rec) => (
                <article
                  key={rec.careerTitle}
                  className="flex flex-col justify-between rounded-2xl border border-teal-400/25 bg-[#101B29] p-5"
                >
                  <div className="space-y-3.5 text-xs leading-relaxed">
                    <div>
                      <span className="font-medium text-teal-300">{rec.categoryName}</span>
                      <h3 className="mt-1 font-['Outfit'] text-lg font-bold text-white">
                        {rec.careerTitle}
                      </h3>
                    </div>

                    <div>
                      <p className="font-semibold text-slate-200">1. Why Relevant to You</p>
                      <p className="mt-1 text-slate-300">{rec.whyRelevant}</p>
                    </div>

                    <div>
                      <p className="font-semibold text-slate-200">2. Required Skills & Qualifications</p>
                      <p className="mt-1 text-slate-300">{rec.requiredSkillsAndQualifications}</p>
                    </div>

                    <div>
                      <p className="font-semibold text-slate-200">3. Concrete Next Steps</p>
                      <ul className="mt-1 space-y-1 text-slate-300">
                        {rec.nextSteps.map((step) => (
                          <li key={step}>• {step}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-[#090D16] p-3">
                      <p className="font-semibold text-amber-300">
                        4. Challenges & Alternative Pathways
                      </p>
                      <p className="mt-1 text-slate-300">{rec.challengesAndAlternatives}</p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-2 border-t border-slate-800 pt-4">
                    {rec.experienceId ? (
                      <button
                        type="button"
                        onClick={() => onStartExperience(rec.experienceId!)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-teal-400/15 px-3 py-2 text-xs font-semibold text-teal-200 hover:bg-teal-400 hover:text-slate-950"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Try Experience</span>
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => onNavigate('compare')}
                      className="rounded-lg border border-slate-700 bg-[#090D16] px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-600"
                    >
                      Simulate What-If
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-dashed border-slate-800 bg-[#111827]/70 p-6 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-white">
                Ready for personalized AI recommendations tailored to {state.weeklyStudyHours} hrs/week?
              </p>
              <p className="text-xs text-slate-400">
                Click "Generate AI Guidance" to synthesize your goal, qualification level, explored worlds, and completed activities into 3 explained options—without speculative salaries or compatibility scores.
              </p>
            </div>
            <button
              type="button"
              onClick={handleGenerateRecommendations}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-teal-400/15 px-4 py-2 text-xs font-semibold text-teal-200 hover:bg-teal-400 hover:text-slate-950"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Generate Now</span>
            </button>
          </div>
        )}
      </section>

      {/* Section 3: Verified Activity-Driven Suggestions */}
      <section className="space-y-4 border-t border-slate-800/80 pt-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wide text-amber-300">
              Verified Reference Career Catalog
            </p>
            <h2 className="mt-1 font-['Outfit'] text-2xl font-bold text-white">
              Activity-Driven Career Frontiers
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Ranked deterministically from the experiences you enjoyed, skills you demonstrated, your career goal, and {PATHWAY_LABELS[state.activeLearningPathway]}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('experiences')}
            className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-teal-300 hover:text-teal-200"
          >
            <span>Browse all 10 interactive experiences</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {suggestions.map(({ career, reason }) => {
            const realm = REALM_MAP[career.categoryId];
            return (
              <article
                key={career.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#111827]/90 p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span className={ACCENT_PALETTE[realm.accent].text}>{realm.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>Reference Role</span>
                  </div>
                  <h3 className="mt-2 font-['Outfit'] text-lg font-semibold text-white">
                    {career.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{career.summary}</p>
                  <p className="mt-3 text-xs text-slate-400">
                    <span className="font-medium text-slate-200">Why surfaced: </span>
                    {reason}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-slate-800 pt-4">
                  <button
                    type="button"
                    onClick={() => onStartExperience(career.experienceId)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-teal-400/15 px-3 py-2 text-xs font-semibold text-teal-200 transition-colors hover:bg-teal-400 hover:text-slate-950"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Try Role Activity</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onCompareCareer(career.id)}
                    className="rounded-lg border border-slate-700 bg-[#090D16] px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-600"
                  >
                    What-If
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-[#0F1624] p-3.5 text-xs text-slate-400">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
          <p>
            Transparency Note: Nexora clearly separates live AI-generated guidance from verified career reference entries and interactive skill scores. All time estimates scale from your study budget and are exploratory planning guides, never job guarantees.
          </p>
        </div>
      </section>
    </div>
  );
}
