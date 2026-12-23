'use client';

import {
  Activity,
  Award,
  Check,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Flame,
  Lock,
  MapPin,
  Ruler,
  Save,
  Share2,
  ShieldCheck,
  Sparkles,
  Trophy,
  Video,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useAuthSession } from '@/app/providers';
import { ROUTES } from '@/app/routes';
import { ShotChartSvg } from '@/shared/components/ShotChartSvg';
import { fr } from '@/shared/i18n/fr';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';

type ProfileTab = 'overview' | 'performance' | 'career' | 'security';

interface EditableProfile {
  fullName: string;
  jerseyNumber: string;
  position: string;
  secondaryPosition: string;
  clubName: string;
  city: string;
  heightCm: string;
  weightKg: string;
  wingspanCm: string;
  dominantHand: 'Droite' | 'Gauche' | 'Ambidextre';
  licenseNumber: string;
  bio: string;
  videoUrl: string;
}

const skillMetrics = [
  { label: 'Tir extérieur (3PT & Mi-distance)', score: 86 },
  { label: 'Pénétration & Finition au cercle', score: 91 },
  { label: 'Défense périmètre & Switch', score: 84 },
  { label: 'Rebond & Impact physique', score: 88 },
  { label: 'Vision de jeu & Pick-and-Roll', score: 79 },
];

const recentGames = [
  { opponent: 'vs Étoile Filante', result: 'V 82-74', pts: 24, reb: 9, ast: 4 },
  { opponent: '@ ASFB Bobo', result: 'V 79-71', pts: 19, reb: 11, ast: 2 },
  { opponent: 'vs RC Kadiogo', result: 'V 88-69', pts: 21, reb: 7, ast: 3 },
  { opponent: '@ JS Koudougou', result: 'D 73-76', pts: 16, reb: 8, ast: 2 },
];

