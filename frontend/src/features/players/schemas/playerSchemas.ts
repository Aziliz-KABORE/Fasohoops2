import { z } from 'zod';

export const playerFilterSchema = z.object({
  q: z.string().trim().max(80).optional(),
  position: z
    .enum(['POINT_GUARD', 'SHOOTING_GUARD', 'SMALL_FORWARD', 'POWER_FORWARD', 'CENTER'])
    .optional(),
  level: z.enum(['DEBUTANT', 'INTERMEDIAIRE', 'AVANCE', 'SEMI_PRO', 'PRO']).optional(),
  city: z.string().trim().max(60).optional(),
});

export type PlayerFilterValues = z.infer<typeof playerFilterSchema>;
