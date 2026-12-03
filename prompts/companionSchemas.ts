import { z } from 'zod';

export const CompanionReplySchema = z.object({
  reply: z.string().min(15).max(1800),
  suggestedExperiences: z.array(z.string().min(2).max(80)).max(3),
  followUpQuestion: z.string().min(5).max(240),
});

export type CompanionReplyPayload = z.infer<typeof CompanionReplySchema>;
