import { CompanionReplySchema } from '../../prompts/companionSchemas';
import { AIReflectionResponseSchema } from '../../prompts/reflectionSchemas';
import { CAREER_OPTIONS, CAREER_REALMS, REALM_MAP, SKILL_MAP } from '../data/careerWorldData';
import { CAREER_EXPERIENCES } from '../data/experiencesData';
import type { AIReflection, CareerExperience, ExplorerJourneyState } from '../types/world';
import { buildHistorySummaryForAI, computeDemonstratedSkills } from '../utils/worldEngine';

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
    : `Open the Career Comparison Lab to compare ${experience.roleTitle} side-by-side with another field.`;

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
}): Promise<AIReflection> {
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

    if (!response.ok) return buildFallbackReflection(params);
    const raw = await response.json();
    const parsed = AIReflectionResponseSchema.safeParse(raw);
    if (!parsed.success) return buildFallbackReflection(params);
    return { ...parsed.data, generatedBy: 'gemini' };
  } catch {
    return buildFallbackReflection(params);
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

  // Match keywords across the 10 realms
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
      ? `Looking at your exploration so far (${state.completedExperiences.length} experience${state.completedExperiences.length === 1 ? '' : 's'} completed${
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
      : 'Since you are just starting your journey inside CareerOS, ';

  if (matchedRealms.length > 0) {
    const primary = matchedRealms[0];
    const careers = CAREER_OPTIONS.filter((c) => c.categoryId === primary.id);
    const suggested = matchedRealms.slice(0, 2).map((r) => r.featuredExperienceId);
    return {
      reply: `${historyLine}${primary.name} centers on this core mission: ${primary.tagline} Inside CareerOS, you can step into roles like ${careers.map((c) => c.title).join(' or ')} and test real day-to-day decisions firsthand before committing.`,
      suggestedExperiences: suggested,
      followUpQuestion: `Would you rather solve a hands-on ${primary.shortName} scenario now, or compare ${careers[0]?.title} side-by-side against another field?`,
      source: 'fallback',
    };
  }

  // Recommend unexplored realms
  const doneIds = new Set(state.completedExperiences.map((e) => e.experienceId));
  const nextExps = CAREER_EXPERIENCES.filter((e) => !doneIds.has(e.id)).slice(0, 2);
  const fallbackIds =
    nextExps.length > 0
      ? nextExps.map((e) => e.id)
      : ['exp_med_doctor', 'exp_design_ux'];

  return {
    reply: `${historyLine}a helpful way to discover what genuinely fits you is contrasting two very different styles of thinking—for example, human-centered design or clinical problem-solving versus financial analysis or civic policy. Try one short 5-minute experience in an unfamiliar world and notice what kind of puzzle gives you energy.`,
    suggestedExperiences: fallbackIds,
    followUpQuestion: 'What part of a problem excites you most: investigating clues, helping people directly, designing clarity, or weighing big trade-offs?',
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
      return buildFallbackCompanionReply(question, state);
    }

    const raw = await response.json();
    const parsed = CompanionReplySchema.safeParse(raw);
    if (!parsed.success) {
      return buildFallbackCompanionReply(question, state);
    }

    // Keep only valid experience IDs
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
    return buildFallbackCompanionReply(question, state);
  }
}
