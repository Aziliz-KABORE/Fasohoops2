import { z } from 'zod';

const emailSchema = z
  .string()
  .trim()
  .min(1, 'Adresse e-mail requise.')
  .pipe(z.email('Format d’adresse e-mail invalide.'));

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères.'),
});

export const registerSchema = z.object({
  role: z.enum(['PLAYER', 'CLUB', 'COACH', 'AGENT', 'GUARDIAN']),
  fullName: z.string().trim().min(2, 'Nom complet requis (2 caractères minimum).').max(100),
  email: emailSchema,
  city: z.string().trim().min(2, 'Ville requise.').max(60),
  password: z.string().min(10, 'Le mot de passe doit contenir au moins 10 caractères.').max(128),
  position: z.string().optional(),
  level: z.string().optional(),
  heightCm: z.string().optional(),
  clubName: z.string().max(120).optional(),
  league: z.string().max(60).optional(),
  registrationNumber: z.string().max(80).optional(),
  certificationLevel: z.string().max(60).optional(),
  experienceYears: z.string().optional(),
  specialty: z.string().max(120).optional(),
  agencyName: z.string().max(120).optional(),
  licenseNumber: z.string().max(80).optional(),
});

export const mfaVerifySchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Le code TOTP doit contenir 6 chiffres.'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type MfaVerifyFormValues = z.infer<typeof mfaVerifySchema>;
