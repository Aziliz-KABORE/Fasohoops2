'use client';

import { RequireRole } from '../../../guards/RequireRole';
import { SectionPlaceholder } from '../../../SectionPlaceholder';

export default function AdminValidationsRoute() {
  return (
    <RequireRole allowedRoles={['ADMIN']}>
      <SectionPlaceholder title="Validations FEBBA" />
    </RequireRole>
  );
}
