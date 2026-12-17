import { describe, expect, it } from 'vitest';
import { allowedVideoUrlSchema, burkinaPhoneSchema, isAllowedVideoUrl } from './validators';

describe('validateurs partagés', () => {
  it('accepte les numéros burkinabè à 8 chiffres, avec ou sans indicatif', () => {
    expect(burkinaPhoneSchema.safeParse('  +22670123456  ').success).toBe(true);
    expect(burkinaPhoneSchema.safeParse('70123456').success).toBe(true);
    expect(burkinaPhoneSchema.safeParse('+2267012345').success).toBe(false);
    expect(burkinaPhoneSchema.safeParse('22670123456').success).toBe(false);
  });

  it('n’autorise que les hôtes vidéo HTTPS connus', () => {
    expect(isAllowedVideoUrl('https://youtu.be/abc')).toBe(true);
    expect(isAllowedVideoUrl('https://PLAYER.VIMEO.COM/video/1')).toBe(true);
    expect(isAllowedVideoUrl('http://youtube.com/watch?v=abc')).toBe(false);
    expect(isAllowedVideoUrl('https://youtube.com.evil.test/video')).toBe(false);
    expect(isAllowedVideoUrl('pas-une-url')).toBe(false);
  });

  it('expose le même contrôle sous forme de schéma Zod', () => {
    expect(allowedVideoUrlSchema.safeParse(' https://vimeo.com/123 ').success).toBe(true);
    expect(allowedVideoUrlSchema.safeParse('https://dailymotion.com/video/1').success).toBe(false);
  });
});
