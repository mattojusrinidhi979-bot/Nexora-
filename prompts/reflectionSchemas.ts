import { z } from 'zod';

export const AIReflectionResponseSchema = z.object({
  whatWentWell: z.string().min(10).max(500),
  whatWasChallenging: z.string().min(10).max(500),
  skillsPracticed: z.array(z.string().min(2).max(60)).min(1).max(6),
  whatToTryNext: z.string().min(10).max(400),
  relatedCareers: z.array(z.string().min(2).max(60)).min(1).max(4),
});

export type AIReflectionPayload = z.infer<typeof AIReflectionResponseSchema>;
