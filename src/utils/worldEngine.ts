import {
  CAREER_MAP,
  CAREER_OPTIONS,
  CAREER_REALMS,
  CORE_SKILLS,
  REALM_MAP,
  SKILL_MAP,
} from '../data/careerWorldData';
import { CAREER_EXPERIENCES } from '../data/experiencesData';
import type {
  CareerCategoryId,
  CareerExperience,
  CareerOption,
  CompletedExperienceRecord,
  CoreSkillId,
  EarnedMilestone,
  ExplorerJourneyState,
  LearningPathway,
  QualificationLevel,
  ScenarioRoadmapStep,
  SimulatedCareerScenario,
} from '../types/world';

export const WORLD_STORAGE_KEY = 'nexora_discovery_world_v1';

export interface SkillEvidenceSummary {
  skillId: CoreSkillId;
  name: string;
  summary: string;
  demonstratedScore: number;
  selfNoted: boolean;
  activitiesCount: number;
  evidence: Array<{
    experienceId: string;
    experienceTitle: string;
    categoryId: CareerCategoryId;
    accuracyScore: number;
    completedAt: string;
  }>;
}

export interface InterestSuggestion {
  career: CareerOption;
  reason: string;
  signalStrength: number;
}

export const QUALIFICATION_LABELS: Record<QualificationLevel, string> = {
  high_school: 'High School / Pre-University',
  undergraduate: 'Undergraduate Student',
  graduate: 'Graduate / Postgrad',
  career_switcher: 'Career Switcher / Independent',
};

export const PATHWAY_LABELS: Record<LearningPathway, string> = {
  structured_degree: 'Structured Degree / Academic Track',
  portfolio_practice: 'Hands-On Portfolio & Projects',
  research_fellowship: 'Research Lab & Fellowship Track',
  certification_bridge: 'Focused Certification & Bridge Study',
};

