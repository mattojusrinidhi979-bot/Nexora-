import { z } from 'zod';

export const CareerRecommendationItemSchema = z.object({
  careerTitle: z.string().min(2).max(120),
  categoryName: z.string().min(2).max(80),
  whyRelevant: z.string().min(15).max(500),
  requiredSkillsAndQualifications: z.string().min(15).max(500),
  nextSteps: z.array(z.string().min(5).max(200)).min(2).max(4),
  challengesAndAlternatives: z.string().min(15).max(500),
  experienceId: z.string().max(60).optional(),
});

export const RecommendationsBundleSchema = z.object({
  summary: z.string().min(15).max(500),
  recommendations: z.array(CareerRecommendationItemSchema).min(2).max(4),
});

export type RecommendationsBundlePayload = z.infer<typeof RecommendationsBundleSchema>;
