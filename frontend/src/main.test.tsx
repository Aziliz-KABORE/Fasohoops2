import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './main';

describe('App smoke test', () => {
  it('affiche le titre FasoHoops', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'FasoHoops' })).toBeInTheDocument();
  });
});
