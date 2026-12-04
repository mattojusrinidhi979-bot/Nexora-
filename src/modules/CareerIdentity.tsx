import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FolderGit2,
  Info,
  Lock,
  MessageSquarePlus,
  Play,
  Plus,
  Printer,
  SlidersHorizontal,
  Target,
  Trash2,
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
import {
  CAREER_MAP,
  CAREER_REALMS,
  CORE_SKILLS,
  REALM_MAP,
  SKILL_MAP,
} from '../data/careerWorldData';
import { OPPORTUNITIES_DATA } from '../data/opportunitiesData';
import type {
  CareerCategoryId,
  CoreSkillId,
  ExplorerJourneyState,
  PersonalProject,
  WorldViewId,
} from '../types/world';
import {
  computeDemonstratedSkills,
  computeInterestSuggestions,
  escapeHtml,
  evaluateMilestones,
  isSafeHttpUrl,
  PATHWAY_LABELS,
  QUALIFICATION_LABELS,
  simulateCareerScenario,
} from '../utils/worldEngine';

interface CareerIdentityProps {
  state: ExplorerJourneyState;
  onAddProject: (project: PersonalProject) => void;
  onDeleteProject: (id: string) => void;
  onAddReflection: (categoryId: CareerCategoryId, note: string) => void;
  onDeleteReflection: (id: string) => void;
  onToggleRoadmapStep: (stepId: string, stepTitle: string) => void;
  onStartExperience: (experienceId: string) => void;
  onNavigate: (view: WorldViewId) => void;
  onOpenSettings: () => void;
}

