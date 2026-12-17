import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PublicLayout } from '@/app/layouts/PublicLayout';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('PublicLayout smoke test', () => {
  it('affiche le logo FasoHoops .BF', () => {
    renderWithProviders(
      <PublicLayout>
        <div />
      </PublicLayout>,
    );
    expect(screen.getAllByText('FasoHoops').length).toBeGreaterThan(0);
    expect(screen.getAllByText('.BF').length).toBeGreaterThan(0);
  });
});
