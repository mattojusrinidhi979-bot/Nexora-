import React, { useEffect, useState } from 'react';
import { Check, Download, RotateCcw, Sparkles, Upload, X } from 'lucide-react';
import { CAREER_OPTIONS, CAREER_REALMS, CORE_SKILLS } from '../data/careerWorldData';
import type {
  CareerCategoryId,
  CoreSkillId,
  ExplorerJourneyState,
  LearningPathway,
  QualificationLevel,
} from '../types/world';
import { PATHWAY_LABELS, QUALIFICATION_LABELS } from '../utils/worldEngine';

interface JourneySettingsModalProps {
  open: boolean;
  onClose: () => void;
  state: ExplorerJourneyState;
  onUpdateState: (updater: (prev: ExplorerJourneyState) => ExplorerJourneyState) => void;
  onLoadSample: () => void;
  onReset: () => void;
}

const ACADEMIC_BACKGROUNDS = [
  'High School',
  'Undergraduate Student',
  'STEM / Engineering',
  'Pre-Med & Life Sciences',
  'Arts, Design & Humanities',
  'Commerce & Finance',
  'Law & Policy',
  'Independent Explorer',
];

export function JourneySettingsModal({
  open,
  onClose,
  state,
  onUpdateState,
  onLoadSample,
  onReset,
}: JourneySettingsModalProps) {
  const [name, setName] = useState(state.name);
  const [background, setBackground] = useState(state.academicBackground);
  const [qualificationLevel, setQualificationLevel] = useState<QualificationLevel>(
    state.qualificationLevel
  );
  const [careerGoal, setCareerGoal] = useState(state.careerGoal);
  const [weeklyStudyHours, setWeeklyStudyHours] = useState(state.weeklyStudyHours);
  const [targetCareerId, setTargetCareerId] = useState(state.targetCareerId);
  const [activeLearningPathway, setActiveLearningPathway] = useState<LearningPathway>(
    state.activeLearningPathway
  );
  const [importError, setImportError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  // Sync local form controls whenever the modal opens or state resets/loads sample
  useEffect(() => {
    if (!open) return;
    setName(state.name);
    setBackground(state.academicBackground);
    setQualificationLevel(state.qualificationLevel);
    setCareerGoal(state.careerGoal);
    setWeeklyStudyHours(state.weeklyStudyHours);
    setTargetCareerId(state.targetCareerId);
    setActiveLearningPathway(state.activeLearningPathway);
    setImportError('');
    setConfirmReset(false);
  }, [open, state]);

  if (!open) return null;

  const toggleInterest = (categoryId: CareerCategoryId) => {
    onUpdateState((prev) => {
      const exists = prev.interestedCategories.includes(categoryId);
      return {
        ...prev,
        interestedCategories: exists
          ? prev.interestedCategories.filter((id) => id !== categoryId)
          : [...prev.interestedCategories, categoryId],
      };
    });
  };

  const toggleSelfSkill = (skillId: CoreSkillId) => {
    onUpdateState((prev) => {
      const exists = prev.selfNotedSkills.includes(skillId);
      return {
        ...prev,
        selfNotedSkills: exists
          ? prev.selfNotedSkills.filter((id) => id !== skillId)
          : [...prev.selfNotedSkills, skillId],
      };
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedGoal = careerGoal.trim() || 'Explore interdisciplinary careers through hands-on practice';
    const clampedHours = Math.max(2, Math.min(30, Math.round(weeklyStudyHours || 6)));
    onUpdateState((prev) => ({
      ...prev,
      name: name.trim() || 'Explorer',
      academicBackground: background,
      qualificationLevel,
      careerGoal: cleanedGoal,
      weeklyStudyHours: clampedHours,
      targetCareerId,
      activeLearningPathway,
      timeline:
        prev.careerGoal !== cleanedGoal || prev.targetCareerId !== targetCareerId
          ? [
              ...prev.timeline,
              {
                id: `tl_goal_${Date.now()}`,
                timestamp: new Date().toISOString(),
                kind: 'goal_updated',
                title: 'Updated Career Goal & Roadmap Plan',
                detail: `${QUALIFICATION_LABELS[qualificationLevel]} · ${clampedHours} hrs/wk`,
              },
            ]
          : prev.timeline,
    }));
    onClose();
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexora-journey-${state.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'explorer'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<ExplorerJourneyState>;
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.completedExperiences)) {
          setImportError('Not a valid Nexora exploration export file.');
          return;
        }
        onUpdateState((prev) => ({
          ...prev,
          ...parsed,
          name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim() : prev.name,
        }));
        setImportError('');
        onClose();
      } catch {
        setImportError('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="journey-settings-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-800 bg-[#111827] p-6 text-slate-100 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 id="journey-settings-title" className="font-['Outfit'] text-xl font-semibold text-white">
              Nexora Explorer Profile, Goals & Backup
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Your career goal, qualification stage, and weekly study time dynamically calibrate AI recommendations and roadmaps.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg border border-slate-800 p-2 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="exp-name" className="block text-xs font-medium text-slate-300">
                Your Name
              </label>
              <input
                id="exp-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="exp-bg" className="block text-xs font-medium text-slate-300">
                Academic Stream
              </label>
              <select
                id="exp-bg"
                value={background}
                onChange={(e) => setBackground(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus:border-teal-400 focus:outline-none"
              >
                {ACADEMIC_BACKGROUNDS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="exp-qual" className="block text-xs font-medium text-slate-300">
                Qualification Level
              </label>
              <select
                id="exp-qual"
                value={qualificationLevel}
                onChange={(e) => setQualificationLevel(e.target.value as QualificationLevel)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus:border-teal-400 focus:outline-none"
              >
                {(Object.keys(QUALIFICATION_LABELS) as QualificationLevel[]).map((q) => (
                  <option key={q} value={q}>
                    {QUALIFICATION_LABELS[q]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="exp-hours" className="font-medium text-slate-300">
                  Available Weekly Study Time
                </label>
                <span className="font-mono font-semibold tabular-nums text-teal-300">
                  {weeklyStudyHours} hrs/week
                </span>
              </div>
              <input
                id="exp-hours"
                type="range"
                min={2}
                max={30}
                step={1}
                value={weeklyStudyHours}
                onChange={(e) => setWeeklyStudyHours(Number(e.target.value))}
                className="mt-3.5 w-full accent-teal-400"
              />
              <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                <span>2 hrs/wk (light)</span>
                <span>30 hrs/wk (intensive)</span>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="exp-goal" className="block text-xs font-medium text-slate-300">
              Current Career Goal or Exploration Question
            </label>
            <input
              id="exp-goal"
              type="text"
              value={careerGoal}
              onChange={(e) => setCareerGoal(e.target.value)}
              maxLength={200}
              placeholder="e.g. Combine biology and design to solve clinical problems"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090D16] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="exp-target-career" className="block text-xs font-medium text-slate-300">
                Active Roadmap Target Role
              </label>
              <select
                id="exp-target-career"
                value={targetCareerId}
                onChange={(e) => setTargetCareerId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus:border-teal-400 focus:outline-none"
              >
                {CAREER_OPTIONS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="exp-pathway" className="block text-xs font-medium text-slate-300">
                Preferred Learning Pathway
              </label>
              <select
                id="exp-pathway"
                value={activeLearningPathway}
                onChange={(e) => setActiveLearningPathway(e.target.value as LearningPathway)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus:border-teal-400 focus:outline-none"
              >
                {(Object.keys(PATHWAY_LABELS) as LearningPathway[]).map((p) => (
                  <option key={p} value={p}>
                    {PATHWAY_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-300">
              Career Worlds You Are Curious About (change anytime)
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {CAREER_REALMS.map((realm) => {
                const active = state.interestedCategories.includes(realm.id);
                return (
                  <button
                    key={realm.id}
                    type="button"
                    onClick={() => toggleInterest(realm.id)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'border-teal-400 bg-teal-400/12 text-teal-200'
                        : 'border-slate-800 bg-[#090D16] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span className="truncate">{realm.shortName}</span>
                    {active && <Check className="ml-1 h-3.5 w-3.5 shrink-0 text-teal-300" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-300">Self-Noted Strengths</p>
              <span className="text-xs text-slate-500">Tracked separately from activity scores</span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {CORE_SKILLS.map((skill) => {
                const active = state.selfNotedSkills.includes(skill.id);
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => toggleSelfSkill(skill.id)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'border-amber-400/70 bg-amber-500/10 text-amber-200'
                        : 'border-slate-800 bg-[#090D16] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span className="truncate">{skill.name}</span>
                    {active && <Check className="ml-1 h-3.5 w-3.5 shrink-0 text-amber-300" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onLoadSample();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-200 hover:bg-amber-500/20"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Load Sample Journey
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#090D16] px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-600"
              >
                <Download className="h-3.5 w-3.5" />
                Export JSON
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-[#090D16] px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-600">
                <Upload className="h-3.5 w-3.5" />
                Import JSON
                <input type="file" accept="application/json" onChange={handleImportJson} className="sr-only" />
              </label>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white"
                >
                  Confirm Reset
                </button>
              )}
            </div>

            <button
              type="submit"
              className="rounded-xl bg-teal-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-teal-300"
            >
              Save Changes
            </button>
          </div>
          {importError && <p className="text-xs text-rose-400">{importError}</p>}
        </form>
      </div>
    </div>
  );
}
