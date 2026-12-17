import { describe, expect, it } from 'vitest';
import { formatFcfa, formatHeightCm, maskBurkinaPhone } from './formatters';
import { isAllowedVideoUrl } from './validators';

describe('formatters & validators', () => {
  it('formate les montants en FCFA', () => {
    expect(formatFcfa(15000)).toContain('FCFA');
    expect(formatHeightCm(192)).toBe('192 cm');
    expect(maskBurkinaPhone('+22670123456')).toBe('+226 ** ** ** 56');
  });

  it('valide uniquement les URLs vidéo HTTPS autorisées', () => {
    expect(isAllowedVideoUrl('https://www.youtube.com/watch?v=abc')).toBe(true);
    expect(isAllowedVideoUrl('http://www.youtube.com/watch?v=abc')).toBe(false);
    expect(isAllowedVideoUrl('https://evil.example/video.mp4')).toBe(false);
  });
});
