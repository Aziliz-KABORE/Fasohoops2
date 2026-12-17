'use client';

import { RequireRole } from '../../../guards/RequireRole';
import { RequireValidatedClub } from '@/app/guards/RequireValidatedClub';
import ClubDashboardPage from '@/features/clubs/pages/ClubDashboardPage';

export default function ClubDashboardRoute() {
  return (
    <RequireRole allowedRoles={['CLUB']}>
      <RequireValidatedClub>
        <ClubDashboardPage />
      </RequireValidatedClub>
    </RequireRole>
  );
}
