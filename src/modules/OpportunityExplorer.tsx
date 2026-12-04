import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  ExternalLink,
  Info,
  Search,
} from 'lucide-react';
import { CAREER_REALMS, REALM_MAP } from '../data/careerWorldData';
import { OPPORTUNITIES_DATA } from '../data/opportunitiesData';
import type { CareerCategoryId, ExplorerJourneyState, OpportunityItem } from '../types/world';
import { isSafeHttpUrl } from '../utils/worldEngine';

interface OpportunityExplorerProps {
  state: ExplorerJourneyState;
  onToggleSaveOpportunity: (id: string) => void;
}

const OPPORTUNITY_TYPES: Array<'All' | OpportunityItem['type']> = [
  'All',
  'Internship',
  'Scholarship',
  'Competition',
  'Workshop',
  'Research',
  'Open Source',
  'Professional Development',
];

const BACKGROUNDS = [
  'All Backgrounds',
  'High School',
  'Undergraduate (Any Stream)',
  'STEM',
  'Pre-Med & Life Sciences',
  'Arts & Humanities',
  'Business & Commerce',
  'Law & Policy',
];

export function OpportunityExplorer({
  state,
  onToggleSaveOpportunity,
}: OpportunityExplorerProps) {
  const [typeFilter, setTypeFilter] = useState<'All' | OpportunityItem['type']>('All');
  const [realmFilter, setRealmFilter] = useState<'all' | CareerCategoryId>('all');
  const [backgroundFilter, setBackgroundFilter] = useState<string>('All Backgrounds');
  const [savedOnly, setSavedOnly] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OPPORTUNITIES_DATA.filter((item) => {
      if (savedOnly && !state.savedOpportunityIds.includes(item.id)) return false;
      if (typeFilter !== 'All' && item.type !== typeFilter) return false;
      if (realmFilter !== 'all' && !item.categories.includes(realmFilter)) return false;
      if (
        backgroundFilter !== 'All Backgrounds' &&
        !item.academicBackgrounds.includes(backgroundFilter)
      ) {
        return false;
      }
      if (q) {
        const hay = `${item.title} ${item.organization} ${item.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [typeFilter, realmFilter, backgroundFilter, savedOnly, state.savedOpportunityIds, query]);

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wide text-teal-300">
            Verified Opportunity & Scholarship Explorer
          </p>
          <h1 className="mt-1.5 font-['Outfit'] text-3xl font-bold text-white">
            Verified Programs, Scholarships & Learning Tracks
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Discover internships, scholarships, competitions, workshops, research programs, open-source initiatives, and courses tailored across academic streams.
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-slate-400">
          {state.savedOpportunityIds.length} bookmarked · {filtered.length} shown
        </span>
      </section>

      {/* Transparency Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100 sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
        <p>
          Verification Notice: Every entry links directly to an official public institution or established non-profit portal. Because application cycles, eligibility rules, and deadlines change annually—or may currently be closed—please verify active dates directly on each official link.
        </p>
      </div>

      {/* Filters */}
      <div className="space-y-3 rounded-2xl border border-slate-800 bg-[#111827]/90 p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search programs or organizations..."
              aria-label="Search opportunities"
              className="w-full rounded-xl border border-slate-700 bg-[#090D16] py-2 pr-3 pl-9 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
            />
          </div>

          <select
            value={realmFilter}
            onChange={(e) => setRealmFilter(e.target.value as 'all' | CareerCategoryId)}
            aria-label="Filter by career world"
            className="rounded-xl border border-slate-700 bg-[#090D16] px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
          >
            <option value="all">All Career Worlds</option>
            {CAREER_REALMS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <select
            value={backgroundFilter}
            onChange={(e) => setBackgroundFilter(e.target.value)}
            aria-label="Filter by academic background"
            className="rounded-xl border border-slate-700 bg-[#090D16] px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
          >
            {BACKGROUNDS.map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap gap-1.5">
            {OPPORTUNITY_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  typeFilter === t
                    ? 'bg-teal-400 text-slate-950'
                    : 'border border-slate-800 bg-[#090D16] text-slate-300 hover:border-slate-700'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setSavedOnly((v) => !v)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              savedOnly
                ? 'border-amber-400/60 bg-amber-500/15 text-amber-200'
                : 'border-slate-800 bg-[#090D16] text-slate-300 hover:border-slate-700'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${savedOnly ? 'fill-current' : ''}`} />
            <span>Bookmarked Only ({state.savedOpportunityIds.length})</span>
          </button>
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-[#111827]/60 p-8 text-center text-sm text-slate-400">
          No opportunities match these filters. Try clearing your search or switching filters.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            const saved = state.savedOpportunityIds.includes(item.id);
            const safe = isSafeHttpUrl(item.officialUrl);
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#111827]/95 p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-xs text-slate-400">
                      <span className="font-semibold text-teal-300">{item.type}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{item.organization}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleSaveOpportunity(item.id)}
                      aria-label={saved ? `Remove bookmark for ${item.title}` : `Bookmark ${item.title}`}
                      className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                        saved
                          ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                          : 'border-slate-700 bg-[#090D16] text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
                      <span>{saved ? 'Saved' : 'Save'}</span>
                    </button>
                  </div>

                  <h2 className="mt-2 font-['Outfit'] text-lg font-semibold text-white">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.description}</p>

                  <p className="mt-3 text-xs text-slate-400">
                    Worlds:{' '}
                    <span className="text-slate-200">
                      {item.categories.map((cid) => REALM_MAP[cid].shortName).join(' · ')}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Backgrounds:{' '}
                    <span className="text-slate-200">{item.academicBackgrounds.join(', ')}</span>
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
                  <span
                    className={`text-xs ${
                      item.verificationStatus === 'verified_official'
                        ? 'text-emerald-300'
                        : 'text-amber-300'
                    }`}
                  >
                    {item.statusNote}
                  </span>
                  {safe && (
                    <a
                      href={item.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-teal-400/15 px-3 py-1.5 text-xs font-semibold text-teal-200 transition-colors hover:bg-teal-400 hover:text-slate-950"
                    >
                      <span>Official Portal</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
