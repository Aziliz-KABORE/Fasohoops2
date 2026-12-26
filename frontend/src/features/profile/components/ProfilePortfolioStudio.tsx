'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Award,
  Camera,
  CheckCircle2,
  ExternalLink,
  Film,
  ImagePlus,
  Link2,
  Plus,
  Save,
  Trash2,
  Trophy,
  Upload,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { PortfolioMediaKind, UserRole } from '@/api/contract';
import { mapToAppError } from '@/api/http/errorMapper';
import { userProfileApi } from '@/api/profile/profileApi';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { Input } from '@/shared/ui/Input';

const UNIVERSAL_PROFILE_KEY = ['universal-profile-me'] as const;

const ACHIEVEMENT_CATEGORIES = [
  { value: 'DISTINCTION', label: 'Distinction / MVP' },
  { value: 'TITRE', label: 'Titre / Championnat' },
  { value: 'RECORD', label: 'Record personnel' },
  { value: 'SELECTION', label: 'Sélection nationale / régionale' },
];

const MEDIA_CATEGORIES = [
  { value: 'MATCH', label: 'Match officiel' },
  { value: 'HIGHLIGHT', label: 'Action / Highlight' },
  { value: 'ENTRAINEMENT', label: 'Entraînement' },
  { value: 'DETECTION', label: 'Détection / Camp' },
];

function isDirectPlayableVideo(url: string): boolean {
  return url.startsWith('/api/') || /\.(mp4|webm|mov)(\?|$)/i.test(url);
}

