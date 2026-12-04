import { CompanionReplySchema } from '../../prompts/companionSchemas';
import { RecommendationsBundleSchema } from '../../prompts/recommendationsSchemas';
import { AIReflectionResponseSchema } from '../../prompts/reflectionSchemas';
import {
  CAREER_MAP,
  CAREER_OPTIONS,
  CAREER_REALMS,
  REALM_MAP,
  SKILL_MAP,
} from '../data/careerWorldData';
import { CAREER_EXPERIENCES } from '../data/experiencesData';
import type {
  AIReflection,
  AIRecommendationsBundle,
  CareerExperience,
  ExplorerJourneyState,
  StructuredCareerRecommendation,
} from '../types/world';
import {
  buildHistorySummaryForAI,
  computeDemonstratedSkills,
  computeInterestSuggestions,
  QUALIFICATION_LABELS,
  simulateCareerScenario,
} from '../utils/worldEngine';

function buildFallbackReflection(params: {
  experience: CareerExperience;
  accuracyScore: number;
  userSummaryAnswer: string;
  userReflectionNote: string;
}): AIReflection {
  const { experience, accuracyScore, userSummaryAnswer, userReflectionNote } = params;
  const realm = REALM_MAP[experience.categoryId];
  const skillNames = experience.skillsDemonstrated.map((id) => SKILL_MAP[id]?.name ?? id);

  const peerRoles = CAREER_OPTIONS.filter(
    (c) =>
      c.categoryId !== experience.categoryId &&
      c.skillsRequired.some((s) => experience.skillsDemonstrated.includes(s))
  )
    .slice(0, 3)
    .map((c) => c.title);

  const crossExp = CAREER_EXPERIENCES.find(
    (e) =>
      e.categoryId !== experience.categoryId &&
      e.skillsDemonstrated.some((s) => experience.skillsDemonstrated.includes(s))
  );

  const whatWentWell =
    accuracyScore >= 85
      ? `You scored ${accuracyScore}% stepping into "${experience.roleTitle}" (${userSummaryAnswer}) by applying ${skillNames.join(' & ')}.`
      : accuracyScore >= 55
        ? `You picked up strong signals (${accuracyScore}% accuracy) working through this ${realm.name} challenge (${userSummaryAnswer}).`
        : `You tested an unfamiliar real-world ${realm.name} scenario (${userSummaryAnswer})—trying hands-on work early is the clearest way to learn what resonates.`;

  const whatWasChallenging =
    accuracyScore === 100
      ? `Even at 100% accuracy here, real ${experience.roleTitle} work requires double-checking human trade-offs${userReflectionNote ? `—and your note ("${userReflectionNote.slice(0, 90)}") reflects thoughtful awareness.` : '.'}`
      : `Look closely at the trade-off explained in the solution: ${experience.keyTakeaway}`;

  const whatToTryNext = crossExp
    ? `Try "${crossExp.title}" (${REALM_MAP[crossExp.categoryId].shortName}) to see how ${skillNames[0]} feels in a completely different profession.`
    : `Open the Comparison & What-If Lab to simulate ${experience.roleTitle} alongside another pathway.`;

  return {
    whatWentWell,
    whatWasChallenging,
    skillsPracticed: skillNames,
    whatToTryNext,
    relatedCareers: peerRoles.length > 0 ? peerRoles : [experience.roleTitle],
    generatedBy: 'fallback',
  };
}

export async function requestExperienceReflection(params: {
  experience: CareerExperience;
  accuracyScore: number;
  userSummaryAnswer: string;
  userReflectionNote: string;
}): Promise<AIReflection & { errorNotice?: string }> {
  const { experience, accuracyScore, userSummaryAnswer, userReflectionNote } = params;
  const realm = REALM_MAP[experience.categoryId];
  const skillsPracticed = experience.skillsDemonstrated.map((id) => SKILL_MAP[id]?.name ?? id);

  try {
    const response = await fetch('/api/ai/mission-reflection', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        missionTitle: experience.title,
        fieldName: realm.name,
        scenario: experience.scenario,
        accuracyScore,
        userSummaryAnswer,
        userReflectionNote,
        skillsPracticed,
        solutionExplanation: experience.expertExplanation,
      }),
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      return {
        ...buildFallbackReflection(params),
        errorNotice:
          typeof errBody.error === 'string'
            ? `Live Gemini reflection unavailable (${errBody.error}). Showing grounded local guide.`
            : 'Live Gemini reflection unavailable. Showing grounded local guide.',
      };
    }
    const raw = await response.json();
    const parsed = AIReflectionResponseSchema.safeParse(raw);
    if (!parsed.success) {
      return {
        ...buildFallbackReflection(params),
        errorNotice: 'Live AI reflection format mismatch. Showing grounded local guide.',
      };
    }
    return { ...parsed.data, generatedBy: 'gemini' };
  } catch {
    return {
      ...buildFallbackReflection(params),
      errorNotice: 'Network connection unavailable for live Gemini reflection. Showing grounded local guide.',
    };
  }
}

