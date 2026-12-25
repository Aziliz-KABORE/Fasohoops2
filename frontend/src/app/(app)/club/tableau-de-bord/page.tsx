'use client';

import { RequireRole } from '../../../guards/RequireRole';
import ClubDashboardPage from '@/features/clubs/pages/ClubDashboardPage';

export default function ClubDashboardRoute() {
  return (
    <RequireRole allowedRoles={['CLUB']}>
      <ClubDashboardPage />
    </RequireRole>
  );
}
