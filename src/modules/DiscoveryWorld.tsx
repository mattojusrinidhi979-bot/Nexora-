import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Compass,
  GitCompare,
  Heart,
  Play,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  CAREER_OPTIONS,
  CAREER_REALMS,
  REALM_MAP,
  SKILL_MAP,
} from '../data/careerWorldData';
import { CAREER_EXPERIENCES } from '../data/experiencesData';
import type {
  CareerCategoryId,
  DomainAccent,
  ExplorerJourneyState,
  WorldViewId,
} from '../types/world';
import { computeInterestSuggestions } from '../utils/worldEngine';

interface DiscoveryWorldProps {
  state: ExplorerJourneyState;
  onStartExperience: (experienceId: string) => void;
  onCompareCareer: (careerId: string) => void;
  onToggleExploreRealm: (categoryId: CareerCategoryId) => void;
  onToggleInterest: (categoryId: CareerCategoryId) => void;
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
  onOpenSettings,
  onNavigate,
}: DiscoveryWorldProps) {
  const [selectedRealmId, setSelectedRealmId] = useState<CareerCategoryId>('medicine_healthcare');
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

  return (
    <div className="space-y-10">
      {/* Discovery Hero Header */}
      <section className="flex flex-col justify-between gap-6 border-b border-slate-800/80 pb-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-teal-300">
            CareerOS — Discover Your Future
          </p>
          <h1 className="mt-2 font-['Outfit'] text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl">
            Explore Ten Career Worlds Before Choosing a Path
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
            Step inside medicine, design, finance, science, teaching, law, engineering, media, and business through hands-on activities—discovering what genuinely sparks your curiosity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-slate-700 bg-[#111827] px-4 py-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:text-white"
          >
            <SlidersHorizontal className="h-4 w-4 text-amber-300" />
            <span>{state.name} · {state.academicBackground}</span>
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

              {/* Soft Map Grid & Orbit Guides */}
              <circle cx={500} cy={310} r={240} fill="none" stroke="#1E293B" strokeDasharray="5 6" />
              <circle cx={500} cy={310} r={145} fill="none" stroke="#172033" />
              <circle cx={500} cy={310} r={130} fill="url(#compassWash)" />

              {/* Cross-Realm Connections */}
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

              {/* Radial Spokes from Center Discovery Compass */}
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

              {/* Center Discovery Compass */}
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
                  DISCOVERY HUB
                </text>
              </g>

              {/* 10 Career Realm Nodes */}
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

          {/* Clean Accessible Realm Selector Grid */}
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

            {/* Multiple Career Options in This Category */}
            <div>
              <h3 className="text-xs font-semibold tracking-wide text-slate-400">
                Career Options Inside This World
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
                        <span>Compare</span>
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

            {/* Featured Interactive Experience */}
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

      {/* Section 2: Personal Interest Discovery Engine */}
      <section className="space-y-4 border-t border-slate-800/80 pt-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wide text-amber-300">
              Personal Interest Discovery
            </p>
            <h2 className="mt-1 font-['Outfit'] text-2xl font-bold text-white">
              Careers Worth Exploring Based on Your Activity
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Updates dynamically from the experiences you enjoy, skills you demonstrate, and realms you highlight—never locked to one choice.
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
                    <span>Suggested Frontier</span>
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
                    Compare
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
