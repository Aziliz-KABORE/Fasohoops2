import { z } from 'zod';

const ALLOWED_VIDEO_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'youtu.be',
  'vimeo.com',
  'player.vimeo.com',
]);

export const burkinaPhoneSchema = z
  .string()
  .trim()
  .regex(/^(?:\+226)?\d{8}$/, 'Numéro burkinabè invalide (8 chiffres requis, ex. +22670123456).');

export function isAllowedVideoUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') {
      return false;
    }
    return ALLOWED_VIDEO_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export const allowedVideoUrlSchema = z
  .string()
  .trim()
  .refine(isAllowedVideoUrl, 'Seuls les liens HTTPS YouTube ou Vimeo sont autorisés.');
