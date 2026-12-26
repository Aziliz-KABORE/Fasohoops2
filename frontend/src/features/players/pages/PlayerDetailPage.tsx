'use client';

import {
  ArrowLeft,
  Award,
  Check,
  ExternalLink,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Share2,
  ShieldCheck,
  TrendingUp,
  Trophy,
  Video,
} from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { mapToAppError } from '@/api/http/errorMapper';
import { ROUTES } from '@/app/routes';
import { ShotChartSvg } from '@/shared/components/ShotChartSvg';
import { LEVEL_LABELS, POSITION_LABELS } from '@/shared/data/showcaseData';
import { cn } from '@/shared/lib/cn';
import { formatHeightCm } from '@/shared/lib/formatters';
import { getMinorContactLabel } from '@/shared/lib/minorPrivacy';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Skeleton } from '@/shared/ui/Skeleton';
import { usePlayerDetail } from '../hooks/usePlayersSearch';

type DetailTab = 'overview' | 'stats' | 'career';

export default function PlayerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: player, isLoading, isError, error, refetch } = usePlayerDetail(id);
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, 2200);
    } catch {
      setCopied(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 px-4 py-8">
        <Skeleton className="h-52 w-full rounded-3xl" />
        <Skeleton className="h-64 w-full rounded-card" />
      </div>
    );
  }

  if (isError || !player) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <ErrorState
          message={error ? mapToAppError(error).message : 'Joueur introuvable.'}
          onRetry={() => {
            void refetch();
          }}
        />
      </div>
    );
  }

  const displayName = player.displayName ?? player.fullName;
  const hasMatchStats =
    typeof player.pts === 'number' &&
    typeof player.reb === 'number' &&
    typeof player.ast === 'number';
  const efficiencyIndex = hasMatchStats
    ? Math.round((player.pts ?? 0) + (player.reb ?? 0) * 1.1 + (player.ast ?? 0) * 1.3)
    : null;
  const positionLabel = player.position ? POSITION_LABELS[player.position] : 'Poste à préciser';
  const levelLabel = player.level ? LEVEL_LABELS[player.level] : 'Niveau à préciser';

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={ROUTES.players}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Retour à l&apos;annuaire
          </Button>
        </Link>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              void handleShare();
            }}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                Lien copié
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" aria-hidden="true" />
                Partager la fiche
              </>
            )}
          </Button>
          {player.contactVisible ? (
            <Link href={ROUTES.messages}>
              <Button variant="primary" size="sm">
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                Contacter
              </Button>
            </Link>
          ) : null}
        </div>
      </div>

      {/* Pro Scouting Hero Card */}
      <section className="relative overflow-hidden rounded-3xl bg-brand-navy p-6 text-white shadow-elevated sm:p-8">
        <div
          aria-hidden="true"
          className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-brand-orange/25 blur-3xl"
        />
        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-start gap-4 sm:gap-5">
            {player.avatarUrl ? (
              <img
                src={player.avatarUrl}
                alt={displayName}
                className="h-20 w-20 shrink-0 rounded-2xl border-2 border-brand-orange/70 object-cover shadow-glow"
              />
            ) : (
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-orange to-amber-500 text-3xl font-extrabold text-white shadow-glow">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="orange">{positionLabel}</Badge>
                <Badge tone="gold">{levelLabel}</Badge>
                {player.febbaLicensed ? (
                  <Badge tone="success">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Certifié FEBBA
                  </Badge>
                ) : null}
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                {displayName}
              </h1>
              <p className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-300 sm:text-sm">
                <span>{player.clubName ?? 'Agent libre'}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-brand-gold" aria-hidden="true" />
                  {player.city ?? 'Burkina Faso'}
                </span>
                <span>·</span>
                <span>Licence : {player.licenseNumber ?? 'Non renseignée'}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 rounded-2xl border border-white/15 bg-white/5 p-3 text-center backdrop-blur-sm">
            <div className="px-2">
              <span className="block text-xl font-extrabold text-brand-gold">
                {typeof player.pts === 'number' ? player.pts.toFixed(1) : '—'}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                PTS
              </span>
            </div>
            <div className="px-2">
              <span className="block text-xl font-extrabold text-white">
                {typeof player.reb === 'number' ? player.reb.toFixed(1) : '—'}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                REB
              </span>
            </div>
            <div className="px-2">
              <span className="block text-xl font-extrabold text-white">
                {typeof player.ast === 'number' ? player.ast.toFixed(1) : '—'}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                AST
              </span>
            </div>
            <div className="px-2">
              <span className="block text-xl font-extrabold text-emerald-400">
                {efficiencyIndex ?? '—'}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                ÉVAL
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Measurables Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="p-4">
          <span className="text-xs font-semibold text-slate-400">Taille</span>
          <p className="mt-1 text-lg font-extrabold text-brand-navy dark:text-white">
            {formatHeightCm(player.heightCm)}
          </p>
        </Card>
        <Card className="p-4">
          <span className="text-xs font-semibold text-slate-400">Poids</span>
          <p className="mt-1 text-lg font-extrabold text-brand-navy dark:text-white">
            {player.weightKg ? `${String(player.weightKg)} kg` : '—'}
          </p>
        </Card>
        <Card className="p-4">
          <span className="text-xs font-semibold text-slate-400">Âge</span>
          <p className="mt-1 text-lg font-extrabold text-brand-navy dark:text-white">
            {player.age ? `${String(player.age)} ans` : '—'}
          </p>
        </Card>
        <Card className="p-4">
          <span className="text-xs font-semibold text-slate-400">Nationalité</span>
          <p className="mt-1 text-lg font-extrabold text-brand-navy dark:text-white">
            {player.nationality}
          </p>
        </Card>
      </div>

      {/* Interactive Profile Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Sections du profil joueur">
        {(
          [
            { id: 'overview', label: 'Aperçu & Coordonnées' },
            { id: 'stats', label: 'Statistiques & Shot Chart' },
            { id: 'career', label: 'Parcours & Palmarès' },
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
              'min-h-[42px] rounded-pill px-4 text-sm font-bold transition-all',
              activeTab === tab.id
                ? 'bg-brand-orange text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-brand-orange/50 dark:border-slate-700 dark:bg-surface-cardDark dark:text-slate-300',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' ? (
        <div className="grid gap-6 md:grid-cols-12">
          <Card className="space-y-4 md:col-span-7">
            <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
              Profil sportif &amp; Style de jeu
            </h2>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {player.bio ?? 'Aucune biographie sportive renseignée pour le moment.'}
            </p>

            {player.goals && player.goals.length > 0 ? (
              <div className="space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Objectifs de saison
                </h3>
                <div className="flex flex-wrap gap-2">
                  {player.goals.map((goal) => (
                    <Badge key={goal} tone="orange">
                      {goal}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}

            {player.videoUrl ? (
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-[#0D111D]">
                <div className="flex items-center gap-2.5">
                  <Video className="h-5 w-5 text-brand-orange" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-bold text-brand-navy dark:text-white">
                      Vidéo moments forts disponible
                    </p>
                    <p className="text-[11px] text-slate-500">Saison 2026 · Matchs officiels</p>
                  </div>
                </div>
                <a
                  href={player.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand-orange hover:underline"
                >
                  Visionner
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            ) : null}
          </Card>

          <Card className="space-y-4 md:col-span-5">
            <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
              Coordonnées &amp; Protection
            </h2>
            {player.contactVisible ? (
              <div className="space-y-3">
                <div className="space-y-2 rounded-xl bg-slate-50 p-4 text-sm dark:bg-[#0D111D]">
                  {player.contactEmail || player.contactPhone ? (
                    <>
                      <p className="flex items-center gap-2.5">
                        <Mail className="h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                        <span className="truncate font-medium">
                          {player.contactEmail ?? 'Messagerie interne'}
                        </span>
                      </p>
                      <p className="flex items-center gap-2.5">
                        <Phone className="h-4 w-4 shrink-0 text-brand-orange" aria-hidden="true" />
                        <span className="font-medium">
                          {player.contactPhone ?? 'Messagerie interne'}
                        </span>
                      </p>
                    </>
                  ) : (
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      Mise en relation autorisée via la messagerie interne sécurisée (les
                      coordonnées personnelles restent protégées par le serveur).
                    </p>
                  )}
                </div>
                <Link href={ROUTES.messages} className="block">
                  <Button variant="primary" className="w-full">
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />
                    Envoyer une proposition de test
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                <div className="flex items-start gap-2.5">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="font-medium">{getMinorContactLabel(false)}</span>
                </div>
                <p className="text-xs leading-relaxed opacity-90">
                  Les échanges avec les jeunes talents sont encadrés par leur tuteur légal et la
                  commission de protection FEBBA.
                </p>
                <Link href={ROUTES.offers} className="block">
                  <Button variant="outline" size="sm" className="w-full">
                    Publier via une offre officielle
                  </Button>
                </Link>
              </div>
            )}
          </Card>
        </div>
      ) : activeTab === 'stats' ? (
        <div className="space-y-6">
          <Card className="space-y-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-brand-orange" aria-hidden="true" />
              <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
                Efficacité par secteur de tir (Shot Chart)
              </h2>
            </div>
            {hasMatchStats ? (
              <ShotChartSvg playerName={displayName} />
            ) : (
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Aucune feuille de statistiques de match vérifiée n&apos;est encore enregistrée pour
                ce joueur.
              </p>
            )}
          </Card>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="space-y-4">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-brand-gold" aria-hidden="true" />
              <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
                Exploits, Palmarès &amp; Objectifs
              </h2>
            </div>
            {player.achievements && player.achievements.length > 0 ? (
              <ul className="space-y-3 text-sm">
                {player.achievements.map((ach) => (
                  <li
                    key={ach.id}
                    className="space-y-1 rounded-xl border border-amber-200/70 bg-amber-50/50 p-3 dark:border-amber-900/40 dark:bg-amber-950/20"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-extrabold text-brand-navy dark:text-white">
                        {ach.title}
                      </span>
                      {ach.season ? <Badge tone="gold">{ach.season}</Badge> : null}
                    </div>
                    {ach.highlightStat ? (
                      <p className="text-xs font-bold text-brand-orange">{ach.highlightStat}</p>
                    ) : null}
                    {ach.description ? (
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {ach.description}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : null}

            {player.goals && player.goals.length > 0 ? (
              <ul className="space-y-3 text-sm">
                {player.goals.map((goal) => (
                  <li
                    key={goal}
                    className="flex items-start gap-3 rounded-xl bg-slate-50 p-3 dark:bg-[#0D111D]"
                  >
                    <Award
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange"
                      aria-hidden="true"
                    />
                    <span className="font-semibold text-brand-navy dark:text-white">{goal}</span>
                  </li>
                ))}
              </ul>
            ) : !player.achievements || player.achievements.length === 0 ? (
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Aucun exploit ou objectif renseigné sur le profil pour le moment.
              </p>
            ) : null}
          </Card>

          <Card className="space-y-4">
            <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
              Portfolio &amp; Situation actuelle
            </h2>
            <div className="space-y-3 border-l-2 border-brand-orange/40 pl-4 text-sm">
              <div>
                <span className="text-xs font-bold text-brand-orange">Saison en cours</span>
                <p className="font-bold text-brand-navy dark:text-white">
                  {player.clubName ?? 'Agent libre'}
                </p>
                <p className="text-xs text-slate-500">
                  {player.city ?? 'Burkina Faso'} · {levelLabel}
                </p>
              </div>
            </div>

            {player.portfolio && player.portfolio.length > 0 ? (
              <div className="grid gap-3 pt-2 sm:grid-cols-2">
                {player.portfolio.map((item) => (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-[#0D111D]"
                  >
                    {item.mediaKind === 'IMAGE' ? (
                      <img
                        src={item.mediaUrl}
                        alt={item.title}
                        className="h-36 w-full object-cover"
                      />
                    ) : item.mediaUrl.startsWith('/api/') ||
                      /\.(mp4|webm)(\?|$)/i.test(item.mediaUrl) ? (
                      <video
                        src={item.mediaUrl}
                        controls
                        playsInline
                        className="h-36 w-full bg-black"
                      >
                        <track kind="captions" />
                      </video>
                    ) : (
                      <a
                        href={item.mediaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-36 items-center justify-center gap-2 bg-brand-navy/90 px-3 text-xs font-bold text-white hover:bg-brand-navy"
                      >
                        <Video className="h-5 w-5 text-brand-orange" aria-hidden="true" />
                        Ouvrir la vidéo
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                    <div className="p-2.5">
                      <p className="truncate text-xs font-bold text-brand-navy dark:text-white">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500">{item.category}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </Card>
        </div>
      )}
    </div>
  );
}
