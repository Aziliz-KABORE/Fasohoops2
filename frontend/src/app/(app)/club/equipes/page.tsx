'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, Lock, Plus, ShieldCheck, Trash2, Users } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import type { ClubSquad, PlayerPosition } from '@/api/contract';
import { mapToAppError } from '@/api/http/errorMapper';
import { clubPlatformApi } from '@/api/platform/platformApi';
import { RequireRole } from '@/app/guards/RequireRole';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { AccountStatusBanner } from '@/shared/components/AccountStatusGate';
import { POSITION_LABELS } from '@/shared/data/showcaseData';
import { getStatusCapabilities } from '@/shared/lib/accountStatus';
import { cn } from '@/shared/lib/cn';
import { formatHeightCm } from '@/shared/lib/formatters';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';

type SquadCategory = 'Toutes' | ClubSquad;

function ClubTeamsContent() {
  const { user } = useAuthSession();
  const queryClient = useQueryClient();
  const capabilities = getStatusCapabilities(user);
  const [category, setCategory] = useState<SquadCategory>('Toutes');
  const [showAddForm, setShowAddForm] = useState(false);
  const [fullName, setFullName] = useState('');
  const [position, setPosition] = useState<PlayerPosition>('SMALL_FORWARD');
  const [squad, setSquad] = useState<ClubSquad>('SENIOR_ELITE');
  const [heightCm, setHeightCm] = useState('192');
  const [formError, setFormError] = useState<string | null>(null);

  const { data: roster = [], isLoading } = useQuery({
    queryKey: ['club-team-members', user?.id],
    queryFn: () => clubPlatformApi.listTeamMembers(),
    enabled: Boolean(user?.id),
  });

  const addMutation = useMutation({
    mutationFn: () =>
      clubPlatformApi.addTeamMember({
        fullName: fullName.trim(),
        position,
        squad,
        heightCm: heightCm ? Number(heightCm) : null,
        febbaLicensed: true,
      }),
    onSuccess: async () => {
      setFullName('');
      setShowAddForm(false);
      setFormError(null);
      await queryClient.invalidateQueries({ queryKey: ['club-team-members'] });
    },
    onError: (err) => {
      setFormError(mapToAppError(err).message);
    },
  });

  const removeMutation = useMutation({
    mutationFn: (memberId: string) => clubPlatformApi.removeTeamMember(memberId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['club-team-members'] });
    },
  });

  const visibleRoster = roster
    .filter((player) => (capabilities.canAccessMinors ? true : player.squad !== 'U18_ESPOIRS'))
    .filter((player) => (category === 'Toutes' ? true : player.squad === category));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <Badge tone="orange">Gestion d&apos;effectifs</Badge>
          <h1 className="text-2xl font-extrabold text-brand-navy dark:text-white sm:text-3xl">
            Équipes &amp; Effectifs du club
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Organisez vos groupes Senior Élite et U18 Espoirs directement en base de données.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!capabilities.canMutate}
            onClick={() => {
              setShowAddForm((prev) => !prev);
            }}
          >
            {capabilities.canMutate ? (
              <Plus className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Lock className="h-4 w-4" aria-hidden="true" />
            )}
            Ajouter un joueur
          </Button>
          <Link href={ROUTES.clubDashboard}>
            <Button variant="primary" size="sm">
              Tableau de bord club
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </div>

      <AccountStatusBanner user={user} />

      {showAddForm && capabilities.canMutate ? (
        <Card className="space-y-4">
          <h2 className="text-base font-extrabold text-brand-navy dark:text-white">
            Nouveau membre d&apos;effectif
          </h2>
          {formError ? (
            <p role="alert" className="text-xs font-semibold text-red-600">
              {formError}
            </p>
          ) : null}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (fullName.trim().length < 2) return;
              addMutation.mutate();
            }}
            className="grid gap-3 sm:grid-cols-4"
          >
            <Input
              label="Nom complet"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
              }}
              required
            />
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="member-position"
                className="text-sm font-semibold text-brand-navy dark:text-slate-200"
              >
                Poste
              </label>
              <select
                id="member-position"
                value={position}
                onChange={(e) => {
                  setPosition(e.target.value as PlayerPosition);
                }}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#0D111D] dark:text-white"
              >
                <option value="POINT_GUARD">Meneur</option>
                <option value="SHOOTING_GUARD">Arrière</option>
                <option value="SMALL_FORWARD">Ailier</option>
                <option value="POWER_FORWARD">Ailier Fort</option>
                <option value="CENTER">Pivot</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="member-squad"
                className="text-sm font-semibold text-brand-navy dark:text-slate-200"
              >
                Catégorie
              </label>
              <select
                id="member-squad"
                value={squad}
                onChange={(e) => {
                  setSquad(e.target.value as ClubSquad);
                }}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#0D111D] dark:text-white"
              >
                <option value="SENIOR_ELITE">Senior Élite</option>
                {capabilities.canAccessMinors ? (
                  <option value="U18_ESPOIRS">U18 Espoirs</option>
                ) : null}
              </select>
            </div>
            <Input
              label="Taille (cm)"
              type="number"
              min={80}
              max={260}
              value={heightCm}
              onChange={(e) => {
                setHeightCm(e.target.value);
              }}
            />
            <div className="flex gap-2 sm:col-span-4">
              <Button type="submit" variant="primary" size="sm" loading={addMutation.isPending}>
                Enregistrer dans l&apos;effectif
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowAddForm(false);
                }}
              >
                Annuler
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'Toutes', label: 'Toutes' },
            { id: 'SENIOR_ELITE', label: 'Senior Élite' },
            { id: 'U18_ESPOIRS', label: 'U18 Espoirs' },
          ] as const
        )
          .filter((cat) => (capabilities.canAccessMinors ? true : cat.id !== 'U18_ESPOIRS'))
          .map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategory(cat.id);
              }}
              className={cn(
                'min-h-[40px] rounded-pill px-4 text-sm font-bold transition-colors',
                category === cat.id
                  ? 'bg-brand-orange text-white'
                  : 'border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-surface-cardDark dark:text-slate-300',
              )}
            >
              {cat.label}
            </button>
          ))}
      </div>

      {isLoading ? (
        <p className="text-sm text-slate-500">Chargement de l&apos;effectif...</p>
      ) : visibleRoster.length === 0 ? (
        <Card className="p-6 text-sm text-slate-600 dark:text-slate-300">
          Aucun joueur enregistré dans cet effectif pour le moment.
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleRoster.map((member) => (
            <Card key={member.id} interactive className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-navy text-base font-extrabold text-white dark:bg-brand-orange">
                    {member.fullName.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-brand-navy dark:text-white">
                      {member.fullName}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {POSITION_LABELS[member.position]}
                    </p>
                  </div>
                </div>
                <Badge tone={member.squad === 'U18_ESPOIRS' ? 'gold' : 'orange'}>
                  {member.squad === 'U18_ESPOIRS' ? 'U18 Espoirs' : 'Senior Élite'}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs dark:bg-[#0D111D]">
                <div>
                  <span className="text-slate-400">Taille</span>
                  <p className="font-bold text-brand-navy dark:text-white">
                    {formatHeightCm(member.heightCm)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Licence</span>
                  <p className="inline-flex items-center gap-1 font-bold text-emerald-600">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    {member.febbaLicensed ? 'OK' : 'En cours'}
                  </p>
                </div>
              </div>

              <div className="flex justify-between gap-2">
                {member.playerAccountId ? (
                  <Link href={ROUTES.playerDetail(member.playerAccountId)} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      Fiche scouting
                    </Button>
                  </Link>
                ) : (
                  <span className="text-xs text-slate-400">Membre interne</span>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={`Retirer ${member.fullName}`}
                  disabled={!capabilities.canMutate || removeMutation.isPending}
                  onClick={() => {
                    removeMutation.mutate(member.id);
                  }}
                >
                  <Trash2 className="h-4 w-4 text-red-500" aria-hidden="true" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ClubTeamsRoute() {
  return (
    <RequireRole allowedRoles={['CLUB']}>
      <ClubTeamsContent />
    </RequireRole>
  );
}
