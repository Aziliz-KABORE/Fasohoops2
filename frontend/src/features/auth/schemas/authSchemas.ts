import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().pipe(z.email({ error: 'Adresse e-mail invalide.' })),
  password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères.'),
});

export const registerSchema = z.object({
  role: z.enum(['PLAYER', 'CLUB', 'COACH', 'AGENT', 'GUARDIAN']),
  fullName: z.string().trim().min(2, 'Nom complet requis (2 caractères minimum).').max(100),
  email: z.string().trim().pipe(z.email({ error: 'Adresse e-mail invalide.' })),
  city: z.string().trim().min(2, 'Ville requise.').max(60),
  password: z.string().min(10, 'Le mot de passe doit contenir au moins 10 caractères.').max(128),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
