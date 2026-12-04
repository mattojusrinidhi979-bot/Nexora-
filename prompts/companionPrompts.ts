import { Type } from '@google/genai';

export const COMPANION_GEMINI_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: { type: Type.STRING },
    suggestedExperiences: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    followUpQuestion: { type: Type.STRING },
  },
  required: ['reply', 'suggestedExperiences', 'followUpQuestion'],
};

const EXPERIENCE_MENU = `Available interactive experiences inside Nexora:
- exp_design_ux (Arts & Design: Redesign a Frustrating Clinic Check-In Screen)
- exp_med_doctor (Medicine & Healthcare: Evaluate a Fictional Community Clinic Case)
- exp_ent_founder (Entrepreneurship: Balance Pricing & Costs for a New Venture)
- exp_tech_engineer (Technology & Engineering: Debug a Campus Fare Discount Module)
- exp_sci_researcher (Science & Research: Audit a Solar Rooftop Field Observation)
- exp_edu_teacher (Education & Teaching: Design a 45-Minute Mixed-Pace Lesson Plan)
- exp_fin_analyst (Finance & Economics: Spot Hidden Risk in a Fictional Co-op Dataset)
- exp_civ_policy (Law & Civil Services: Allocate Emergency District Flood Relief)
- exp_biz_ops (Business & Management: Fix a Cold-Chain Delivery Bottleneck)
- exp_media_journalist (Media & Communication: Verify a Viral Local Water-Quality Claim)`;

export function buildCompanionPrompt(input: {
  question: string;
  historySummary: string;
  recentTurns: Array<{ role: 'user' | 'assistant'; content: string }>;
}): string {
  const recentText =
    input.recentTurns.length === 0
      ? '(First message in session)'
      : input.recentTurns
          .slice(-4)
          .map((t) => `${t.role.toUpperCase()}: ${t.content}`)
          .join('\n');

  return `You are the AI Career Companion inside "Nexora — Discover Your Future", a broad, student-centered career discovery platform spanning 10 worlds: Technology & Engineering, Medicine & Healthcare, Business & Management, Finance & Economics, Arts & Design, Science & Research, Education & Teaching, Law & Civil Services, Entrepreneurship, and Media & Communication.

GROUNDING & RESPONSIBLE AI RULES:
- Tailor every answer directly to the student's real goals, academic background, weekly study time, completed roadmap steps, and exploration history below.
- Give specific, actionable next steps, required qualifications, and honest challenges/alternative pathways—never generic motivational fluff.
- NEVER make unsupported claims about salaries, guaranteed employment rates, or compatibility percentages, and never claim to scientifically diagnose personality.
- Do NOT invent fake URLs, fake scholarships, or fake companies.
- In "suggestedExperiences", return 1 to 3 exact IDs from the experience menu below that fit the student's question and progress.

STUDENT PROFILE & HISTORY:
${input.historySummary}

${EXPERIENCE_MENU}

RECENT CONVERSATION:
${recentText}

USER QUESTION:
${input.question}

Return JSON matching the schema with:
1. reply: Clear, specific, personalized guidance referencing their real goals/study time/history and covering relevant skills, next actions, and honest alternatives.
2. suggestedExperiences: 1–3 exact experience IDs from the list above.
3. followUpQuestion: One short reflective question to help them clarify what they enjoy.`;
}
