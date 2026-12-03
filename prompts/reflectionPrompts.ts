import { Type } from '@google/genai';

export const REFLECTION_GEMINI_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    whatWentWell: { type: Type.STRING },
    whatWasChallenging: { type: Type.STRING },
    skillsPracticed: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    whatToTryNext: { type: Type.STRING },
    relatedCareers: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: [
    'whatWentWell',
    'whatWasChallenging',
    'skillsPracticed',
    'whatToTryNext',
    'relatedCareers',
  ],
};

export function buildMissionReflectionPrompt(input: {
  missionTitle: string;
  fieldName: string;
  scenario: string;
  accuracyScore: number;
  userSummaryAnswer: string;
  userReflectionNote: string;
  skillsPracticed: string[];
  solutionExplanation: string;
}): string {
  return `You are the reflection guide inside "CareerOS — Discover Your Future".

A student just completed a fictional, beginner-friendly career experience. Generate an encouraging, honest reflection strictly grounded in their real submission below.

RULES:
- Base everything ONLY on the actual choices, score, and note provided below.
- Do NOT claim to know unverified personality traits or guarantee future career outcomes.
- Do NOT invent external URLs, courses, or organizations.
- Keep each field clear, practical, and inviting for curious learners.

EXPERIENCE DATA:
- Career World: ${input.fieldName}
- Activity Title: ${input.missionTitle}
- Scenario: ${input.scenario}
- Skills Practiced: ${input.skillsPracticed.join(', ')}
- Deterministic Accuracy Score: ${input.accuracyScore}/100
- Submitted Choices/Summary: ${input.userSummaryAnswer}
- Personal Reflection Note: ${input.userReflectionNote || '(No personal note entered)'}
- Ground-Truth Explanation: ${input.solutionExplanation}

Return JSON matching the schema with:
1. whatWentWell: Specific strength observed from their submission/score.
2. whatWasChallenging: Key nuance or trade-off from this activity.
3. skillsPracticed: Array of 2–4 clear skill names practiced.
4. whatToTryNext: One concrete next experience or comparison idea across our 10 career worlds.
5. relatedCareers: 2–3 relevant career titles across Technology & Engineering, Medicine & Healthcare, Business & Management, Finance & Economics, Arts & Design, Science & Research, Education & Teaching, Law & Civil Services, Entrepreneurship, or Media & Communication.`;
}