function buildFallbackCompanionReply(
  question: string,
  state: ExplorerJourneyState
): { reply: string; suggestedExperiences: string[]; followUpQuestion: string; source: 'fallback' } {
  const q = question.toLowerCase();
  const topSkills = computeDemonstratedSkills(state)
    .filter((s) => s.demonstratedScore > 0)
    .sort((a, b) => b.demonstratedScore - a.demonstratedScore);

  const loved = state.completedExperiences.filter((e) => e.enjoyment === 'loved');
  const targetCareer = CAREER_MAP[state.targetCareerId];

  const matchedRealms = CAREER_REALMS.filter((r) => {
    const tokens = `${r.name} ${r.tagline}`.toLowerCase();
    return (
      q.includes(r.shortName.toLowerCase()) ||
      (q.includes('medic') || q.includes('doctor') || q.includes('health')
        ? r.id === 'medicine_healthcare'
        : false) ||
      (q.includes('design') || q.includes('ux') || q.includes('art')
        ? r.id === 'arts_design'
        : false) ||
      (q.includes('teach') || q.includes('educat') ? r.id === 'education_teaching' : false) ||
      (q.includes('financ') || q.includes('econ') || q.includes('money')
        ? r.id === 'finance_economics'
        : false) ||
      (q.includes('law') || q.includes('civil') || q.includes('policy')
        ? r.id === 'law_civil_services'
        : false) ||
      (q.includes('journal') || q.includes('media') || q.includes('story')
        ? r.id === 'media_communication'
        : false) ||
      (q.includes('start') || q.includes('entrepre') || q.includes('business')
        ? r.id === 'entrepreneurship' || r.id === 'business_management'
        : false) ||
      (q.includes('scien') || q.includes('research') || q.includes('climate')
        ? r.id === 'science_research'
        : false) ||
      (q.includes('tech') || q.includes('engin') || q.includes('software')
        ? r.id === 'technology_engineering'
        : false) ||
      tokens.split(/\s+/).some((w) => w.length > 4 && q.includes(w))
    );
  });

  const historyLine =
    state.completedExperiences.length > 0
      ? `Looking at your Nexora profile (${QUALIFICATION_LABELS[state.qualificationLevel]}, ${state.weeklyStudyHours} hrs/week study plan, ${state.completedExperiences.length} experience${state.completedExperiences.length === 1 ? '' : 's'} completed${
          loved.length > 0
            ? `, and you especially enjoyed ${loved.map((l) => l.roleTitle).join(' & ')}`
            : ''
        }${
          topSkills.length > 0
            ? `, demonstrating ${topSkills
                .slice(0, 2)
                .map((s) => `${s.name} (${s.demonstratedScore}%)`)
                .join(' and ')}`
            : ''
        }), `
      : `Based on your current Nexora setup (${QUALIFICATION_LABELS[state.qualificationLevel]}, ${state.weeklyStudyHours} hrs/week${
          targetCareer ? `, active target: ${targetCareer.title}` : ''
        }), `;

  if (matchedRealms.length > 0) {
    const primary = matchedRealms[0];
    const careers = CAREER_OPTIONS.filter((c) => c.categoryId === primary.id);
    const suggested = matchedRealms.slice(0, 2).map((r) => r.featuredExperienceId);
    return {
      reply: `${historyLine}${primary.name} centers on this core mission: ${primary.tagline} Inside Nexora, you can step into roles like ${careers.map((c) => c.title).join(' or ')} and test real day-to-day decisions before committing—plus simulate how ${state.weeklyStudyHours} hrs/week maps into a multi-phase roadmap.`,
      suggestedExperiences: suggested,
      followUpQuestion: `Would you rather test a hands-on ${primary.shortName} scenario now, or run a What-If roadmap comparison for ${careers[0]?.title}?`,
      source: 'fallback',
    };
  }

  const doneIds = new Set(state.completedExperiences.map((e) => e.experienceId));
  const nextExps = CAREER_EXPERIENCES.filter((e) => !doneIds.has(e.id)).slice(0, 2);
  const fallbackIds =
    nextExps.length > 0
      ? nextExps.map((e) => e.id)
      : ['exp_med_doctor', 'exp_design_ux'];

  return {
    reply: `${historyLine}a practical next move aligned with your goal ("${state.careerGoal}") is contrasting two distinct styles of work—then checking the What-If Simulator in Compare Lab to see which priority skills fit your ${state.weeklyStudyHours} hrs/week budget.`,
    suggestedExperiences: fallbackIds,
    followUpQuestion: 'Which trade-off matters more to you right now: building hands-on portfolio artifacts quickly, or investing in formal academic specialization?',
    source: 'fallback',
  };
}