export function ProfilePortfolioStudio({
  userRole,
  showIdentityEditor,
}: {
  userRole: UserRole;
  showIdentityEditor: boolean;
}) {
  const queryClient = useQueryClient();
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const mediaInputRef = useRef<HTMLInputElement | null>(null);

  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [selectedMediaFile, setSelectedMediaFile] = useState<File | null>(null);
  const [mediaMode, setMediaMode] = useState<'file' | 'link'>('file');
  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaCategory, setMediaCategory] = useState('MATCH');
  const [mediaDescription, setMediaDescription] = useState('');
  const [mediaLinkKind, setMediaLinkKind] = useState<PortfolioMediaKind>('VIDEO');
  const [mediaLinkUrl, setMediaLinkUrl] = useState('');

  const [achTitle, setAchTitle] = useState('');
  const [achSeason, setAchSeason] = useState('2026');
  const [achCategory, setAchCategory] = useState('DISTINCTION');
  const [achStat, setAchStat] = useState('');
  const [achDescription, setAchDescription] = useState('');

  const { data: profile, isLoading } = useQuery({
    queryKey: UNIVERSAL_PROFILE_KEY,
    queryFn: () => userProfileApi.getMyProfile(),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: UNIVERSAL_PROFILE_KEY });

  const updateIdentity = useMutation({
    mutationFn: userProfileApi.updateMyProfile,
    onSuccess: (updated) => {
      queryClient.setQueryData(UNIVERSAL_PROFILE_KEY, updated);
      setFeedback({ tone: 'success', text: 'Informations du profil enregistrées.' });
    },
    onError: (err) => {
      setFeedback({ tone: 'error', text: mapToAppError(err).message });
    },
  });

  const uploadAvatar = useMutation({
    mutationFn: (file: File) => userProfileApi.uploadAvatar(file),
    onSuccess: async () => {
      await invalidate();
      setFeedback({ tone: 'success', text: 'Photo de profil mise à jour.' });
    },
    onError: (err) => {
      setFeedback({ tone: 'error', text: mapToAppError(err).message });
    },
  });

  const uploadMedia = useMutation({
    mutationFn: () => {
      if (!selectedMediaFile) {
        throw new Error('Sélectionnez un fichier image ou vidéo.');
      }
      return userProfileApi.uploadPortfolioMedia({
        file: selectedMediaFile,
        title: mediaTitle.trim() || selectedMediaFile.name,
        category: mediaCategory,
        description: mediaDescription.trim() || undefined,
      });
    },
    onSuccess: async () => {
      await invalidate();
      setSelectedMediaFile(null);
      setMediaTitle('');
      setMediaDescription('');
      if (mediaInputRef.current) mediaInputRef.current.value = '';
      setFeedback({ tone: 'success', text: 'Média ajouté à votre portfolio sportif.' });
    },
    onError: (err) => {
      setFeedback({ tone: 'error', text: mapToAppError(err).message });
    },
  });

  const addMediaLink = useMutation({
    mutationFn: () =>
      userProfileApi.addPortfolioLink({
        mediaKind: mediaLinkKind,
        mediaUrl: mediaLinkUrl.trim(),
        title: mediaTitle.trim() || 'Vidéo sportive',
        category: mediaCategory,
        description: mediaDescription.trim() || undefined,
      }),
    onSuccess: async () => {
      await invalidate();
      setMediaLinkUrl('');
      setMediaTitle('');
      setMediaDescription('');
      setFeedback({ tone: 'success', text: 'Lien média ajouté à votre portfolio.' });
    },
    onError: (err) => {
      setFeedback({ tone: 'error', text: mapToAppError(err).message });
    },
  });

  const deletePortfolioItem = useMutation({
    mutationFn: (itemId: string) => userProfileApi.deletePortfolioItem(itemId),
    onSuccess: async () => {
      await invalidate();
      setFeedback({ tone: 'success', text: 'Élément retiré du portfolio.' });
    },
    onError: (err) => {
      setFeedback({ tone: 'error', text: mapToAppError(err).message });
    },
  });

  const addAchievement = useMutation({
    mutationFn: () =>
      userProfileApi.addAchievement({
        title: achTitle.trim(),
        season: achSeason.trim() || undefined,
        category: achCategory,
        highlightStat: achStat.trim() || undefined,
        description: achDescription.trim() || undefined,
      }),
    onSuccess: async () => {
      await invalidate();
      setAchTitle('');
      setAchStat('');
      setAchDescription('');
      setFeedback({ tone: 'success', text: 'Exploit ajouté à votre palmarès.' });
    },
    onError: (err) => {
      setFeedback({ tone: 'error', text: mapToAppError(err).message });
    },
  });

  const deleteAchievement = useMutation({
    mutationFn: (id: string) => userProfileApi.deleteAchievement(id),
    onSuccess: async () => {
      await invalidate();
      setFeedback({ tone: 'success', text: 'Exploit supprimé.' });
    },
    onError: (err) => {
      setFeedback({ tone: 'error', text: mapToAppError(err).message });
    },
  });

  if (isLoading) {
    return (
      <Card className="p-6 text-sm text-slate-500">Chargement du portfolio et des médias…</Card>
    );
  }

  return (
    <div className="space-y-6">
      {feedback ? (
        <div
          role={feedback.tone === 'error' ? 'alert' : 'status'}
          className={
            feedback.tone === 'error'
              ? 'rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300'
              : 'flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300'
          }
        >
          {feedback.tone === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : null}
          <span>{feedback.text}</span>
        </div>
      ) : null}

      {/* 1. Photo de profil (Avatar) */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {profile?.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.fullName}
                className="h-20 w-20 rounded-2xl border-2 border-brand-orange object-cover shadow-sm"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-orange to-amber-500 text-2xl font-extrabold text-white">
                {(profile?.fullName ?? 'F').charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-brand-navy dark:text-white">
                <Camera className="h-5 w-5 text-brand-orange" aria-hidden="true" />
                Photo de profil
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Formats JPEG, PNG ou WebP (2 Mo max). Les métadonnées EXIF/GPS sont supprimées
                automatiquement par le serveur.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-label="Choisir une photo de profil"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setFeedback(null);
                  uploadAvatar.mutate(file);
                }
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              loading={uploadAvatar.isPending}
              onClick={() => {
                avatarInputRef.current?.click();
              }}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Changer la photo
            </Button>
          </div>
        </div>
      </Card>

      {/* 2. Fiche d'identité & organisation pour les rôles non-joueurs */}
      {showIdentityEditor && profile ? (
        <Card className="space-y-4">
          <h2 className="text-lg font-extrabold text-brand-navy dark:text-white">
            Personnalisation du profil &amp; coordonnées
          </h2>
          <form
            key={`${profile.id}-${profile.fullName}-${profile.city ?? ''}-${profile.bio ?? ''}`}
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setFeedback(null);
              const fd = new FormData(e.currentTarget);
              const str = (k: string) => {
                const v = fd.get(k);
                return typeof v === 'string' && v.trim() ? v.trim() : null;
              };
              const expRaw = str('experienceYears');
              updateIdentity.mutate({
                fullName: str('fullName'),
                city: str('city'),
                phone: str('phone'),
                bio: str('bio'),
                clubName: str('clubName'),
                league: str('league'),
                registrationNumber: str('registrationNumber'),
                certificationLevel: str('certificationLevel'),
                experienceYears: expRaw ? Number(expRaw) : null,
                specialty: str('specialty'),
                agencyName: str('agencyName'),
                licenseNumber: str('licenseNumber'),
              });
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Nom affiché" name="fullName" defaultValue={profile.fullName} required />
              <Input label="Ville" name="city" defaultValue={profile.city ?? ''} />
              <Input
                label="Téléphone (optionnel)"
                name="phone"
                placeholder="+226 70 00 00 00"
                defaultValue={profile.phone ?? ''}
              />
              {userRole === 'CLUB' ? (
                <>
                  <Input
                    label="Nom officiel du club"
                    name="clubName"
                    defaultValue={profile.clubName ?? profile.fullName}
                  />
                  <Input
                    label="Ligue / Division"
                    name="league"
                    defaultValue={profile.league ?? ''}
                  />
                  <Input
                    label="N° d’affiliation FEBBA"
                    name="registrationNumber"
                    defaultValue={profile.registrationNumber ?? ''}
                  />
                </>
              ) : null}
              {userRole === 'COACH' ? (
                <>
                  <Input
                    label="Diplôme / Niveau FIBA"
                    name="certificationLevel"
                    defaultValue={profile.certificationLevel ?? ''}
                  />
                  <Input
                    label="Années d’expérience"
                    name="experienceYears"
                    type="number"
                    min={0}
                    max={70}
                    defaultValue={profile.experienceYears ?? ''}
                  />
                  <Input
                    label="Spécialité technique"
                    name="specialty"
                    defaultValue={profile.specialty ?? ''}
                  />
                </>
              ) : null}
              {userRole === 'AGENT' ? (
                <>
                  <Input
                    label="Agence / Cabinet"
                    name="agencyName"
                    defaultValue={profile.agencyName ?? ''}
                  />
                  <Input
                    label="N° d’agrément"
                    name="licenseNumber"
                    defaultValue={profile.licenseNumber ?? ''}
                  />
                </>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="universal-bio"
                className="text-sm font-medium text-brand-navy dark:text-slate-200"
              >
                Présentation &amp; parcours
              </label>
              <textarea
                id="universal-bio"
                name="bio"
                rows={4}
                maxLength={1000}
                defaultValue={profile.bio ?? ''}
                placeholder="Décrivez votre parcours sportif, votre philosophie de jeu ou l'histoire de votre club…"
                className="rounded-lg border border-slate-300 bg-white p-3 text-sm text-brand-navy focus:border-brand-orange focus:outline-none dark:border-slate-600 dark:bg-surface-cardDark dark:text-white"
              />
            </div>

            <Button type="submit" loading={updateIdentity.isPending}>
              <Save className="h-4 w-4" aria-hidden="true" />
              Enregistrer mes informations
            </Button>
          </form>
        </Card>
      ) : null}

      {/* 3. Exploits, Palmarès & Records */}
      <Card className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-brand-navy dark:text-white">
              <Trophy className="h-5 w-5 text-brand-gold" aria-hidden="true" />
              Exploits, Palmarès &amp; Records
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Mettez en avant vos titres, distinctions MVP, sélections et meilleures performances.
            </p>
          </div>
          <Badge tone="gold">{profile?.achievements.length ?? 0} enregistrés</Badge>
        </div>

        <form
          className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-[#0D111D]"
          onSubmit={(e) => {
            e.preventDefault();
            if (!achTitle.trim()) return;
            setFeedback(null);
            addAchievement.mutate();
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Input
              label="Titre de l’exploit"
              placeholder="Ex. MVP Tournoi Ouaga 2026"
              value={achTitle}
              onChange={(e) => {
                setAchTitle(e.target.value);
              }}
              required
            />
            <Input
              label="Saison / Année"
              placeholder="2025-2026"
              value={achSeason}
              onChange={(e) => {
                setAchSeason(e.target.value);
              }}
            />
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="ach-category"
                className="text-sm font-medium text-brand-navy dark:text-slate-200"
              >
                Catégorie
              </label>
              <select
                id="ach-category"
                value={achCategory}
                onChange={(e) => {
                  setAchCategory(e.target.value);
                }}
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-brand-navy dark:border-slate-600 dark:bg-surface-cardDark dark:text-white"
              >
                {ACHIEVEMENT_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Statistique marquante"
              placeholder="Ex. 29 pts · 8 passes"
              value={achStat}
              onChange={(e) => {
                setAchStat(e.target.value);
              }}
            />
          </div>
          <Input
            label="Détails (optionnel)"
            placeholder="Contexte du match, adversaire ou distinction fédérale…"
            value={achDescription}
            onChange={(e) => {
              setAchDescription(e.target.value);
            }}
          />
          <Button type="submit" size="sm" loading={addAchievement.isPending}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Ajouter un exploit
          </Button>
        </form>

        {profile && profile.achievements.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {profile.achievements.map((ach) => (
              <div
                key={ach.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/40 p-4 dark:border-amber-900/40 dark:bg-amber-950/15"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Award className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                    <span className="font-extrabold text-brand-navy dark:text-white">
                      {ach.title}
                    </span>
                    {ach.season ? <Badge tone="gold">{ach.season}</Badge> : null}
                  </div>
                  {ach.highlightStat ? (
                    <p className="text-xs font-bold text-brand-orange">{ach.highlightStat}</p>
                  ) : null}
                  {ach.description ? (
                    <p className="text-xs text-slate-600 dark:text-slate-300">{ach.description}</p>
                  ) : null}
                </div>
                <button
                  type="button"
                  aria-label={`Supprimer ${ach.title}`}
                  onClick={() => {
                    deleteAchievement.mutate(ach.id);
                  }}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Aucun exploit enregistré pour le moment. Ajoutez votre premier trophée ou record
            ci-dessus.
          </p>
        )}
      </Card>

      {/* 4. Portfolio Médias Sportifs (Photos & Vidéos) */}
      <Card className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-extrabold text-brand-navy dark:text-white">
              <Film className="h-5 w-5 text-brand-orange" aria-hidden="true" />
              Portfolio Médias Sportifs (Photos &amp; Vidéos)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Téléversez des photos (2 Mo max) ou clips MP4/WebM (4 Mo max), ou ajoutez un lien
              vidéo HTTPS (YouTube, Vimeo).
            </p>
          </div>
          <Badge tone="orange">{profile?.portfolio.length ?? 0} médias</Badge>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={mediaMode === 'file' ? 'primary' : 'outline'}
            onClick={() => {
              setMediaMode('file');
            }}
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            Importer un fichier (Photo / Vidéo)
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mediaMode === 'link' ? 'primary' : 'outline'}
            onClick={() => {
              setMediaMode('link');
            }}
          >
            <Link2 className="h-4 w-4" aria-hidden="true" />
            Ajouter un lien vidéo / photo HTTPS
          </Button>
        </div>

        {mediaMode === 'file' ? (
          <form
            className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-[#0D111D]"
            onSubmit={(e) => {
              e.preventDefault();
              if (!selectedMediaFile) return;
              setFeedback(null);
              uploadMedia.mutate();
            }}
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <Input
                label="Titre du média"
                placeholder="Ex. Dunk contre ASFB / Entraînement tirs"
                value={mediaTitle}
                onChange={(e) => {
                  setMediaTitle(e.target.value);
                }}
                required
              />
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="portfolio-cat-file"
                  className="text-sm font-medium text-brand-navy dark:text-slate-200"
                >
                  Catégorie
                </label>
                <select
                  id="portfolio-cat-file"
                  value={mediaCategory}
                  onChange={(e) => {
                    setMediaCategory(e.target.value);
                  }}
                  className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-brand-navy dark:border-slate-600 dark:bg-surface-cardDark dark:text-white"
                >
                  {MEDIA_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="portfolio-file-input"
                  className="text-sm font-medium text-brand-navy dark:text-slate-200"
                >
                  Fichier image ou vidéo
                </label>
                <input
                  id="portfolio-file-input"
                  ref={mediaInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
                  onChange={(e) => {
                    setSelectedMediaFile(e.target.files?.[0] ?? null);
                  }}
                  className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-700 dark:border-slate-600 dark:bg-surface-cardDark dark:text-slate-200"
                />
              </div>
            </div>
            <Input
              label="Légende / Description (optionnel)"
              placeholder="Précisez la compétition ou les actions visibles…"
              value={mediaDescription}
              onChange={(e) => {
                setMediaDescription(e.target.value);
              }}
            />
            <Button
              type="submit"
              size="sm"
              disabled={!selectedMediaFile}
              loading={uploadMedia.isPending}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Téléverser dans le portfolio
            </Button>
          </form>
        ) : (
          <form
            className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-[#0D111D]"
            onSubmit={(e) => {
              e.preventDefault();
              if (!mediaLinkUrl.trim() || !mediaTitle.trim()) return;
              setFeedback(null);
              addMediaLink.mutate();
            }}
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <Input
                label="Titre"
                placeholder="Ex. Mixtape Saison 2026"
                value={mediaTitle}
                onChange={(e) => {
                  setMediaTitle(e.target.value);
                }}
                required
              />
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="portfolio-link-kind"
                  className="text-sm font-medium text-brand-navy dark:text-slate-200"
                >
                  Type de média
                </label>
                <select
                  id="portfolio-link-kind"
                  value={mediaLinkKind}
                  onChange={(e) => {
                    setMediaLinkKind(e.target.value as PortfolioMediaKind);
                  }}
                  className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm text-brand-navy dark:border-slate-600 dark:bg-surface-cardDark dark:text-white"
                >
                  <option value="VIDEO">Vidéo sportive (YouTube / Vimeo / MP4)</option>
                  <option value="IMAGE">Photo (URL HTTPS)</option>
                </select>
              </div>
              <Input
                label="URL HTTPS"
                type="url"
                placeholder="https://youtube.com/watch?v=..."
                value={mediaLinkUrl}
                onChange={(e) => {
                  setMediaLinkUrl(e.target.value);
                }}
                required
              />
            </div>
            <Input
              label="Légende / Description (optionnel)"
              value={mediaDescription}
              onChange={(e) => {
                setMediaDescription(e.target.value);
              }}
            />
            <Button type="submit" size="sm" loading={addMediaLink.isPending}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Ajouter le lien au portfolio
            </Button>
          </form>
        )}

        {profile && profile.portfolio.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {profile.portfolio.map((item) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-[#0D111D]"
              >
                {item.mediaKind === 'IMAGE' ? (
                  <img src={item.mediaUrl} alt={item.title} className="h-44 w-full object-cover" />
                ) : isDirectPlayableVideo(item.mediaUrl) ? (
                  <video src={item.mediaUrl} controls playsInline className="h-44 w-full bg-black">
                    <track kind="captions" />
                  </video>
                ) : (
                  <a
                    href={item.mediaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-44 flex-col items-center justify-center gap-2 bg-brand-navy p-4 text-center text-xs font-bold text-white hover:bg-brand-navy/90"
                  >
                    <Film className="h-7 w-7 text-brand-orange" aria-hidden="true" />
                    <span>Voir la vidéo externe</span>
                    <ExternalLink className="h-3.5 w-3.5 text-brand-gold" aria-hidden="true" />
                  </a>
                )}

                <div className="flex items-start justify-between gap-2 p-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-brand-navy dark:text-white">
                      {item.title}
                    </p>
                    <p className="text-[11px] font-semibold text-brand-orange">{item.category}</p>
                    {item.description ? (
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                        {item.description}
                      </p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    aria-label={`Supprimer ${item.title}`}
                    onClick={() => {
                      deletePortfolioItem.mutate(item.id);
                    }}
                    className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Votre portfolio média est encore vide. Ajoutez vos premières photos ou vidéos sportives
            ci-dessus.
          </p>
        )}
      </Card>
    </div>
  );
}
