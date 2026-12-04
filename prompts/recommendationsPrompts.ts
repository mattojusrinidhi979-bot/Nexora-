import { Type } from '@google/genai';

export const RECOMMENDATIONS_GEMINI_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING },
    recommendations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          careerTitle: { type: Type.STRING },
          categoryName: { type: Type.STRING },
          whyRelevant: { type: Type.STRING },
          requiredSkillsAndQualifications: { type: Type.STRING },
          nextSteps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          challengesAndAlternatives: { type: Type.STRING },
          experienceId: { type: Type.STRING },
        },
        required: [
          'careerTitle',
          'categoryName',
          'whyRelevant',
          'requiredSkillsAndQualifications',
          'nextSteps',
          'challengesAndAlternatives',
        ],
      },
    },
  },
  required: ['summary', 'recommendations'],
};

const VALID_EXPERIENCE_LIST = `Valid interactive Nexora experience IDs:
- exp_design_ux (UX / Product Designer)
- exp_med_doctor (Clinical Physician)
- exp_ent_founder (Venture Founder)
- exp_tech_engineer (Software & Systems Engineer)
- exp_sci_researcher (Environmental & Lab Researcher)
- exp_edu_teacher (STEM & Classroom Educator)
- exp_fin_analyst (Financial Analyst)
- exp_civ_policy (Public Policy & Civil Servant)
- exp_biz_ops (Operations & Supply Chain Strategist)
- exp_media_journalist (Science & Investigative Journalist)`;

export function buildRecommendationsPrompt(input: {
  historySummary: string;
  careerGoal: string;
  weeklyStudyHours: number;
  qualificationLevel: string;
  completedRoadmapSteps: number;
}): string {
  return `You are the personalized career guidance intelligence inside "Nexora — Discover Your Future".

Analyze the student's real profile, goals, available weekly study time, completed experiences, and demonstrated skills below, then return 3 specific, deeply actionable career recommendations.

STRICT GROUNDING & RESPONSIBLE AI RULES:
- Base every recommendation on the student's actual interests, career goal, academic background, study time (${input.weeklyStudyHours} hrs/week), and progress below.
- For EACH recommendation, explicitly provide all 4 parts:
  1. whyRelevant: Specific reason tied to their interests, goals, or enjoyed experiences.
  2. requiredSkillsAndQualifications: Honest skills and academic/training qualifications needed (calibrated to their current level: ${input.qualificationLevel}).
  3. nextSteps: 2–3 concrete actions sized realistically for ${input.weeklyStudyHours} study hours/week.
  4. challengesAndAlternatives: Honest challenges/trade-offs of the field AND realistic alternative or adjacent pathways.
- NEVER invent salary figures, employment guarantees, compatibility percentages, or fake URLs/organizations.
- Never claim to diagnose personality scientifically.
- Optionally map "experienceId" to one of the valid Nexora IDs below when relevant.

STUDENT PROFILE & PROGRESS:
${input.historySummary}
Career Goal: ${input.careerGoal || 'Exploring broad options before specializing'}
Current Qualification Level: ${input.qualificationLevel}
Available Study Time: ${input.weeklyStudyHours} hours/week
Completed Roadmap Steps: ${input.completedRoadmapSteps}

${VALID_EXPERIENCE_LIST}

Return valid JSON matching the exact schema.`;
}
