import { z } from 'zod';

export const createOfferSchema = z.object({
  title: z.string().trim().min(4, 'Titre requis (4 caractères minimum).').max(120),
  position: z.enum(['POINT_GUARD', 'SHOOTING_GUARD', 'SMALL_FORWARD', 'POWER_FORWARD', 'CENTER']),
  level: z.enum(['DEBUTANT', 'INTERMEDIAIRE', 'AVANCE', 'SEMI_PRO', 'PRO']),
  description: z.string().trim().min(10, 'Description requise (10 caractères minimum).').max(1000),
});

export type CreateOfferValues = z.infer<typeof createOfferSchema>;