export async function askCareerCompanion(params: {
  question: string;
  state: ExplorerJourneyState;
}): Promise<{
  reply: string;
  suggestedExperiences: string[];
  followUpQuestion: string;
  source: 'gemini' | 'fallback';
  errorNotice?: string;
}> {
  const { question, state } = params;
  const historySummary = buildHistorySummaryForAI(state);
  const recentTurns = state.companionHistory.slice(-4).map((m) => ({
    role: m.role,
    content: m.content,
  }));

  try {
    const response = await fetch('/api/ai/companion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question,
        historySummary,
        recentTurns,
      }),
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      const notice =
        typeof errBody.error === 'string'
          ? `Live Gemini Companion unavailable (${errBody.error}). Showing grounded offline guide.`
          : 'Live Gemini Companion unavailable. Showing grounded offline guide.';
      return { ...buildFallbackCompanionReply(question, state), errorNotice: notice };
    }

    const raw = await response.json();
    const parsed = CompanionReplySchema.safeParse(raw);
    if (!parsed.success) {
      return {
        ...buildFallbackCompanionReply(question, state),
        errorNotice: 'Companion response failed validation. Showing grounded offline guide.',
      };
    }

    const validIds = new Set(CAREER_EXPERIENCES.map((e) => e.id));
    const filteredSuggestions = parsed.data.suggestedExperiences.filter((id) => validIds.has(id));

    return {
      reply: parsed.data.reply,
      suggestedExperiences:
        filteredSuggestions.length > 0
          ? filteredSuggestions
          : [CAREER_EXPERIENCES[0].id],
      followUpQuestion: parsed.data.followUpQuestion,
      source: 'gemini',
    };
  } catch {
    return {
      ...buildFallbackCompanionReply(question, state),
      errorNotice: 'Network connection unavailable. Showing grounded offline guide.',
    };
  }
}

function buildFallbackRecommendations(state: ExplorerJourneyState): AIRecommendationsBundle {
  const topSuggestions = computeInterestSuggestions(state).slice(0, 3);
  const qualLabel = QUALIFICATION_LABELS[state.qualificationLevel];

  const recommendations: StructuredCareerRecommendation[] = topSuggestions.map(({ career, reason }) => {
    const realm = REALM_MAP[career.categoryId];
    const scenario = simulateCareerScenario({
      careerId: career.id,
      qualificationLevel: state.qualificationLevel,
      weeklyStudyHours: state.weeklyStudyHours,
      learningPathway: state.activeLearningPathway,
      state,
    });
    const skillNames = career.skillsRequired.map((id) => SKILL_MAP[id].name).join(', ');
    const nextSteps = scenario.nextSteps.slice(0, 3);

    return {
      careerTitle: career.title,
      categoryName: realm.name,
      whyRelevant: `${reason}. Connects to your stated goal ("${state.careerGoal}") and explores ${realm.tagline.toLowerCase()}`,
      requiredSkillsAndQualifications: `Key skills: ${skillNames}. Typical preparation: ${career.educationAndPreparation} Calibrated for your ${qualLabel} stage (~${scenario.totalEstimatedWeeks} weeks at ${state.weeklyStudyHours} hrs/week).`,
      nextSteps,
      challengesAndAlternatives: scenario.challengesAndAlternatives.join(' '),
      experienceId: career.experienceId,
    };
  });

  return {
    summary: `Tailored local guidance for ${state.name} (${qualLabel}, ${state.weeklyStudyHours} hrs/week) focusing on "${state.careerGoal}". Use the live Gemini button when an API key is configured for deeper custom synthesis.`,
    recommendations,
    generatedBy: 'fallback',
    generatedAt: new Date().toISOString(),
  };
}

export async function requestPersonalizedRecommendations(state: ExplorerJourneyState): Promise<{
  bundle: AIRecommendationsBundle;
  errorNotice?: string;
}> {
  const historySummary = buildHistorySummaryForAI(state);

  try {
    const response = await fetch('/api/ai/recommendations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        historySummary,
        careerGoal: state.careerGoal,
        weeklyStudyHours: state.weeklyStudyHours,
        qualificationLevel: QUALIFICATION_LABELS[state.qualificationLevel],
        completedRoadmapSteps: state.completedRoadmapStepIds.length,
      }),
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      const reason =
        typeof errBody.error === 'string'
          ? `Live Gemini recommendations unavailable (${errBody.error}). Showing transparent local guidance.`
          : 'Live Gemini recommendations unavailable. Showing transparent local guidance.';
      return {
        bundle: buildFallbackRecommendations(state),
        errorNotice: reason,
      };
    }

    const raw = await response.json();
    const parsed = RecommendationsBundleSchema.safeParse(raw);
    if (!parsed.success) {
      return {
        bundle: buildFallbackRecommendations(state),
        errorNotice: 'Live AI recommendations failed schema validation. Showing local guidance.',
      };
    }

    const validIds = new Set(CAREER_EXPERIENCES.map((e) => e.id));
    const cleanedRecs = parsed.data.recommendations.map((rec) => ({
      ...rec,
      experienceId: rec.experienceId && validIds.has(rec.experienceId) ? rec.experienceId : undefined,
    }));

    return {
      bundle: {
        summary: parsed.data.summary,
        recommendations: cleanedRecs,
        generatedBy: 'gemini',
        generatedAt: new Date().toISOString(),
      },
    };
  } catch {
    return {
      bundle: buildFallbackRecommendations(state),
      errorNotice: 'Network connection unavailable for live Gemini recommendations. Showing transparent local guidance.',
    };
  }
}
