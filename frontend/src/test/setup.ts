import '@testing-library/jest-dom/vitest';
import type { ComponentProps } from 'react';
import { vi } from 'vitest';

vi.mock('next/link', async () => {
  const React = await import('react');
  return {
    default: ({ href, ...props }: ComponentProps<'a'> & { href: string }) =>
      React.createElement('a', { href, ...props }),
  };
});

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useParams: () => ({ id: 'test-player' }),
  useRouter: () => ({
    back: vi.fn(),
    forward: vi.fn(),
    prefetch: vi.fn(),
    push: vi.fn(),
    refresh: vi.fn(),
    replace: vi.fn(),
  }),
}));