export default function ProfileRoute() {
  const { user } = useAuthSession();
  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');
  const [isEditing, setIsEditing] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [newPassword, setNewPassword] = useState('');

  const [profile, setProfile] = useState<EditableProfile>({
    fullName: user?.fullName ?? 'Amadou Ouédraogo',
    jerseyNumber: '10',
    position: 'Ailier Fort (PF)',
    secondaryPosition: 'Ailier (SF)',
    clubName: 'AS Douanes Ouagadougou',
    city: 'Ouagadougou',
    heightCm: '198',
    weightKg: '89',
    wingspanCm: '207',
    dominantHand: 'Droite',
    licenseNumber: 'BF-2026-0142',
    bio: 'Joueur polyvalent formé à Ouagadougou, capable d’attaquer le cercle en transition, de défendre sur plusieurs postes et de sanctionner à 3 points en catch-and-shoot.',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  });

  const handleSaveProfile = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsEditing(false);
    setSavedNotice(true);
    setTimeout(() => {
      setSavedNotice(false);
    }, 2600);
  };

  const handleShareProfile = async () => {
    try {
      const publicUrl = `${window.location.origin}${ROUTES.playerDetail('plr-1')}`;
      await navigator.clipboard.writeText(publicUrl);
      setCopiedLink(true);
      setTimeout(() => {
        setCopiedLink(false);
      }, 2200);
    } catch {
      setCopiedLink(false);
    }
  };

  const handlePasswordChange = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newPassword.trim().length < 10) return;
    setNewPassword('');
    setPasswordSaved(true);
    setTimeout(() => {
      setPasswordSaved(false);
    }, 2600);
  };

  return (
    <div className="space-y-6">
      {/* Pro Athlete Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-brand-navy p-6 text-white shadow-elevated sm:p-8">
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-16 h-80 w-80 rounded-full bg-brand-orange/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-brand-gold/15 blur-3xl"
        />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-orange to-amber-500 text-3xl font-extrabold text-white shadow-glow">
              {profile.fullName.charAt(0).toUpperCase()}
              <span className="absolute -right-2 -bottom-2 rounded-xl border-2 border-brand-navy bg-brand-gold px-2 py-0.5 text-xs font-extrabold text-brand-navy">
                #{profile.jerseyNumber}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="orange">{user ? fr.roles[user.role] : 'Joueur'}</Badge>
                <Badge tone={user?.validationStatus === 'APPROVED' ? 'success' : 'gold'}>
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {user ? fr.statuses[user.validationStatus] : fr.statuses.APPROVED}
                </Badge>
                <span className="inline-flex items-center gap-1 rounded-pill bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-brand-gold">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Profil 92% complet
                </span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                {profile.fullName}
              </h1>

              <p className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-slate-300 sm:text-sm">
                <span className="font-semibold text-white">{profile.position}</span>
                <span>·</span>
                <span>{profile.clubName}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-brand-gold" aria-hidden="true" />
                  {profile.city}
                </span>
                <span>·</span>
                <span>Licence {profile.licenseNumber}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              className="border-white/25 bg-white/5 text-white hover:bg-white/15"
              onClick={() => {
                setIsEditing((prev) => !prev);
                setActiveTab('overview');
              }}
            >
              <Edit3 className="h-4 w-4" aria-hidden="true" />
              {isEditing ? 'Fermer l’édition' : 'Modifier le profil'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              className="border-white/25 bg-white/5 text-white hover:bg-white/15"
              onClick={() => {
                void handleShareProfile();
              }}
            >
              {copiedLink ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  Lien copié
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  Partager
                </>
              )}
            </Button>

            <Link href={ROUTES.playerDetail('plr-1')}>
              <Button variant="primary" size="sm">
                Fiche publique
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Completion Progress Bar */}
        <div className="relative z-10 mt-6 border-t border-white/15 pt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-200">
              Indice de visibilité recruteurs (Profil Pro FEBBA)
            </span>
            <span className="font-extrabold text-brand-gold">92%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-brand-orange to-brand-gold" />
          </div>
        </div>
      </section>

      {savedNotice ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          Vos informations sportives ont été mises à jour pour votre espace.
        </div>
      ) : null}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Onglets du profil">
        {(
          [
            { id: 'overview', label: 'Aperçu & Mensurations' },
            { id: 'performance', label: 'Performance & Shot Chart' },
            { id: 'career', label: 'Palmarès & Parcours' },
            { id: 'security', label: 'Sécurité & Compte' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => {
              setActiveTab(tab.id);
            }}
            className={cn(
              'min-h-[42px] rounded-pill px-4 text-sm font-bold transition-all duration-ui',
              activeTab === tab.id
                ? 'bg-brand-orange text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-brand-orange/50 dark:border-slate-700 dark:bg-surface-cardDark dark:text-slate-300',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' ? (
        isEditing ? (
          <Card className="animate-fade-up">
            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-brand-navy dark:text-white">
                  Éditer ma fiche athlète
                </h2>
                <Badge tone="orange">Mode édition</Badge>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Input
                  label="Nom complet"
                  value={profile.fullName}
                  onChange={(e) => {
                    setProfile({ ...profile, fullName: e.target.value });
                  }}
                />
                <Input
                  label="Numéro de maillot"
                  value={profile.jerseyNumber}
                  onChange={(e) => {
                    setProfile({ ...profile, jerseyNumber: e.target.value });
                  }}
                />
                <Input
                  label="Poste principal"
                  value={profile.position}
                  onChange={(e) => {
                    setProfile({ ...profile, position: e.target.value });
                  }}
                />
                <Input
                  label="Club actuel"
                  value={profile.clubName}
                  onChange={(e) => {
                    setProfile({ ...profile, clubName: e.target.value });
                  }}
                />
                <Input
                  label="Ville"
                  value={profile.city}
                  onChange={(e) => {
                    setProfile({ ...profile, city: e.target.value });
                  }}
                />
                <Input
                  label="Taille (cm)"
                  value={profile.heightCm}
                  onChange={(e) => {
                    setProfile({ ...profile, heightCm: e.target.value });
                  }}
                />
                <Input
                  label="Poids (kg)"
                  value={profile.weightKg}
                  onChange={(e) => {
                    setProfile({ ...profile, weightKg: e.target.value });
                  }}
                />
                <Input
                  label="Envergure (cm)"
                  value={profile.wingspanCm}
                  onChange={(e) => {
                    setProfile({ ...profile, wingspanCm: e.target.value });
                  }}
                />
                <Input
                  label="Lien vidéo moments forts"
                  value={profile.videoUrl}
                  onChange={(e) => {
                    setProfile({ ...profile, videoUrl: e.target.value });
                  }}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="profile-bio"
                  className="text-sm font-medium text-brand-navy dark:text-slate-200"
                >
                  Biographie sportive &amp; objectifs
                </label>
                <textarea
                  id="profile-bio"
                  rows={3}
                  value={profile.bio}
                  onChange={(e) => {
                    setProfile({ ...profile, bio: e.target.value });
                  }}
                  className="rounded-xl border border-slate-300 bg-white p-3 text-sm text-brand-navy focus:border-brand-orange focus:outline-none dark:border-slate-600 dark:bg-[#0D111D] dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsEditing(false);
                  }}
                >
                  Annuler
                </Button>
                <Button type="submit" variant="primary">
                  <Save className="h-4 w-4" aria-hidden="true" />
                  Enregistrer les modifications
                </Button>
              </div>
            </form>
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left column: Measurables + Bio */}
            <div className="space-y-6 lg:col-span-7">
              <Card className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-brand-navy dark:text-white">
                    <Ruler className="h-5 w-5 text-brand-orange" aria-hidden="true" />
                    Mensurations &amp; Identité physique
                  </h2>
                  <Badge tone="neutral">Vérifié camp FEBBA</Badge>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-[#0D111D]">
                    <span className="text-[11px] font-semibold text-slate-400">Taille</span>
                    <p className="mt-1 text-lg font-extrabold text-brand-navy dark:text-white">
                      {profile.heightCm} cm
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-[#0D111D]">
                    <span className="text-[11px] font-semibold text-slate-400">Poids</span>
                    <p className="mt-1 text-lg font-extrabold text-brand-navy dark:text-white">
                      {profile.weightKg} kg
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-[#0D111D]">
                    <span className="text-[11px] font-semibold text-slate-400">Envergure</span>
                    <p className="mt-1 text-lg font-extrabold text-brand-orange">
                      {profile.wingspanCm} cm
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-[#0D111D]">
                    <span className="text-[11px] font-semibold text-slate-400">Main forte</span>
                    <p className="mt-1 text-lg font-extrabold text-brand-navy dark:text-white">
                      {profile.dominantHand}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Rapport de scouting personnel
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {profile.bio}
                  </p>
                </div>
              </Card>

              <Card className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-brand-navy dark:text-white">
                    <Video className="h-5 w-5 text-brand-orange" aria-hidden="true" />
                    Bande vidéo &amp; Highlights
                  </h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setIsEditing(true);
                    }}
                  >
                    Mettre à jour
                  </Button>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-[#0D111D]">
                  <div>
                    <p className="text-sm font-bold text-brand-navy dark:text-white">
                      Mixtape Saison Régulière 2026
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Clips vérifiés · Haute définition
                    </p>
                  </div>
                  <a href={profile.videoUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="secondary" size="sm">
                      Visionner
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </a>
                </div>
              </Card>
            </div>

            {/* Right column: DNA Skills + Quick Actions */}
            <div className="space-y-6 lg:col-span-5">
              <Card className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-lg font-extrabold text-brand-navy dark:text-white">
                    <Activity className="h-5 w-5 text-brand-orange" aria-hidden="true" />
                    ADN Technique du joueur
                  </h2>
                  <Badge tone="gold">Élite</Badge>
                </div>
                <div className="space-y-3.5">
                  {skillMetrics.map((skill) => (
                    <div key={skill.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-brand-navy dark:text-slate-200">{skill.label}</span>
                        <span className="font-extrabold text-brand-orange">{skill.score}/100</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-brand-orange to-brand-gold"
                          style={{ width: `${String(skill.score)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="space-y-3 bg-gradient-to-br from-brand-navy to-[#1E2542] text-white">
                <h2 className="text-base font-extrabold text-white">Actions rapides carrière</h2>
                <div className="grid gap-2">
                  <Link href={ROUTES.offers}>
                    <Button variant="primary" className="w-full justify-between">
                      <span>Explorer les offres compatibles</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </Link>
                  <Link href={ROUTES.subscriptions}>
                    <Button
                      variant="outline"
                      className="w-full justify-between border-white/25 text-white hover:bg-white/10"
                    >
                      <span>Activer le badge Pro Talent</span>
                      <Sparkles className="h-4 w-4 text-brand-gold" aria-hidden="true" />
                    </Button>
                  </Link>
                </div>
              </Card>
            </div>
          </div>
        )
      ) : activeTab === 'performance' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Card className="p-4 text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Points / Match
              </span>
              <p className="mt-1 text-3xl font-extrabold text-brand-orange">19.4</p>
            </Card>
            <Card className="p-4 text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Rebonds / Match
              </span>
              <p className="mt-1 text-3xl font-extrabold text-brand-navy dark:text-white">8.2</p>
            </Card>
            <Card className="p-4 text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Passes / Match
              </span>
              <p className="mt-1 text-3xl font-extrabold text-brand-navy dark:text-white">2.8</p>
            </Card>
            <Card className="p-4 text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Adresse Globale
              </span>
              <p className="mt-1 text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                54%
              </p>
            </Card>
          </div>

          <Card className="space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-brand-navy dark:text-white">
              <Flame className="h-5 w-5 text-brand-orange" aria-hidden="true" />
              Carte des tirs officielle — Saison 2026-2027
            </h2>
            <ShotChartSvg playerName={profile.fullName} />
          </Card>

          <Card className="space-y-4">
            <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
              Derniers matchs enregistrés
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {recentGames.map((game) => (
                <div
                  key={game.opponent}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-[#0D111D]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-brand-navy dark:text-white">
                      {game.opponent}
                    </span>
                    <Badge tone={game.result.startsWith('V') ? 'success' : 'neutral'}>
                      {game.result}
                    </Badge>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {game.pts} PTS · {game.reb} REB · {game.ast} AST
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : activeTab === 'career' ? (
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-brand-navy dark:text-white">
              <Trophy className="h-5 w-5 text-brand-gold" aria-hidden="true" />
              Palmarès &amp; Récompenses
            </h2>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3 rounded-xl bg-slate-50 p-3.5 dark:bg-[#0D111D]">
                <Award className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange" aria-hidden="true" />
                <div>
                  <p className="font-bold text-brand-navy dark:text-white">
                    MVP Tournoi d&apos;Ouverture LNBB 2026
                  </p>
                  <p className="text-xs text-slate-500">Palais des Sports de Ouaga 2000</p>
                </div>
              </li>
              <li className="flex items-start gap-3 rounded-xl bg-slate-50 p-3.5 dark:bg-[#0D111D]">
                <Award className="mt-0.5 h-5 w-5 shrink-0 text-brand-gold" aria-hidden="true" />
                <div>
                  <p className="font-bold text-brand-navy dark:text-white">
                    Équipe Type Nationale U20
                  </p>
                  <p className="text-xs text-slate-500">Fédération Burkinabè de Basketball</p>
                </div>
              </li>
            </ul>
          </Card>

          <Card className="space-y-4">
            <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
              Recommandations d&apos;entraîneurs
            </h2>
            <blockquote className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm italic leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-[#0D111D] dark:text-slate-300">
              &laquo; Athlète rigoureux à l&apos;entraînement, très bon QI basket sur les rotations
              défensives et grande marge de progression sur le tir après dribble. &raquo;
              <footer className="mt-3 not-italic text-xs font-bold text-brand-orange">
                — Coach Issaka Sawadogo, AS Douanes Ouagadougou
              </footer>
            </blockquote>
          </Card>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-brand-navy dark:text-white">
              <Lock className="h-5 w-5 text-brand-orange" aria-hidden="true" />
              Sécurité du compte
            </h2>
            <div className="space-y-2 rounded-xl bg-slate-50 p-4 text-sm dark:bg-[#0D111D]">
              <p>
                <span className="text-slate-500">E-mail :</span>{' '}
                <strong className="text-brand-navy dark:text-white">
                  {user?.email ?? 'amadou.ouedraogo@fasohoops.bf'}
                </strong>
              </p>
              <p>
                <span className="text-slate-500">Double authentification :</span>{' '}
                <strong className="text-brand-navy dark:text-white">
                  {user?.mfaEnabled ? 'Activée (TOTP)' : 'Standard'}
                </strong>
              </p>
            </div>

            <form onSubmit={handlePasswordChange} className="space-y-3">
              <Input
                label="Nouveau mot de passe (10 caractères min.)"
                type="password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                }}
                placeholder="••••••••••"
              />
              {passwordSaved ? (
                <p role="status" className="text-xs font-semibold text-emerald-600">
                  Mot de passe mis à jour avec succès.
                </p>
              ) : null}
              <Button type="submit" variant="secondary" disabled={newPassword.trim().length < 10}>
                Mettre à jour le mot de passe
              </Button>
            </form>
          </Card>

          <Card className="space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-brand-navy dark:text-white">
              <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
              Confidentialité &amp; Statut FEBBA
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              L&apos;affichage de vos coordonnées directes est strictement contrôlé par le backend
              FEBBA et les règles de protection des mineurs.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link href={ROUTES.guardianConsents}>
                <Button variant="outline" size="sm">
                  Voir les consentements
                </Button>
              </Link>
              <Link href={ROUTES.dashboard}>
                <Button variant="ghost" size="sm">
                  Retour au tableau de bord
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