export function isSafeHttpUrl(raw?: string): boolean {
  if (!raw || !raw.trim()) return false;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function createInitialJourney(): ExplorerJourneyState {
  return {
    name: 'Explorer',
    academicBackground: 'Undergraduate Student',
    qualificationLevel: 'undergraduate',
    careerGoal: 'Discover meaningful work by testing hands-on fields before specializing',
    weeklyStudyHours: 6,
    targetCareerId: 'career_ux_designer',
    activeLearningPathway: 'portfolio_practice',
    completedRoadmapStepIds: [],
    interestedCategories: [],
    exploredCategories: [],
    selfNotedSkills: [],
    completedExperiences: [],
    projects: [],
    reflections: [],
    savedOpportunityIds: [],
    companionHistory: [],
    timeline: [],
    lastUpdatedAt: new Date().toISOString(),
  };
}

export function createSampleJourney(): ExplorerJourneyState {
  const now = new Date();
  const t1 = new Date(now.getTime() - 1000 * 60 * 60 * 8).toISOString();
  const t2 = new Date(now.getTime() - 1000 * 60 * 60 * 3).toISOString();
  const t3 = new Date(now.getTime() - 1000 * 60 * 40).toISOString();

  return {
    name: 'Riya Nair',
    academicBackground: 'Undergraduate Student',
    qualificationLevel: 'undergraduate',
    careerGoal: 'Combine healthcare empathy with accessible human-centered product design',
    weeklyStudyHours: 8,
    targetCareerId: 'career_ux_designer',
    activeLearningPathway: 'portfolio_practice',
    completedRoadmapStepIds: ['career_ux_designer_portfolio_practice_step1'],
    interestedCategories: ['medicine_healthcare', 'arts_design', 'science_research'],
    exploredCategories: ['medicine_healthcare', 'arts_design', 'finance_economics'],
    selfNotedSkills: ['empathy_communication'],
    completedExperiences: [
      {
        experienceId: 'exp_med_doctor',
        categoryId: 'medicine_healthcare',
        roleTitle: 'Clinical Physician',
        experienceTitle: 'Evaluate a Fictional Community Clinic Case',
        accuracyScore: 100,
        enjoyment: 'loved',
        userAnswerSummary: 'Recognized orthostatic pulse jump + dehydration pattern and prioritized safe hydration & targeted rule-out labs.',
        userReflectionNote: 'I really liked connecting physical vitals with what the runner experienced outdoors.',
        completedAt: t1,
        aiReflection: {
          whatWentWell:
            'You connected the orthostatic pulse increase, blood pressure drop, and low fluid intake accurately while prioritizing safe stabilization first.',
          whatWasChallenging:
            'Real clinical cases often include overlapping symptoms where ruling out infection remains essential alongside treating dehydration.',
          skillsPracticed: ['Analytical Reasoning', 'Empathy & Communication', 'Judgment & Ethics'],
          whatToTryNext:
            'Try "Audit a Solar Rooftop Field Observation" in Science & Research or "Redesign a Frustrating Clinic Check-In Screen" in Arts & Design.',
          relatedCareers: ['Clinical Physician', 'Public Health Specialist', 'Science Researcher'],
          generatedBy: 'fallback',
        },
      },
      {
        experienceId: 'exp_design_ux',
        categoryId: 'arts_design',
        roleTitle: 'UX / Product Designer',
        experienceTitle: 'Redesign a Frustrating Clinic Check-In Screen',
        accuracyScore: 100,
        enjoyment: 'loved',
        userAnswerSummary: 'Prioritized >=4.5:1 text contrast, non-destructive form validation, and 48px labeled buttons.',
        userReflectionNote: 'Combining healthcare accessibility with clean design felt deeply rewarding.',
        completedAt: t2,
        aiReflection: {
          whatWentWell:
            'You selected both high-impact accessibility fixes—protecting stressed visitors from unreadable text and lost form entries.',
          whatWasChallenging:
            'Balancing visual calm with large, unmistakable labels requires resisting unnecessary decorative animation.',
          skillsPracticed: ['Creative Problem Solving', 'Empathy & Communication', 'Judgment & Ethics'],
          whatToTryNext:
            'Compare "Public Health & Epidemiology Specialist" and "UX / Product Designer" in the What-If Simulator.',
          relatedCareers: ['UX / Product Designer', 'Instructional Designer', 'Public Health Specialist'],
          generatedBy: 'fallback',
        },
      },
    ],
    projects: [
      {
        id: 'proj_sample_clinic',
        title: 'Accessible Campus Health Map Prototype',
        categoryId: 'arts_design',
        summary: 'Sketched a high-contrast mobile guide helping first-year students locate campus clinics and hydration stations.',
        skillsUsed: ['creative_problem_solving', 'empathy_communication'],
        createdAt: t3,
      },
    ],
    reflections: [
      {
        id: 'ref_sample_1',
        categoryId: 'medicine_healthcare',
        note: 'Enjoyed solving human-centered diagnostic puzzles far more than I expected.',
        createdAt: t2,
      },
    ],
    savedOpportunityIds: ['opp_openwho', 'opp_nptel_internships'],
    companionHistory: [
      {
        id: 'msg_sample_1',
        role: 'assistant',
        content:
          'Welcome to Nexora, Riya! Because you loved both the fictional Community Clinic Case and the Clinic Check-In UX Redesign, you might enjoy roles bridging healthcare and human-centered design—such as Public Health Specialist or Clinical UX Designer.',
        suggestedExperiences: ['exp_sci_researcher', 'exp_edu_teacher'],
        source: 'fallback',
        createdAt: t3,
      },
    ],
    timeline: [
      {
        id: 'tl_1',
        timestamp: t1,
        kind: 'experience_completed',
        title: 'Completed: Evaluate a Fictional Community Clinic Case',
        detail: 'Medicine & Healthcare · 100% accuracy · Rated: Loved it',
        categoryId: 'medicine_healthcare',
      },
      {
        id: 'tl_2',
        timestamp: t2,
        kind: 'experience_completed',
        title: 'Completed: Redesign a Frustrating Clinic Check-In Screen',
        detail: 'Arts & Design · 100% accuracy · Rated: Loved it',
        categoryId: 'arts_design',
      },
      {
        id: 'tl_3',
        timestamp: t3,
        kind: 'project_added',
        title: 'Added Project: Accessible Campus Health Map Prototype',
        detail: 'Arts & Design',
        categoryId: 'arts_design',
      },
    ],
    lastUpdatedAt: t3,
  };
}

export function loadExplorerJourney(): ExplorerJourneyState {
  if (typeof window === 'undefined') return createInitialJourney();
  try {
    // Support seamless read migration from previous key if present
    const raw =
      window.localStorage.getItem(WORLD_STORAGE_KEY) ||
      window.localStorage.getItem('careeros_discovery_world_v1');
    if (!raw) return createInitialJourney();
    const parsed = JSON.parse(raw) as Partial<ExplorerJourneyState>;
    if (!parsed || typeof parsed !== 'object') return createInitialJourney();
    return {
      ...createInitialJourney(),
      ...parsed,
      weeklyStudyHours:
        typeof parsed.weeklyStudyHours === 'number' && parsed.weeklyStudyHours >= 2
          ? Math.min(30, parsed.weeklyStudyHours)
          : 6,
      completedRoadmapStepIds: Array.isArray(parsed.completedRoadmapStepIds)
        ? parsed.completedRoadmapStepIds
        : [],
      interestedCategories: Array.isArray(parsed.interestedCategories) ? parsed.interestedCategories : [],
      exploredCategories: Array.isArray(parsed.exploredCategories) ? parsed.exploredCategories : [],
      selfNotedSkills: Array.isArray(parsed.selfNotedSkills) ? parsed.selfNotedSkills : [],
      completedExperiences: Array.isArray(parsed.completedExperiences) ? parsed.completedExperiences : [],
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      reflections: Array.isArray(parsed.reflections) ? parsed.reflections : [],
      savedOpportunityIds: Array.isArray(parsed.savedOpportunityIds) ? parsed.savedOpportunityIds : [],
      companionHistory: Array.isArray(parsed.companionHistory) ? parsed.companionHistory : [],
      timeline: Array.isArray(parsed.timeline) ? parsed.timeline : [],
    };
  } catch {
    return createInitialJourney();
  }
}

export function saveExplorerJourney(state: ExplorerJourneyState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      WORLD_STORAGE_KEY,
      JSON.stringify({ ...state, lastUpdatedAt: new Date().toISOString() })
    );
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function scoreExperienceAttempt(
  exp: CareerExperience,
  input: {
    selectedIds?: string[];
    selectedLineNumbers?: number[];
    selectedOptionId?: string;
    sliderValues?: Record<string, number>;
    allocations?: Record<string, number>;
    sequenceOrder?: string[];
  }
): { accuracyScore: number; summaryAnswer: string } {
  if (exp.mechanic === 'audit_select' && exp.optionCards) {
    const picked = new Set(input.selectedIds ?? []);
    const right = exp.optionCards.filter((o) => o.isRecommended).map((o) => o.id);
    const wrong = exp.optionCards.filter((o) => !o.isRecommended).map((o) => o.id);
    const hits = right.filter((id) => picked.has(id)).length;
    const misses = wrong.filter((id) => picked.has(id)).length;
    const raw = right.length > 0 ? (hits / right.length) * 100 - misses * 30 : 0;
    const accuracyScore = Math.max(0, Math.min(100, Math.round(raw)));
    const titles = exp.optionCards.filter((o) => picked.has(o.id)).map((o) => o.title);
    return {
      accuracyScore,
      summaryAnswer: titles.length > 0 ? `Selected: ${titles.join(' | ')}` : 'No options selected.',
    };
  }

  if (exp.mechanic === 'code_debug' && exp.codeLines && exp.codeFixOptions) {
    const pickedLines = new Set(input.selectedLineNumbers ?? []);
    const buggy = exp.codeLines.filter((l) => l.isBuggy).map((l) => l.lineNumber);
    const clean = exp.codeLines.filter((l) => !l.isBuggy).map((l) => l.lineNumber);
    const hits = buggy.filter((n) => pickedLines.has(n)).length;
    const falseAlarms = clean.filter((n) => pickedLines.has(n)).length;
    const lineScore = buggy.length > 0 ? Math.max(0, (hits / buggy.length) * 50 - falseAlarms * 10) : 0;
    const fix = exp.codeFixOptions.find((f) => f.id === input.selectedOptionId);
    const accuracyScore = Math.max(0, Math.min(100, Math.round(lineScore + (fix?.isCorrect ? 50 : 0))));
    return {
      accuracyScore,
      summaryAnswer: `Flagged lines [${Array.from(pickedLines).join(', ') || 'none'}]; Fix: ${fix?.label ?? 'none'}.`,
    };
  }

  if (exp.mechanic === 'data_inspect' && exp.dataChoices) {
    const chosen = exp.dataChoices.find((c) => c.id === input.selectedOptionId);
    return {
      accuracyScore: chosen?.isCorrect ? 100 : 35,
      summaryAnswer: chosen?.label ?? 'No interpretation selected.',
    };
  }

  if (exp.mechanic === 'tradeoff_sliders' && exp.sliders) {
    const vals = input.sliderValues ?? {};
    let inTarget = 0;
    for (const s of exp.sliders) {
      const v = vals[s.id] ?? s.defaultValue;
      if (v >= s.targetMin && v <= s.targetMax) inTarget += 1;
    }
    const price = vals.meal_price ?? 90;
    const orders = vals.daily_orders ?? 40;
    const marketing = vals.marketing_budget ?? 12000;
    const monthlyNet = (price - 85) * orders * 30 - 15000 - marketing;
    const score = Math.round((inTarget / Math.max(1, exp.sliders.length)) * 60 + (monthlyNet > 0 ? 40 : 0));
    return {
      accuracyScore: Math.max(0, Math.min(100, score)),
      summaryAnswer: `Price ₹${price}/meal, ${orders} orders/day, Marketing ₹${marketing}/mo => Net ₹${monthlyNet.toLocaleString('en-IN')}/mo.`,
    };
  }

  if (exp.mechanic === 'budget_allocate' && exp.allocationBuckets) {
    const alloc = input.allocations ?? {};
    const total = exp.allocationBuckets.reduce((sum, b) => sum + (alloc[b.id] ?? 0), 0);
    const cap = exp.allocationBudget ?? 100;
    const metFloor = exp.allocationBuckets.filter((b) => (alloc[b.id] ?? 0) >= b.recommendedMin).length;
    const budgetScore = total === cap ? 40 : Math.max(0, 40 - Math.abs(cap - total));
    const floorScore = (metFloor / exp.allocationBuckets.length) * 60;
    return {
      accuracyScore: Math.max(0, Math.min(100, Math.round(budgetScore + floorScore))),
      summaryAnswer: `Allocated ${total}/${cap} units (${metFloor}/${exp.allocationBuckets.length} wards met critical floor).`,
    };
  }

  if (exp.mechanic === 'lesson_sequence' && exp.idealSequenceOrder && exp.sequencePool) {
    const order = input.sequenceOrder ?? [];
    let matches = 0;
    exp.idealSequenceOrder.forEach((id, idx) => {
      if (order[idx] === id) matches += 1;
    });
    const accuracyScore = Math.round((matches / exp.idealSequenceOrder.length) * 100);
    const labels = order.map((id) => exp.sequencePool?.find((s) => s.id === id)?.title ?? id);
    return {
      accuracyScore,
      summaryAnswer: `Lesson flow: ${labels.join(' -> ')}`,
    };
  }

  return { accuracyScore: 50, summaryAnswer: 'Completed experience.' };
}

export function computeDemonstratedSkills(state: ExplorerJourneyState): SkillEvidenceSummary[] {
  const bestByExp = new Map<string, CompletedExperienceRecord>();
  for (const rec of state.completedExperiences) {
    const existing = bestByExp.get(rec.experienceId);
    if (!existing || rec.accuracyScore > existing.accuracyScore) {
      bestByExp.set(rec.experienceId, rec);
    }
  }

  return CORE_SKILLS.map((skill) => {
    const evidence: SkillEvidenceSummary['evidence'] = [];
    let scoreSum = 0;

    for (const rec of bestByExp.values()) {
      const exp = CAREER_EXPERIENCES.find((e) => e.id === rec.experienceId);
      if (!exp || !exp.skillsDemonstrated.includes(skill.id)) continue;
      evidence.push({
        experienceId: exp.id,
        experienceTitle: exp.title,
        categoryId: exp.categoryId,
        accuracyScore: rec.accuracyScore,
        completedAt: rec.completedAt,
      });
      scoreSum += rec.accuracyScore;
    }

    const totalForSkill = CAREER_EXPERIENCES.filter((e) =>
      e.skillsDemonstrated.includes(skill.id)
    ).length;
    const denom = Math.min(3, Math.max(1, totalForSkill));
    const demonstratedScore =
      evidence.length === 0 ? 0 : Math.min(100, Math.round(scoreSum / denom));

    return {
      skillId: skill.id,
      name: skill.name,
      summary: skill.summary,
      demonstratedScore,
      selfNoted: state.selfNotedSkills.includes(skill.id),
      activitiesCount: evidence.length,
      evidence,
    };
  });
}

export function computeInterestSuggestions(state: ExplorerJourneyState): InterestSuggestion[] {
  const skills = computeDemonstratedSkills(state);
  const skillScoreMap = new Map<CoreSkillId, number>();
  for (const s of skills) skillScoreMap.set(s.skillId, s.demonstratedScore);

  const lovedCategories = new Set(
    state.completedExperiences.filter((r) => r.enjoyment === 'loved').map((r) => r.categoryId)
  );
  const curiousCategories = new Set(
    state.completedExperiences.filter((r) => r.enjoyment === 'curious').map((r) => r.categoryId)
  );
  const dislikedCategories = new Set(
    state.completedExperiences.filter((r) => r.enjoyment === 'not_for_me').map((r) => r.categoryId)
  );
  const goalText = state.careerGoal.toLowerCase();

  const scored: InterestSuggestion[] = CAREER_OPTIONS.map((career) => {
    let points = 0;
    const reasons: string[] = [];

    if (career.id === state.targetCareerId) {
      points += 20;
      reasons.push('Your active roadmap target');
    }

    if (lovedCategories.has(career.categoryId)) {
      points += 40;
      reasons.push(`You loved hands-on work in ${REALM_MAP[career.categoryId].shortName}`);
    } else if (curiousCategories.has(career.categoryId)) {
      points += 20;
      reasons.push(`You felt curious exploring ${REALM_MAP[career.categoryId].shortName}`);
    }

    if (state.interestedCategories.includes(career.categoryId)) {
      points += 25;
      reasons.push('Selected in your interest profile');
    }

    if (dislikedCategories.has(career.categoryId)) {
      points -= 25;
    }

    // Check keyword alignment with explicit careerGoal text
    const careerTokens = `${career.title} ${REALM_MAP[career.categoryId].name}`.toLowerCase();
    if (
      goalText.length > 4 &&
      careerTokens.split(/\s+/).some((w) => w.length > 4 && goalText.includes(w))
    ) {
      points += 18;
      reasons.push('Matches your stated career goal');
    }

    const matchedSkills = career.skillsRequired.filter((sid) => (skillScoreMap.get(sid) ?? 0) >= 50);
    if (matchedSkills.length > 0) {
      points += matchedSkills.length * 12;
      reasons.push(`Demonstrated ${matchedSkills.map((id) => SKILL_MAP[id].name).join(' & ')}`);
    }

    return {
      career,
      signalStrength: Math.max(0, points),
      reason:
        reasons.length > 0
          ? reasons.join(' · ')
          : `Fresh cross-field frontier in ${REALM_MAP[career.categoryId].name}`,
    };
  });

  return scored
    .sort((a, b) => b.signalStrength - a.signalStrength)
    .slice(0, 6);
}

/**
 * Interactive Career What-If Simulator & Time-Calibrated Roadmap Generator.
 * Dynamically adapts required skills, roadmap phases, study duration, and next steps
 * to qualification level, weekly study hours, learning pathway, and real user progress.
 */
export function simulateCareerScenario(params: {
  careerId: string;
  qualificationLevel: QualificationLevel;
  weeklyStudyHours: number;
  learningPathway: LearningPathway;
  state: ExplorerJourneyState;
}): SimulatedCareerScenario {
  const career = CAREER_MAP[params.careerId] ?? CAREER_OPTIONS[0];
  const realm = REALM_MAP[career.categoryId];
  const hours = Math.max(2, Math.min(30, Math.round(params.weeklyStudyHours || 6)));

  const skills = computeDemonstratedSkills(params.state);
  const scoreMap = new Map<CoreSkillId, number>();
  for (const s of skills) scoreMap.set(s.skillId, s.demonstratedScore);

  const demonstratedSkillsReady = career.skillsRequired.filter(
    (sid) => (scoreMap.get(sid) ?? 0) >= 50
  );
  const prioritySkillsToBuild = career.skillsRequired.filter(
    (sid) => (scoreMap.get(sid) ?? 0) < 50
  );

  // Base effort hours adjusted by qualification & pathway (honest learning-time estimate, never job guarantee)
  const qualMultiplier: Record<QualificationLevel, number> = {
    high_school: 1.25,
    undergraduate: 1.0,
    graduate: 0.85,
    career_switcher: 0.95,
  };
  const pathwayBaseHours: Record<LearningPathway, number> = {
    structured_degree: 240,
    portfolio_practice: 120,
    research_fellowship: 150,
    certification_bridge: 96,
  };

  const skillCreditReduction = demonstratedSkillsReady.length * 12;
  const totalStudyHoursNeeded = Math.max(
    48,
    Math.round(pathwayBaseHours[params.learningPathway] * qualMultiplier[params.qualificationLevel] - skillCreditReduction)
  );
  const totalEstimatedWeeks = Math.max(4, Math.ceil(totalStudyHoursNeeded / hours));

  const p1Weeks = Math.max(2, Math.round(totalEstimatedWeeks * 0.32));
  const p2Weeks = Math.max(2, Math.round(totalEstimatedWeeks * 0.38));
  const p3Weeks = Math.max(2, totalEstimatedWeeks - p1Weeks - p2Weeks);

  const primaryBuildSkill = SKILL_MAP[prioritySkillsToBuild[0] ?? career.skillsRequired[0]].name;
  const secondarySkill = SKILL_MAP[career.skillsRequired[1] ?? career.skillsRequired[0]].name;
  const prefix = `${career.id}_${params.learningPathway}`;

  const pathwayDescriptions: Record<LearningPathway, string> = {
    structured_degree: `Builds deep academic foundations through formal coursework (${career.educationAndPreparation}), reinforced at ${hours} hrs/week.`,
    portfolio_practice: `Focuses on tangible, documented work samples and real-world problem solving in ${realm.name} at ${hours} hrs/week.`,
    research_fellowship: `Emphasizes primary literature reading, structured inquiry, and mentored lab/policy fellowships at ${hours} hrs/week.`,
    certification_bridge: `Prioritizes focused foundational courses and practical skill bridges tailored for rapid cross-field exploration at ${hours} hrs/week.`,
  };

  const roadmapSteps: ScenarioRoadmapStep[] = [
    {
      id: `${prefix}_step1`,
      phase: 'Phase 1: Foundations',
      title: `Experience ${career.title} Thinking Firsthand`,
      detail: `Complete Nexora’s hands-on "${realm.shortName}" simulation and note which sub-tasks energize you.`,
      estimatedWeeks: Math.max(1, Math.round(p1Weeks * 0.35)),
      linkedExperienceId: career.experienceId,
    },
    {
      id: `${prefix}_step2`,
      phase: 'Phase 1: Foundations',
      title: `Strengthen ${primaryBuildSkill} Fundamentals`,
      detail:
        params.qualificationLevel === 'high_school'
          ? `Explore beginner conceptual guides (${career.verifiedResources[0]?.title ?? 'official resources'}) before committing to a college major.`
          : `Study core concepts via ${career.verifiedResources[0]?.title ?? 'verified academic modules'} (~${hours} hrs/wk).`,
      estimatedWeeks: Math.max(1, p1Weeks - Math.max(1, Math.round(p1Weeks * 0.35))),
    },
    {
      id: `${prefix}_step3`,
      phase: 'Phase 2: Applied Practice',
      title: `Practice ${secondarySkill} on Real Mini-Cases`,
      detail:
        params.learningPathway === 'research_fellowship'
          ? 'Summarize 2 open papers or public datasets and write a short critique of their methodology.'
          : 'Tackle 2–3 structured exercises or community case critiques and document what failed or improved.',
      estimatedWeeks: p2Weeks,
    },
    {
      id: `${prefix}_step4`,
      phase: 'Phase 3: Real-World Portfolio',
      title:
        params.learningPathway === 'structured_degree'
          ? `Apply Through Campus Projects or ${career.careerOpportunities[0]}`
          : `Publish 1 Original ${realm.shortName} Artifact to Your Identity`,
      detail: `Combine ${career.skillsRequired.map((s) => SKILL_MAP[s].name).join(' + ')} into a shareable artifact and explore ${career.careerOpportunities.join(' or ')}.`,
      estimatedWeeks: p3Weeks,
    },
  ];

  const nextSteps: string[] = [
    `Try the interactive experience for ${career.title} if you have not scored >= 80% yet.`,
    `Dedicate ${hours} hrs/week starting with ${primaryBuildSkill} via ${career.verifiedResources[0]?.title ?? 'verified starter guides'}.`,
    `Check matching opportunities for ${QUALIFICATION_LABELS[params.qualificationLevel]} in Nexora’s Opportunity Explorer.`,
  ];

  const challengesAndAlternatives: string[] = [
    ...career.challengesAndResponsibilities,
    params.learningPathway === 'structured_degree'
      ? `Alternative pathway: If a full degree feels premature, test "${PATHWAY_LABELS.portfolio_practice}" first with a 4-week mini-project.`
      : `Alternative pathway: Pair hands-on work with "${PATHWAY_LABELS.structured_degree}" or mentored fellowships if formal credentials are required (e.g., clinical medicine or bar law).`,
  ];

  return {
    careerId: career.id,
    careerTitle: career.title,
    categoryId: career.categoryId,
    qualificationLevel: params.qualificationLevel,
    weeklyStudyHours: hours,
    learningPathway: params.learningPathway,
    totalEstimatedWeeks,
    demonstratedSkillsReady,
    prioritySkillsToBuild,
    pathwaySummary: pathwayDescriptions[params.learningPathway],
    roadmapSteps,
    nextSteps,
    challengesAndAlternatives,
  };
}

export function evaluateMilestones(state: ExplorerJourneyState): EarnedMilestone[] {
  const uniqueExps = new Set(state.completedExperiences.map((r) => r.experienceId));
  const uniqueCategories = new Set(state.completedExperiences.map((r) => r.categoryId));
  const lovedCount = state.completedExperiences.filter((r) => r.enjoyment === 'loved').length;
  const firstAt = state.completedExperiences[0]?.completedAt;

  return [
    {
      id: 'ms_first_exp',
      title: 'First Career Experience',
      description: 'Completed your first hands-on professional activity.',
      unlocked: uniqueExps.size >= 1,
      unlockedAt: firstAt,
    },
    {
      id: 'ms_broad_explorer',
      title: 'Cross-World Explorer',
      description: 'Completed interactive experiences in 3 or more distinct career worlds.',
      unlocked: uniqueCategories.size >= 3,
      unlockedAt:
        uniqueCategories.size >= 3
          ? state.completedExperiences[state.completedExperiences.length - 1]?.completedAt
          : undefined,
    },
    {
      id: 'ms_spark_found',
      title: 'Curiosity Spark Recorded',
      description: 'Marked at least 1 completed activity as work you genuinely enjoyed.',
      unlocked: lovedCount >= 1,
      unlockedAt: state.completedExperiences.find((r) => r.enjoyment === 'loved')?.completedAt,
    },
    {
      id: 'ms_roadmap_mover',
      title: 'Roadmap Momentum',
      description: 'Completed at least 1 milestone on your active personalized career roadmap.',
      unlocked: state.completedRoadmapStepIds.length >= 1,
      unlockedAt: state.completedRoadmapStepIds.length >= 1 ? state.lastUpdatedAt : undefined,
    },
    {
      id: 'ms_project_creator',
      title: 'Personal Project Documented',
      description: 'Added at least 1 real project or experiment to your Career Identity.',
      unlocked: state.projects.length >= 1,
      unlockedAt: state.projects[0]?.createdAt,
    },
    {
      id: 'ms_world_traveler',
      title: 'Half the World Explored',
      description: 'Explored at least 5 of the 10 career worlds on the Discovery Map.',
      unlocked: state.exploredCategories.length >= 5,
      unlockedAt: state.exploredCategories.length >= 5 ? state.lastUpdatedAt : undefined,
    },
  ];
}

export function buildHistorySummaryForAI(state: ExplorerJourneyState): string {
  const explored =
    state.exploredCategories.map((id) => REALM_MAP[id]?.name ?? id).join(', ') || 'None yet';
  const interests =
    state.interestedCategories.map((id) => REALM_MAP[id]?.name ?? id).join(', ') || 'None selected';
  const completed =
    state.completedExperiences.length === 0
      ? 'No experiences completed yet'
      : state.completedExperiences
          .slice(-6)
          .map(
            (r) =>
              `${r.roleTitle} (${REALM_MAP[r.categoryId].shortName}, ${r.accuracyScore}% accuracy, enjoyment: ${r.enjoyment})`
          )
          .join('; ');
  const skills =
    computeDemonstratedSkills(state)
      .filter((s) => s.demonstratedScore > 0)
      .map((s) => `${s.name} (${s.demonstratedScore}%)`)
      .join(', ') || 'None demonstrated yet';
  const targetCareer = CAREER_MAP[state.targetCareerId]?.title ?? 'Undecided / Exploring';

  return `Explorer: ${state.name} (${state.academicBackground} · ${QUALIFICATION_LABELS[state.qualificationLevel]})
Stated Career Goal: ${state.careerGoal}
Active Target Career & Pathway: ${targetCareer} via ${PATHWAY_LABELS[state.activeLearningPathway]}
Weekly Study Time Budget: ${state.weeklyStudyHours} hours/week
Completed Roadmap Steps: ${state.completedRoadmapStepIds.length}
Explored Worlds: ${explored}
Selected Interest Realms: ${interests}
Completed Professional Experiences: ${completed}
Demonstrated Skills: ${skills}
Personal Reflections Count: ${state.reflections.length}`;
}

export function getAllCareerRealmsCount(): number {
  return CAREER_REALMS.length;
}
