import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Heart,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CAREER_REALMS, REALM_MAP, SKILL_MAP } from '../data/careerWorldData';
import { CAREER_EXPERIENCES } from '../data/experiencesData';
import { requestExperienceReflection } from '../services/aiService';
import type {
  CareerCategoryId,
  CareerExperience,
  CompletedExperienceRecord,
  EnjoymentRating,
  ExplorerJourneyState,
  WorldViewId,
} from '../types/world';
import { triggerMilestoneConfetti } from '../utils/confetti';
import { scoreExperienceAttempt } from '../utils/worldEngine';

interface ExperienceStudioProps {
  state: ExplorerJourneyState;
  initialExperienceId: string | null;
  onClearInitialExperience: () => void;
  onSaveRecord: (record: CompletedExperienceRecord) => void;
  onNavigate: (view: WorldViewId) => void;
}

export function ExperienceStudio({
  state,
  initialExperienceId,
  onClearInitialExperience,
  onSaveRecord,
  onNavigate,
}: ExperienceStudioProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | CareerCategoryId>('all');
  const [activeExpId, setActiveExpId] = useState<string | null>(initialExperienceId);

  // Interactive activity inputs
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedLines, setSelectedLines] = useState<number[]>([]);
  const [selectedOptionId, setSelectedOptionId] = useState<string>('');
  const [sliderValues, setSliderValues] = useState<Record<string, number>>({});
  const [allocations, setAllocations] = useState<Record<string, number>>({});
  const [sequenceOrder, setSequenceOrder] = useState<string[]>([]);
  const [enjoyment, setEnjoyment] = useState<EnjoymentRating>('curious');
  const [reflectionNote, setReflectionNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultRecord, setResultRecord] = useState<CompletedExperienceRecord | null>(null);
  const [reflectionNotice, setReflectionNotice] = useState<string | null>(null);

  useEffect(() => {
    if (initialExperienceId) {
      setActiveExpId(initialExperienceId);
      onClearInitialExperience();
    }
  }, [initialExperienceId, onClearInitialExperience]);

  const activeExp: CareerExperience | null = useMemo(
    () => CAREER_EXPERIENCES.find((e) => e.id === activeExpId) ?? null,
    [activeExpId]
  );

  useEffect(() => {
    if (!activeExp) return;
    setSelectedIds([]);
    setSelectedLines([]);
    setSelectedOptionId('');
    setEnjoyment('curious');
    setReflectionNote('');
    setResultRecord(null);
    setReflectionNotice(null);

    if (activeExp.mechanic === 'tradeoff_sliders' && activeExp.sliders) {
      const init: Record<string, number> = {};
      for (const s of activeExp.sliders) init[s.id] = s.defaultValue;
      setSliderValues(init);
    }

    if (activeExp.mechanic === 'budget_allocate' && activeExp.allocationBuckets) {
      const cap = activeExp.allocationBudget ?? 100;
      const even = Math.floor(cap / activeExp.allocationBuckets.length);
      const init: Record<string, number> = {};
      activeExp.allocationBuckets.forEach((b, idx) => {
        init[b.id] = idx === 0 ? cap - even * 2 : even;
      });
      setAllocations(init);
    }

    if (activeExp.mechanic === 'lesson_sequence' && activeExp.sequencePool) {
      // Present scrambled initial order so the user actively organizes the lesson plan
      const ids = activeExp.sequencePool.map((s) => s.id);
      if (ids.length === 4) {
        setSequenceOrder([ids[2], ids[0], ids[3], ids[1]]);
      } else {
        setSequenceOrder(ids);
      }
    }
  }, [activeExp]);

  const bestRecordMap = useMemo(() => {
    const map = new Map<string, CompletedExperienceRecord>();
    for (const r of state.completedExperiences) {
      const existing = map.get(r.experienceId);
      if (!existing || r.accuracyScore > existing.accuracyScore) {
        map.set(r.experienceId, r);
      }
    }
    return map;
  }, [state.completedExperiences]);

  const filteredExperiences = useMemo(
    () =>
      CAREER_EXPERIENCES.filter((e) =>
        categoryFilter === 'all' ? true : e.categoryId === categoryFilter
      ),
    [categoryFilter]
  );

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleLine = (lineNum: number) => {
    setSelectedLines((prev) =>
      prev.includes(lineNum) ? prev.filter((n) => n !== lineNum) : [...prev, lineNum]
    );
  };

  const moveSequenceStep = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= sequenceOrder.length) return;
    const next = [...sequenceOrder];
    const temp = next[index];
    next[index] = next[target];
    next[target] = temp;
    setSequenceOrder(next);
  };

  const canSubmit = useMemo(() => {
    if (!activeExp) return false;
    if (activeExp.mechanic === 'audit_select') return selectedIds.length > 0;
    if (activeExp.mechanic === 'code_debug')
      return selectedLines.length > 0 && Boolean(selectedOptionId);
    if (activeExp.mechanic === 'data_inspect') return Boolean(selectedOptionId);
    if (activeExp.mechanic === 'budget_allocate' && activeExp.allocationBuckets) {
      const total = activeExp.allocationBuckets.reduce(
        (sum, b) => sum + (allocations[b.id] ?? 0),
        0
      );
      return total > 0 && total <= (activeExp.allocationBudget ?? 100);
    }
    return true;
  }, [activeExp, selectedIds, selectedLines, selectedOptionId, allocations]);

  const handleComplete = async () => {
    if (!activeExp || isSubmitting) return;
    setIsSubmitting(true);

    const scored = scoreExperienceAttempt(activeExp, {
      selectedIds,
      selectedLineNumbers: selectedLines,
      selectedOptionId,
      sliderValues,
      allocations,
      sequenceOrder,
    });

    const { errorNotice, ...aiReflection } = await requestExperienceReflection({
      experience: activeExp,
      accuracyScore: scored.accuracyScore,
      userSummaryAnswer: scored.summaryAnswer,
      userReflectionNote: reflectionNote.trim(),
    });

    setReflectionNotice(errorNotice ?? null);

    const record: CompletedExperienceRecord = {
      experienceId: activeExp.id,
      categoryId: activeExp.categoryId,
      roleTitle: activeExp.roleTitle,
      experienceTitle: activeExp.title,
      accuracyScore: scored.accuracyScore,
      enjoyment,
      userAnswerSummary: scored.summaryAnswer,
      userReflectionNote: reflectionNote.trim(),
      completedAt: new Date().toISOString(),
      aiReflection,
    };

    onSaveRecord(record);
    setResultRecord(record);
    setIsSubmitting(false);

    if (scored.accuracyScore >= 80 || state.completedExperiences.length === 0) {
      triggerMilestoneConfetti();
    }
  };

  if (!activeExp) {
    return (
      <div className="space-y-6">
        <section className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wide text-teal-300">
              Career Experience Mode
            </p>
            <h1 className="mt-1.5 font-['Outfit'] text-3xl font-bold text-white">
              Try Real Professional Activities
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Step into the shoes of doctors, designers, teachers, financial analysts, researchers, engineers, founders, journalists, and civil servants through short interactive scenarios.
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-slate-400">
            Completed: {bestRecordMap.size} / {CAREER_EXPERIENCES.length} experiences
          </span>
        </section>

        {/* Category Filter Buttons */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              categoryFilter === 'all'
                ? 'bg-teal-400 text-slate-950'
                : 'border border-slate-800 bg-[#111827] text-slate-300 hover:border-slate-700'
            }`}
          >
            All Worlds ({CAREER_EXPERIENCES.length})
          </button>
          {CAREER_REALMS.map((realm) => (
            <button
              key={realm.id}
              type="button"
              onClick={() => setCategoryFilter(realm.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                categoryFilter === realm.id
                  ? 'bg-teal-400 text-slate-950'
                  : 'border border-slate-800 bg-[#111827] text-slate-300 hover:border-slate-700'
              }`}
            >
              {realm.shortName}
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredExperiences.map((exp) => {
            const realm = REALM_MAP[exp.categoryId];
            const best = bestRecordMap.get(exp.id);
            return (
              <article
                key={exp.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#111827]/95 p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="font-medium text-teal-300">{realm.shortName}</span>
                    <span className="font-mono tabular-nums">{exp.estimatedMinutes} min</span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-amber-300">{exp.roleTitle}</p>
                  <h2 className="mt-1 font-['Outfit'] text-lg font-semibold text-white">
                    {exp.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-300">
                    {exp.scenario}
                  </p>
                  <p className="mt-3 text-xs text-slate-400">
                    Skills:{' '}
                    <span className="text-slate-200">
                      {exp.skillsDemonstrated.map((s) => SKILL_MAP[s].name).join(' · ')}
                    </span>
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-800 pt-4">
                  {best ? (
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Best: {best.accuracyScore}%
                    </span>
                  ) : (
                    <span className="text-xs text-slate-500">Not tried yet</span>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveExpId(exp.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-teal-400/15 px-3.5 py-2 text-xs font-semibold text-teal-200 transition-colors hover:bg-teal-400 hover:text-slate-950"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>{best ? 'Try Again' : 'Start Activity'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  const realm = REALM_MAP[activeExp.categoryId];
  const price = sliderValues.meal_price ?? 90;
  const orders = sliderValues.daily_orders ?? 40;
  const marketing = sliderValues.marketing_budget ?? 12000;
  const mealMargin = price - 85;
  const monthlyGross = mealMargin * orders * 30;
  const monthlyNet = monthlyGross - 15000 - marketing;

  const totalAllocated = activeExp.allocationBuckets
    ? activeExp.allocationBuckets.reduce((sum, b) => sum + (allocations[b.id] ?? 0), 0)
    : 0;
  const budgetCap = activeExp.allocationBudget ?? 100;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <button
          type="button"
          onClick={() => setActiveExpId(null)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#111827] px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Experiences</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="font-medium text-teal-300">{realm.name}</span>
          <span aria-hidden="true">·</span>
          <span>{activeExp.roleTitle}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{activeExp.estimatedMinutes} min</span>
        </div>
      </div>

      {/* Scenario Brief */}
      <section className="rounded-2xl border border-slate-800 bg-[#111827]/95 p-6">
        {activeExp.fictionalNotice && (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-100">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <p>{activeExp.fictionalNotice}</p>
          </div>
        )}

        <h1 className="font-['Outfit'] text-2xl font-bold text-white sm:text-3xl">
          {activeExp.title}
        </h1>
        <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
          {activeExp.scenario}
        </p>

        <div className="mt-4 rounded-xl border border-teal-400/25 bg-teal-400/8 px-4 py-3 text-sm text-teal-100">
          <strong className="font-semibold text-teal-300">Your Challenge: </strong>
          {activeExp.instructions}
        </div>

        <p className="mt-3 text-xs text-slate-400">
          Skills practiced:{' '}
          <span className="text-slate-200">
            {activeExp.skillsDemonstrated.map((s) => SKILL_MAP[s].name).join(' · ')}
          </span>
        </p>
      </section>

      {/* Interactive Workbench */}
      <section className="rounded-2xl border border-slate-800 bg-[#0F1624] p-6">
        {/* 1. AUDIT SELECT (Design / Operations / Journalism) */}
        {activeExp.mechanic === 'audit_select' && activeExp.optionCards && (
          <div className="space-y-5">
            {activeExp.contextBoxBody && (
              <div className="rounded-xl border border-slate-800 bg-[#090D16] p-4">
                <p className="text-xs font-semibold text-amber-300">{activeExp.contextBoxTitle}</p>
                <p className="mt-1 font-mono text-xs leading-relaxed text-slate-200 sm:text-sm">
                  {activeExp.contextBoxBody}
                </p>
              </div>
            )}

            <div className="grid gap-3 md:grid-cols-2">
              {activeExp.optionCards.map((opt) => {
                const picked = selectedIds.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(resultRecord)}
                    onClick={() => toggleId(opt.id)}
                    className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                      picked
                        ? 'border-teal-400 bg-teal-400/10'
                        : 'border-slate-800 bg-[#090D16] hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold text-white">{opt.title}</span>
                        <span
                          className={`mt-0.5 h-4 w-4 shrink-0 rounded border ${
                            picked ? 'border-teal-300 bg-teal-300' : 'border-slate-600'
                          }`}
                        />
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{opt.detail}</p>
                    </div>
                    {resultRecord && (
                      <p
                        className={`mt-3 text-xs font-medium ${
                          opt.isRecommended ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {opt.explanation}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. CODE DEBUG (Engineering) */}
        {activeExp.mechanic === 'code_debug' &&
          activeExp.codeLines &&
          activeExp.codeFixOptions && (
            <div className="space-y-6">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-semibold text-white">
                    Step 1: Click buggy line(s)
                  </span>
                  <span className="font-mono text-xs text-teal-300">
                    Flagged: {selectedLines.join(', ') || 'none'}
                  </span>
                </div>
                <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#070A12] p-3 font-mono text-xs sm:text-sm">
                  {activeExp.codeLines.map((line) => {
                    const active = selectedLines.includes(line.lineNumber);
                    return (
                      <button
                        key={line.lineNumber}
                        type="button"
                        disabled={Boolean(resultRecord)}
                        onClick={() => toggleLine(line.lineNumber)}
                        className={`flex w-full items-center gap-3 rounded px-2.5 py-1.5 text-left transition-colors ${
                          active
                            ? 'bg-amber-500/20 text-amber-100'
                            : 'text-slate-200 hover:bg-slate-800/70'
                        }`}
                      >
                        <span className="w-6 shrink-0 text-right text-slate-500">
                          {line.lineNumber}
                        </span>
                        <code className="whitespace-pre">{line.code}</code>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-semibold text-white">Step 2: Choose the fix</p>
                <div className="space-y-2">
                  {activeExp.codeFixOptions.map((opt) => {
                    const active = selectedOptionId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={Boolean(resultRecord)}
                        onClick={() => setSelectedOptionId(opt.id)}
                        className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm ${
                          active
                            ? 'border-teal-400 bg-teal-400/10 text-white'
                            : 'border-slate-800 bg-[#090D16] text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <span
                          className={`mt-0.5 h-4 w-4 shrink-0 rounded-full border ${
                            active ? 'border-teal-300 bg-teal-300' : 'border-slate-600'
                          }`}
                        />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

        {/* 3. DATA INSPECT (Medicine / Science / Finance) */}
        {activeExp.mechanic === 'data_inspect' &&
          activeExp.dataRows &&
          activeExp.dataChoices && (
            <div className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="overflow-x-auto rounded-xl border border-slate-800 lg:col-span-7">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="border-b border-slate-800 bg-[#090D16] text-slate-400">
                      <tr>
                        <th className="px-4 py-3 font-medium">Observation</th>
                        <th className="px-4 py-3 font-medium">Primary Value</th>
                        <th className="px-4 py-3 font-medium">Reference / Cost</th>
                        <th className="px-4 py-3 font-medium">Context Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {activeExp.dataRows.map((row) => (
                        <tr key={row.label} className="text-slate-200">
                          <td className="whitespace-nowrap px-4 py-3 font-medium text-white">
                            {row.label}
                          </td>
                          <td className="px-4 py-3 font-mono tabular-nums text-teal-300">
                            {row.primaryMetric}
                          </td>
                          <td className="px-4 py-3 font-mono tabular-nums text-slate-300">
                            {row.secondaryMetric}
                          </td>
                          <td className="px-4 py-3 text-slate-400">{row.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="h-64 rounded-xl border border-slate-800 bg-[#090D16] p-4 lg:col-span-5">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={activeExp.dataRows}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                      <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#111827',
                          borderColor: '#334155',
                          color: '#F8FAFC',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="primaryMetric" name="Primary" fill="#2DD4BF" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="secondaryMetric" name="Reference" fill="#F59E0B" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div>
                <h2 className="mb-3 font-['Outfit'] text-base font-semibold text-white">
                  {activeExp.dataQuestion}
                </h2>
                <div className="space-y-2.5">
                  {activeExp.dataChoices.map((choice) => {
                    const active = selectedOptionId === choice.id;
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        disabled={Boolean(resultRecord)}
                        onClick={() => setSelectedOptionId(choice.id)}
                        className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm ${
                          active
                            ? 'border-teal-400 bg-teal-400/10 text-white'
                            : 'border-slate-800 bg-[#090D16] text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <span
                          className={`mt-0.5 h-4 w-4 shrink-0 rounded-full border ${
                            active ? 'border-teal-300 bg-teal-300' : 'border-slate-600'
                          }`}
                        />
                        <span>{choice.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

        {/* 4. TRADEOFF SLIDERS (Entrepreneurship) */}
        {activeExp.mechanic === 'tradeoff_sliders' && activeExp.sliders && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              {activeExp.sliders.map((s) => {
                const val = sliderValues[s.id] ?? s.defaultValue;
                const inBand = val >= s.targetMin && val <= s.targetMax;
                return (
                  <div key={s.id} className="rounded-xl border border-slate-800 bg-[#090D16] p-4">
                    <div className="flex items-center justify-between text-sm">
                      <label htmlFor={`sl-${s.id}`} className="font-medium text-white">
                        {s.label}
                      </label>
                      <span className="font-mono font-semibold tabular-nums text-teal-300">
                        {val.toLocaleString('en-IN')} {s.unit}
                      </span>
                    </div>
                    <input
                      id={`sl-${s.id}`}
                      type="range"
                      min={s.min}
                      max={s.max}
                      step={s.step}
                      disabled={Boolean(resultRecord)}
                      value={val}
                      onChange={(e) =>
                        setSliderValues((prev) => ({
                          ...prev,
                          [s.id]: Number(e.target.value),
                        }))
                      }
                      className="mt-3 w-full accent-teal-400"
                    />
                    <div className="mt-1.5 flex justify-between text-xs text-slate-400">
                      <span>
                        Balanced range: {s.targetMin.toLocaleString('en-IN')}–
                        {s.targetMax.toLocaleString('en-IN')}
                      </span>
                      <span className={inBand ? 'text-emerald-300' : 'text-amber-300'}>
                        {inBand ? 'Inside target band' : 'Outside target band'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#090D16] p-5 lg:col-span-5">
              <div>
                <h3 className="font-['Outfit'] text-base font-semibold text-white">
                  Monthly Pilot Economics
                </h3>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Per-Meal Margin (Price - ₹85)</dt>
                    <dd
                      className={`font-mono font-semibold tabular-nums ${
                        mealMargin > 0 ? 'text-teal-300' : 'text-rose-400'
                      }`}
                    >
                      ₹{mealMargin}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Gross Margin ({orders * 30} meals)</dt>
                    <dd className="font-mono tabular-nums text-slate-200">
                      ₹{monthlyGross.toLocaleString('en-IN')}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">Rent + Marketing</dt>
                    <dd className="font-mono tabular-nums text-slate-300">
                      -₹{(15000 + marketing).toLocaleString('en-IN')}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-slate-800 pt-3 text-base">
                    <dt className="font-semibold text-white">Net Contribution</dt>
                    <dd
                      className={`font-mono font-bold tabular-nums ${
                        monthlyNet > 0 ? 'text-emerald-300' : 'text-rose-400'
                      }`}
                    >
                      ₹{monthlyNet.toLocaleString('en-IN')}
                    </dd>
                  </div>
                </dl>
              </div>
              <p className="mt-4 text-xs text-slate-400">
                Healthy early businesses stay affordable for students while covering fixed costs cleanly.
              </p>
            </div>
          </div>
        )}

        {/* 5. BUDGET ALLOCATE (Law & Civil Services) */}
        {activeExp.mechanic === 'budget_allocate' && activeExp.allocationBuckets && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#090D16] px-4 py-3 text-sm">
              <span className="font-medium text-white">Municipal Emergency Budget</span>
              <span
                className={`font-mono font-semibold tabular-nums ${
                  totalAllocated === budgetCap
                    ? 'text-emerald-300'
                    : totalAllocated > budgetCap
                      ? 'text-rose-400'
                      : 'text-amber-300'
                }`}
              >
                {totalAllocated} / {budgetCap} units allocated
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {activeExp.allocationBuckets.map((bucket) => {
                const val = allocations[bucket.id] ?? 0;
                const meetsFloor = val >= bucket.recommendedMin;
                return (
                  <div
                    key={bucket.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#090D16] p-4"
                  >
                    <div>
                      <h3 className="font-['Outfit'] text-sm font-semibold text-white">
                        {bucket.name}
                      </h3>
                      <p className="mt-1.5 text-xs text-slate-400">{bucket.context}</p>
                      <p className="mt-2 text-xs font-medium text-teal-300">
                        {bucket.priorityNote}
                      </p>
                    </div>
                    <div className="mt-4 border-t border-slate-800 pt-3">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Assigned</span>
                        <span className="font-mono text-base font-bold tabular-nums text-white">
                          {val} units
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={budgetCap}
                        step={5}
                        disabled={Boolean(resultRecord)}
                        value={val}
                        onChange={(e) =>
                          setAllocations((prev) => ({
                            ...prev,
                            [bucket.id]: Number(e.target.value),
                          }))
                        }
                        aria-label={`Budget units for ${bucket.name}`}
                        className="mt-2 w-full accent-teal-400"
                      />
                      <p
                        className={`mt-1 text-xs ${
                          meetsFloor ? 'text-emerald-300' : 'text-amber-300'
                        }`}
                      >
                        Critical baseline: {bucket.recommendedMin} units
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 6. LESSON SEQUENCE (Education & Teaching) */}
        {activeExp.mechanic === 'lesson_sequence' && activeExp.sequencePool && (
          <div className="space-y-3">
            <p className="text-xs text-slate-400">
              Use the Up / Down buttons to put the 4 lesson stages in the strongest pedagogical flow (from Opening Hook to Exit Check):
            </p>
            <div className="space-y-2.5">
              {sequenceOrder.map((stepId, idx) => {
                const step = activeExp.sequencePool!.find((s) => s.id === stepId);
                if (!step) return null;
                return (
                  <div
                    key={step.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#090D16] p-4"
                  >
                    <div>
                      <span className="font-mono text-xs text-teal-300">Stage {idx + 1}</span>
                      <h3 className="text-sm font-semibold text-white">{step.title}</h3>
                      <p className="mt-0.5 text-xs text-slate-400">{step.phaseNote}</p>
                    </div>
                    {!resultRecord && (
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveSequenceStep(idx, -1)}
                          aria-label={`Move stage ${idx + 1} up`}
                          className="rounded-lg border border-slate-700 bg-[#111827] p-2 text-slate-200 hover:border-teal-400 disabled:opacity-35"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === sequenceOrder.length - 1}
                          onClick={() => moveSequenceStep(idx, 1)}
                          aria-label={`Move stage ${idx + 1} down`}
                          className="rounded-lg border border-slate-700 bg-[#111827] p-2 text-slate-200 hover:border-teal-400 disabled:opacity-35"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Enjoyment + Personal Reflection before Submitting */}
        {!resultRecord && (
          <div className="mt-6 space-y-5 border-t border-slate-800 pt-5">
            <div>
              <p className="text-xs font-semibold text-slate-300">
                How did doing this type of work feel? (Feeds Personal Interest Discovery)
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(
                  [
                    { id: 'loved', label: 'Loved this work' },
                    { id: 'curious', label: 'Interesting / Curious' },
                    { id: 'not_for_me', label: 'Not really for me' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setEnjoyment(opt.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                      enjoyment === opt.id
                        ? 'border-rose-400 bg-rose-500/15 text-rose-100'
                        : 'border-slate-700 bg-[#090D16] text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {opt.id === 'loved' && <Heart className="h-3.5 w-3.5 fill-current text-rose-300" />}
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="exp-reflection" className="block text-xs font-semibold text-slate-300">
                Quick Personal Reflection (Optional)
              </label>
              <textarea
                id="exp-reflection"
                rows={2}
                maxLength={500}
                value={reflectionNote}
                onChange={(e) => setReflectionNote(e.target.value)}
                placeholder="What surprised you or felt engaging about this activity?"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090D16] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-400">
                Adds this activity to your Discovery Timeline and updates demonstrated skills.
              </span>
              <button
                type="button"
                disabled={!canSubmit || isSubmitting}
                onClick={handleComplete}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                <span>{isSubmitting ? 'Evaluating & Reflecting...' : 'Complete Experience'}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {isSubmitting && (
        <div className="animate-pulse space-y-3 rounded-2xl border border-slate-800 bg-[#111827] p-6">
          <div className="h-5 w-44 rounded bg-slate-800" />
          <div className="h-4 w-full rounded bg-slate-800/70" />
          <div className="h-4 w-4/5 rounded bg-slate-800/70" />
        </div>
      )}

      {/* Results & AI Reflection */}
      {resultRecord && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid gap-6 lg:grid-cols-12"
        >
          <section className="space-y-4 rounded-2xl border border-slate-800 bg-[#111827]/95 p-6 lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">Experience Result</span>
              <span className="font-mono text-2xl font-bold tabular-nums text-teal-300">
                {resultRecord.accuracyScore}%
              </span>
            </div>
            <h2 className="font-['Outfit'] text-lg font-semibold text-white">
              Explanation & Takeaway
            </h2>
            <p className="text-sm leading-relaxed text-slate-200">
              {activeExp.expertExplanation}
            </p>
            <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-100">
              {activeExp.keyTakeaway}
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-teal-400/35 bg-[#101B29] p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-['Outfit'] text-lg font-semibold text-white">
                <Sparkles className="h-5 w-5 text-teal-300" />
                Guided Career Reflection
              </h2>
              <span className="font-mono text-xs text-slate-400">
                {resultRecord.aiReflection.generatedBy === 'gemini'
                  ? 'AI-Generated Reflection (Gemini)'
                  : 'Offline Structured Reflection'}
              </span>
            </div>
            {reflectionNotice && (
              <p className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-100">
                {reflectionNotice}
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-[#090D16] p-4">
                <p className="text-xs font-semibold text-emerald-300">What Went Well</p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                  {resultRecord.aiReflection.whatWentWell}
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#090D16] p-4">
                <p className="text-xs font-semibold text-amber-300">What Was Challenging</p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                  {resultRecord.aiReflection.whatWasChallenging}
                </p>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-800 bg-[#090D16] p-4 text-sm">
              <p className="text-xs text-slate-400">
                Skills practiced:{' '}
                <span className="text-teal-200">
                  {resultRecord.aiReflection.skillsPracticed.join(' · ')}
                </span>
              </p>
              <p className="text-slate-200">
                <strong className="text-white">Try Next: </strong>
                {resultRecord.aiReflection.whatToTryNext}
              </p>
              <p className="text-xs text-slate-400">
                Related careers:{' '}
                <span className="text-amber-200">
                  {resultRecord.aiReflection.relatedCareers.join(' · ')}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('identity')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950"
              >
                <span>View Updated Identity & Timeline</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveExpId(null)}
                className="rounded-xl border border-slate-700 bg-[#090D16] px-4 py-2 text-xs font-medium text-slate-200"
              >
                Explore Another World
              </button>
            </div>
          </section>
        </motion.div>
      )}
    </div>
  );
}