export function CareerIdentity({
  state,
  onAddProject,
  onDeleteProject,
  onAddReflection,
  onDeleteReflection,
  onToggleRoadmapStep,
  onStartExperience,
  onNavigate,
  onOpenSettings,
}: CareerIdentityProps) {
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState<CareerCategoryId>('arts_design');
  const [summary, setSummary] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [skillsUsed, setSkillsUsed] = useState<CoreSkillId[]>(['creative_problem_solving']);
  const [formError, setFormError] = useState('');

  const [refCategory, setRefCategory] = useState<CareerCategoryId>('medicine_healthcare');
  const [refNote, setRefNote] = useState('');

  const skillSummaries = useMemo(() => computeDemonstratedSkills(state), [state]);
  const demonstratedOnly = skillSummaries.filter((s) => s.demonstratedScore > 0);
  const milestones = useMemo(() => evaluateMilestones(state), [state]);
  const suggestions = useMemo(() => computeInterestSuggestions(state), [state]);
  const unlockedCount = milestones.filter((m) => m.unlocked).length;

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

  const activeCareer = CAREER_MAP[activeScenario.careerId];
  const completedStepsInRoadmap = activeScenario.roadmapSteps.filter((step) =>
    state.completedRoadmapStepIds.includes(step.id)
  ).length;
  const roadmapProgressPct = Math.round(
    (completedStepsInRoadmap / Math.max(1, activeScenario.roadmapSteps.length)) * 100
  );

  const savedOpps = useMemo(
    () => OPPORTUNITIES_DATA.filter((o) => state.savedOpportunityIds.includes(o.id)),
    [state.savedOpportunityIds]
  );

  const toggleProjectSkill = (sid: CoreSkillId) => {
    setSkillsUsed((prev) =>
      prev.includes(sid) ? prev.filter((id) => id !== sid) : [...prev, sid]
    );
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3 || summary.trim().length < 10) {
      setFormError('Please enter a project title (min 3 characters) and description (min 10 characters).');
      return;
    }
    if (linkUrl.trim() && !isSafeHttpUrl(linkUrl)) {
      setFormError('Link URL must begin with https:// or http://.');
      return;
    }
    onAddProject({
      id: `proj_${Date.now()}`,
      title: title.trim(),
      categoryId,
      summary: summary.trim(),
      linkUrl: linkUrl.trim() || undefined,
      skillsUsed: skillsUsed.length > 0 ? skillsUsed : ['creative_problem_solving'],
      createdAt: new Date().toISOString(),
    });
    setTitle('');
    setSummary('');
    setLinkUrl('');
    setFormError('');
    setShowProjectForm(false);
  };

  const handleReflectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (refNote.trim().length < 5) return;
    onAddReflection(refCategory, refNote.trim());
    setRefNote('');
  };

  const handleShareableExport = () => {
    const safeName = escapeHtml(state.name);
    const safeBg = escapeHtml(state.academicBackground);
    const safeGoal = escapeHtml(state.careerGoal);
    const safeQual = escapeHtml(QUALIFICATION_LABELS[state.qualificationLevel]);

    const skillsHtml =
      demonstratedOnly.length === 0
        ? '<p>No demonstrated activity skills yet.</p>'
        : `<ul>${demonstratedOnly
            .map(
              (s) =>
                `<li>${escapeHtml(s.name)}: ${s.demonstratedScore}% demonstrated (${s.activitiesCount} activit${
                  s.activitiesCount === 1 ? 'y' : 'ies'
                })</li>`
            )
            .join('')}</ul>`;

    const roadmapHtml = `<ul>${activeScenario.roadmapSteps
      .map((step) => {
        const done = state.completedRoadmapStepIds.includes(step.id);
        return `<li>[${done ? 'Done' : 'Planned'}] <strong>${escapeHtml(step.title)}</strong> (${escapeHtml(
          step.phase
        )} · ~${step.estimatedWeeks} wks) — ${escapeHtml(step.detail)}</li>`;
      })
      .join('')}</ul>`;

    const expHtml =
      state.completedExperiences.length === 0
        ? '<p>No completed career experiences recorded yet.</p>'
        : `<ul>${state.completedExperiences
            .map(
              (r) =>
                `<li><strong>${escapeHtml(r.experienceTitle)}</strong> (${escapeHtml(
                  REALM_MAP[r.categoryId].name
                )}) — ${r.accuracyScore}% · Rated: ${escapeHtml(r.enjoyment)}</li>`
            )
            .join('')}</ul>`;

    const projHtml =
      state.projects.length === 0
        ? '<p>No personal projects added yet.</p>'
        : `<ul>${state.projects
            .map((p) => {
              const safeUrl = p.linkUrl && isSafeHttpUrl(p.linkUrl) ? escapeHtml(p.linkUrl) : '';
              return `<li><strong>${escapeHtml(p.title)}</strong> (${escapeHtml(
                REALM_MAP[p.categoryId].name
              )}) — ${escapeHtml(p.summary)}${
                safeUrl ? ` [<a href="${safeUrl}" rel="noopener noreferrer">${safeUrl}</a>]` : ''
              }</li>`;
            })
            .join('')}</ul>`;

    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${safeName} — Nexora Personal Career Identity</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; max-width: 820px; margin: 40px auto; padding: 0 20px; color: #0f172a; line-height: 1.6; }
  .note { background: #f8fafc; border: 1px solid #cbd5e1; padding: 12px 16px; border-radius: 8px; font-size: 13px; color: #334155; }
  section { margin-top: 24px; border-top: 1px solid #e2e8f0; padding-top: 12px; }
</style>
</head>
<body>
  <h1>${safeName} — Career Discovery Identity</h1>
  <p>${safeBg} (${safeQual} · ${state.weeklyStudyHours} hrs/week) · Generated from Nexora — Discover Your Future</p>
  <p><strong>Stated Career Goal:</strong> ${safeGoal}</p>
  <p class="note">Exploratory Record: Summarizes hands-on career exploration activities, roadmap milestones, and reflections. This is not a scientific personality assessment or career guarantee.</p>
  <section><h2>Active Roadmap: ${escapeHtml(activeScenario.careerTitle)} (${completedStepsInRoadmap}/${activeScenario.roadmapSteps.length} steps)</h2>${roadmapHtml}</section>
  <section><h2>Demonstrated Skills</h2>${skillsHtml}</section>
  <section><h2>Completed Career Experiences (${state.completedExperiences.length})</h2>${expHtml}</section>
  <section><h2>Personal Projects (${state.projects.length})</h2>${projHtml}</section>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexora-identity-${state.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'explorer'}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wide text-teal-300">
            Personal Career Identity, Roadmap & Progress Tracker
          </p>
          <h1 className="mt-1.5 font-['Outfit'] text-3xl font-bold text-white">
            {state.name}’s Exploration Journey
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">
            {QUALIFICATION_LABELS[state.qualificationLevel]} · {state.academicBackground} ·{' '}
            <span className="font-mono tabular-nums text-teal-300">
              {state.weeklyStudyHours} hrs/week
            </span>{' '}
            · Goal: {state.careerGoal}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#111827] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-slate-600"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-amber-300" />
            <span>Edit Goal & Backup</span>
          </button>
          <button
            type="button"
            onClick={handleShareableExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#111827] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-slate-600"
          >
            <Download className="h-3.5 w-3.5 text-teal-300" />
            <span>Shareable HTML</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-300"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print / PDF</span>
          </button>
        </div>
      </section>

      {/* Honest Exploratory Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-100 sm:text-sm">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
        <p>
          Exploratory Identity Notice: Your profile reflects real experiences you tried, roadmap steps you checked off, and skills demonstrated in challenges—never fabricated achievements or claims of scientifically measuring personality.
        </p>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-[#111827]/90 p-4">
          <p className="text-xs text-slate-400">Worlds Explored</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-white">
            {state.exploredCategories.length}/10
          </p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#111827]/90 p-4">
          <p className="text-xs text-slate-400">Roadmap Progress</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-teal-300">
            {completedStepsInRoadmap}/{activeScenario.roadmapSteps.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#111827]/90 p-4">
          <p className="text-xs text-slate-400">Demonstrated Skills</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-300">
            {demonstratedOnly.length}/8
          </p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-[#111827]/90 p-4">
          <p className="text-xs text-slate-400">Earned Milestones</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-rose-300">
            {unlockedCount}/{milestones.length}
          </p>
        </div>
      </div>

      {/* Interactive Career Roadmap & Skill Guidance Section */}
      <section className="space-y-5 rounded-2xl border border-teal-400/30 bg-[#101B29] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-teal-300">
              <Target className="h-4 w-4" />
              <span>Active Personalized Career Roadmap</span>
            </p>
            <h2 className="mt-1 font-['Outfit'] text-2xl font-bold text-white">
              {activeScenario.careerTitle} · {PATHWAY_LABELS[activeScenario.learningPathway]}
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              Calibrated for {QUALIFICATION_LABELS[state.qualificationLevel]} at{' '}
              <span className="font-mono font-semibold text-teal-300">
                {state.weeklyStudyHours} hrs/week
              </span>{' '}
              (~{activeScenario.totalEstimatedWeeks} estimated weeks total). Check off milestones as you progress.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('compare')}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-700 bg-[#090D16] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-teal-400/50 print:hidden"
          >
            <span>Adjust in What-If Simulator</span>
          </button>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-300">Phase Completion</span>
            <span className="font-mono font-semibold tabular-nums text-teal-300">
              {roadmapProgressPct}% ({completedStepsInRoadmap}/{activeScenario.roadmapSteps.length} steps)
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-teal-400 transition-all duration-300"
              style={{ width: `${roadmapProgressPct}%` }}
            />
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          {/* Interactive Step Checklist */}
          <div className="space-y-2.5 lg:col-span-8">
            {activeScenario.roadmapSteps.map((step) => {
              const checked = state.completedRoadmapStepIds.includes(step.id);
              return (
                <div
                  key={step.id}
                  className={`flex items-start gap-3 rounded-xl border p-4 transition-colors ${
                    checked
                      ? 'border-emerald-400/40 bg-emerald-500/8'
                      : 'border-slate-800 bg-[#090D16]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleRoadmapStep(step.id, step.title)}
                    aria-label={checked ? `Unmark ${step.title}` : `Mark ${step.title} complete`}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                      checked
                        ? 'border-emerald-400 bg-emerald-400 text-slate-950'
                        : 'border-slate-600 bg-[#111827] hover:border-teal-400'
                    }`}
                  >
                    {checked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </button>
                  <div className="min-w-0 flex-1 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-teal-300">{step.phase}</span>
                      <span className="font-mono text-[11px] tabular-nums text-slate-400">
                        ~{step.estimatedWeeks} weeks
                      </span>
                    </div>
                    <p
                      className={`mt-1 text-sm font-semibold ${
                        checked ? 'text-emerald-200 line-through' : 'text-white'
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className="mt-1 leading-relaxed text-slate-300">{step.detail}</p>
                    {step.linkedExperienceId && (
                      <button
                        type="button"
                        onClick={() => onStartExperience(step.linkedExperienceId!)}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-teal-300 hover:underline print:hidden"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        <span>Open Linked Experience</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Skill Gap Guidance & Verified Learning Resources */}
          <aside className="space-y-4 rounded-xl border border-slate-800 bg-[#090D16] p-4 text-xs lg:col-span-4">
            <div>
              <h3 className="font-semibold text-emerald-300">Skills Already Demonstrated</h3>
              <p className="mt-1 text-slate-300">
                {activeScenario.demonstratedSkillsReady.length > 0
                  ? activeScenario.demonstratedSkillsReady
                      .map((id) => SKILL_MAP[id].name)
                      .join(' · ')
                  : 'Complete a matching experience to validate initial skills.'}
              </p>
            </div>

            <div className="border-t border-slate-800 pt-3">
              <h3 className="font-semibold text-amber-300">Priority Skills to Build</h3>
              <p className="mt-1 text-slate-300">
                {activeScenario.prioritySkillsToBuild.length > 0
                  ? activeScenario.prioritySkillsToBuild
                      .map((id) => SKILL_MAP[id].name)
                      .join(' · ')
                  : 'All core career skills reached >=50% in activities!'}
              </p>
            </div>

            {activeCareer && activeCareer.verifiedResources.length > 0 && (
              <div className="border-t border-slate-800 pt-3">
                <h3 className="font-semibold text-slate-200">Verified Learning Resources</h3>
                <ul className="mt-1.5 space-y-1.5">
                  {activeCareer.verifiedResources
                    .filter((r) => isSafeHttpUrl(r.url))
                    .map((res) => (
                      <li key={res.url}>
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-teal-300 hover:underline"
                        >
                          <span>{res.title}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </section>

      {/* Row 1: Demonstrated Skills Chart + Discovered Interests & Milestones */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-800 bg-[#111827]/95 p-6 lg:col-span-6">
          <h2 className="font-['Outfit'] text-lg font-semibold text-white">
            Skills Demonstrated in Experiences
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Calculated directly from completed experiences (separate from self-noted strengths).
          </p>

          {demonstratedOnly.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-800 bg-[#090D16]/60 p-6 text-center">
              <p className="text-sm text-slate-300">No demonstrated skills recorded yet.</p>
              <button
                type="button"
                onClick={() => onNavigate('experiences')}
                className="mt-3 rounded-lg bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950"
              >
                Try Your First Experience
              </button>
            </div>
          ) : (
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={demonstratedOnly.map((s) => ({ name: s.name, score: s.demonstratedScore }))}
                  layout="vertical"
                  margin={{ left: 25 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis type="number" domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={150}
                    tick={{ fill: '#E2E8F0', fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#111827',
                      borderColor: '#334155',
                      color: '#F8FAFC',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="score" fill="#2DD4BF" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {state.selfNotedSkills.length > 0 && (
            <p className="mt-4 text-xs text-slate-400">
              Self-noted strengths:{' '}
              <span className="text-amber-200">
                {state.selfNotedSkills.map((id) => SKILL_MAP[id].name).join(' · ')}
              </span>
            </p>
          )}
        </section>

        <section className="space-y-4 rounded-2xl border border-slate-800 bg-[#111827]/95 p-6 lg:col-span-6">
          <h2 className="flex items-center gap-2 font-['Outfit'] text-lg font-semibold text-white">
            <Award className="h-5 w-5 text-amber-300" />
            Earned Exploration Milestones
          </h2>
          <div className="space-y-2.5">
            {milestones.map((ms) => (
              <div
                key={ms.id}
                className={`flex items-start gap-3 rounded-xl border p-3.5 ${
                  ms.unlocked
                    ? 'border-amber-400/40 bg-amber-500/10'
                    : 'border-slate-800 bg-[#090D16]/70 opacity-70'
                }`}
              >
                {ms.unlocked ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                ) : (
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                )}
                <div>
                  <p className="text-sm font-semibold text-white">{ms.title}</p>
                  <p className="mt-0.5 text-xs text-slate-300">{ms.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Row 2: Personalized Discovery Timeline + Top Suggested Careers */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-4 rounded-2xl border border-slate-800 bg-[#111827]/95 p-6 lg:col-span-7">
          <h2 className="flex items-center gap-2 font-['Outfit'] text-lg font-semibold text-white">
            <Clock className="h-5 w-5 text-teal-300" />
            Personalized Discovery Timeline
          </h2>
          {state.timeline.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-800 bg-[#090D16]/60 p-5 text-sm text-slate-400">
              Your timeline records every realm explored, experience completed, roadmap milestone finished, project added, and opportunity bookmarked.
            </p>
          ) : (
            <ol className="space-y-3">
              {[...state.timeline].reverse().slice(0, 12).map((ev) => (
                <li
                  key={ev.id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-slate-800 bg-[#090D16] px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-white">{ev.title}</p>
                    <p className="mt-0.5 text-slate-400">{ev.detail}</p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-slate-500">
                    {new Date(ev.timestamp).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="space-y-4 rounded-2xl border border-slate-800 bg-[#111827]/95 p-6 lg:col-span-5">
          <h2 className="font-['Outfit'] text-lg font-semibold text-white">
            Discovered Interests & Next Signals
          </h2>
          <div className="space-y-2.5">
            {suggestions.slice(0, 4).map(({ career, reason }) => (
              <div
                key={career.id}
                className="rounded-xl border border-slate-800 bg-[#090D16] p-3.5 text-xs"
              >
                <p className="font-semibold text-white">{career.title}</p>
                <p className="mt-0.5 text-teal-300">{REALM_MAP[career.categoryId].name}</p>
                <p className="mt-1 text-slate-400">{reason}</p>
              </div>
            ))}
          </div>

          {savedOpps.length > 0 && (
            <div className="border-t border-slate-800 pt-3">
              <p className="text-xs font-semibold text-slate-300">
                Bookmarked Opportunities ({savedOpps.length})
              </p>
              <ul className="mt-1.5 space-y-1 text-xs text-teal-300">
                {savedOpps.map((o) => (
                  <li key={o.id}>• {o.title}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      {/* Row 3: Personal Projects + Reflections */}
      <section className="space-y-4 rounded-2xl border border-slate-800 bg-[#111827]/95 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-['Outfit'] text-lg font-semibold text-white">
            <FolderGit2 className="h-5 w-5 text-teal-300" />
            Projects & Creative Artifacts
          </h2>
          <button
            type="button"
            onClick={() => setShowProjectForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-400/15 px-4 py-2 text-xs font-semibold text-teal-200 hover:bg-teal-400 hover:text-slate-950 print:hidden"
          >
            <Plus className="h-4 w-4" />
            <span>Add Project</span>
          </button>
        </div>

        {showProjectForm && (
          <form
            onSubmit={handleSaveProject}
            className="space-y-4 rounded-xl border border-slate-700 bg-[#090D16] p-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="id-proj-title" className="block text-xs font-medium text-slate-300">
                  Project Title
                </label>
                <input
                  id="id-proj-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={100}
                  placeholder="e.g. Community Nutrition Poster Series"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="id-proj-realm" className="block text-xs font-medium text-slate-300">
                  Career World
                </label>
                <select
                  id="id-proj-realm"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value as CareerCategoryId)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
                >
                  {CAREER_REALMS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="id-proj-summary" className="block text-xs font-medium text-slate-300">
                Summary
              </label>
              <textarea
                id="id-proj-summary"
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                maxLength={400}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="id-proj-link" className="block text-xs font-medium text-slate-300">
                Optional Link (https://...)
              </label>
              <input
                id="id-proj-link"
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-[#111827] px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CORE_SKILLS.map((sk) => {
                const active = skillsUsed.includes(sk.id);
                return (
                  <button
                    key={sk.id}
                    type="button"
                    onClick={() => toggleProjectSkill(sk.id)}
                    className={`rounded-lg border px-2.5 py-1 text-xs ${
                      active
                        ? 'border-teal-400 bg-teal-400/15 text-teal-200'
                        : 'border-slate-800 bg-[#111827] text-slate-400'
                    }`}
                  >
                    {sk.name}
                  </button>
                );
              })}
            </div>
            {formError && <p className="text-xs text-rose-400">{formError}</p>}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowProjectForm(false)}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-teal-400 px-4 py-1.5 text-xs font-semibold text-slate-950"
              >
                Save Project
              </button>
            </div>
          </form>
        )}

        {state.projects.length === 0 ? (
          <p className="text-sm text-slate-400">
            No personal projects added yet. Document any class assignment, research note, essay, artwork, or prototype.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {state.projects.map((p) => (
              <article
                key={p.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#090D16] p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-medium text-teal-300">
                        {REALM_MAP[p.categoryId].name}
                      </span>
                      <h3 className="font-['Outfit'] text-base font-semibold text-white">
                        {p.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteProject(p.id)}
                      aria-label={`Delete ${p.title}`}
                      className="text-slate-500 hover:text-rose-400 print:hidden"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">{p.summary}</p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-2.5 text-xs text-slate-400">
                  <span>{p.skillsUsed.map((s) => SKILL_MAP[s].name).join(' · ')}</span>
                  {p.linkUrl && isSafeHttpUrl(p.linkUrl) && (
                    <a
                      href={p.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-teal-300 hover:underline"
                    >
                      <span>Link</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-800 bg-[#111827]/95 p-6">
        <h2 className="flex items-center gap-2 font-['Outfit'] text-lg font-semibold text-white">
          <MessageSquarePlus className="h-5 w-5 text-amber-300" />
          Personal Reflections
        </h2>
        <form onSubmit={handleReflectionSubmit} className="flex flex-col gap-3 sm:flex-row print:hidden">
          <select
            value={refCategory}
            onChange={(e) => setRefCategory(e.target.value as CareerCategoryId)}
            aria-label="Reflection category"
            className="rounded-xl border border-slate-700 bg-[#090D16] px-3 py-2 text-xs text-white focus:border-teal-400 focus:outline-none"
          >
            {CAREER_REALMS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={refNote}
            onChange={(e) => setRefNote(e.target.value)}
            maxLength={280}
            placeholder="Record what energized or challenged you in any field..."
            className="flex-1 rounded-xl border border-slate-700 bg-[#090D16] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={refNote.trim().length < 5}
            className="rounded-xl bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950 disabled:opacity-50"
          >
            Save Note
          </button>
        </form>
        {state.reflections.length > 0 && (
          <div className="space-y-2">
            {state.reflections.map((r) => (
              <div
                key={r.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-[#090D16] px-4 py-3 text-sm"
              >
                <div>
                  <span className="text-xs font-semibold text-teal-300">
                    {REALM_MAP[r.categoryId].name}
                  </span>
                  <p className="mt-0.5 text-slate-200">{r.note}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteReflection(r.id)}
                  aria-label="Delete reflection"
                  className="text-slate-500 hover:text-rose-400 print:hidden"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
