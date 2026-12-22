import type { PlayerLevel, PlayerPosition, UserRole } from '@/api/contract';

export interface RecruitmentOfferItem {
  id: string;
  title: string;
  clubName: string;
  clubVerified: boolean;
  city: string;
  position: PlayerPosition;
  level: PlayerLevel;
  contractType: 'Contrat Élite' | 'Bourse Formation' | 'Essai / Détection';
  deadline: string;
  compensation: string;
  description: string;
  applicantsCount: number;
}

export interface BasketballEventItem {
  id: string;
  title: string;
  category: 'Détection' | 'Tournoi' | 'Camp FEBBA';
  dateLabel: string;
  city: string;
  venue: string;
  organizer: string;
  spotsRemaining: number;
  ageGroup: string;
  description: string;
}

export interface TeamStandingItem {
  rank: number;
  team: string;
  city: string;
  played: number;
  wins: number;
  losses: number;
  ptsFor: number;
  ptsAgainst: number;
  streak: string;
}

export interface RegionTalentStat {
  region: string;
  players: number;
  clubs: number;
  sharePct: number;
}

export interface SubscriptionTier {
  id: string;
  name: string;
  audience: string;
  priceFcfa: number;
  periodLabel: string;
  highlighted?: boolean;
  badge?: string;
  features: string[];
}

export interface MessageThread {
  id: string;
  contactName: string;
  contactRole: string;
  clubOrOrg: string;
  verified: boolean;
  unreadCount: number;
  lastTimestamp: string;
  messages: Array<{
    id: string;
    sender: 'me' | 'them';
    text: string;
    time: string;
  }>;
}

export interface GuardianConsentItem {
  id: string;
  playerId: string;
  playerName: string;
  ageBand: string;
  clubName: string;
  status: 'ACTIVE' | 'PENDING' | 'REVOKED';
  grantedAt: string;
  visibilityRule: string;
}

export interface ValidationRequestItem {
  id: string;
  entityName: string;
  role: Exclude<UserRole, 'ADMIN'>;
  city: string;
  submittedAt: string;
  documentRef: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  notes: string;
}

export const POSITION_LABELS: Record<PlayerPosition, string> = {
  POINT_GUARD: 'Meneur (PG)',
  SHOOTING_GUARD: 'Arrière (SG)',
  SMALL_FORWARD: 'Ailier (SF)',
  POWER_FORWARD: 'Ailier Fort (PF)',
  CENTER: 'Pivot (C)',
};

export const LEVEL_LABELS: Record<PlayerLevel, string> = {
  DEBUTANT: 'Débutant',
  INTERMEDIAIRE: 'Espoir',
  AVANCE: 'U18 / Avancé',
  SEMI_PRO: 'Semi-Pro',
  PRO: 'Pro / Élite LNBB',
};

export const RECRUITMENT_OFFERS: RecruitmentOfferItem[] = [
  {
    id: 'off-1',
    title: 'Ailier Fort Titulaire — Saison Élite LNBB',
    clubName: 'AS Douanes Ouagadougou',
    clubVerified: true,
    city: 'Ouagadougou',
    position: 'POWER_FORWARD',
    level: 'PRO',
    contractType: 'Contrat Élite',
    deadline: '15 Janvier 2027',
    compensation: 'Prime mensuelle + logement',
    description:
      'Recherche un poste 4 athlétique capable d’écarter le jeu à 3 points et de verrouiller le rebond défensif pour la phase nationale.',
    applicantsCount: 14,
  },
  {
    id: 'off-2',
    title: 'Meneur Organisateur U18 — Centre de Formation',
    clubName: 'ASFB Bobo-Dioulasso',
    clubVerified: true,
    city: 'Bobo-Dioulasso',
    position: 'POINT_GUARD',
    level: 'AVANCE',
    contractType: 'Bourse Formation',
    deadline: '28 Janvier 2027',
    compensation: 'Bourse scolaire + équipement FEBBA',
    description:
      'Programme sport-études encadré par des coachs certifiés. Maîtrise du pick-and-roll et leadership vocal appréciés.',
    applicantsCount: 21,
  },
  {
    id: 'off-3',
    title: 'Pivot Protecteur de Cercle — Play-offs',
    clubName: 'Étoile Filante de Ouagadougou',
    clubVerified: true,
    city: 'Ouagadougou',
    position: 'CENTER',
    level: 'SEMI_PRO',
    contractType: 'Contrat Élite',
    deadline: '04 Février 2027',
    compensation: 'Indemnité match + suivi médical',
    description:
      'Profil ≥ 2m02 recherché pour renforcer la raquette en vue des demi-finales de la Coupe du Faso.',
    applicantsCount: 9,
  },
  {
    id: 'off-4',
    title: 'Arrière Scoreur — Journée d’Essai Officielle',
    clubName: 'JS Koudougou',
    clubVerified: true,
    city: 'Koudougou',
    position: 'SHOOTING_GUARD',
    level: 'INTERMEDIAIRE',
    contractType: 'Essai / Détection',
    deadline: '10 Février 2027',
    compensation: 'Prise en charge déplacement',
    description:
      'Séance d’évaluation ouverte aux joueurs du Centre-Ouest souhaitant intégrer l’effectif Senior D1.',
    applicantsCount: 18,
  },
];

export const BASKETBALL_EVENTS: BasketballEventItem[] = [
  {
    id: 'evt-1',
    title: 'Camp National de Détection U18 FEBBA',
    category: 'Détection',
    dateLabel: '18 – 20 Janvier 2027',
    city: 'Ouagadougou',
    venue: 'Palais des Sports de Ouaga 2000',
    organizer: 'Direction Technique Nationale FEBBA',
    spotsRemaining: 16,
    ageGroup: 'U16 / U18 (Garçons & Filles)',
    description:
      'Tests biométriques, évaluations athlétiques, matchs supervisés par les sélectionneurs nationaux et scouts invités.',
  },
  {
    id: 'evt-2',
    title: 'Tournoi des Hauts-Bassins — Open 5x5',
    category: 'Tournoi',
    dateLabel: '01 – 03 Février 2027',
    city: 'Bobo-Dioulasso',
    venue: 'Plateau Omnisports de Bobo',
    organizer: 'Ligue Régionale des Hauts-Bassins',
    spotsRemaining: 6,
    ageGroup: 'Seniors & Espoirs',
    description:
      'Compétition inter-clubs homologuée avec captation vidéo intégrale et mise à jour des fiches statistiques FasoHoops.',
  },
  {
    id: 'evt-3',
    title: 'Clinic Tactique & Préparation Physique',
    category: 'Camp FEBBA',
    dateLabel: '14 Février 2027',
    city: 'Koudougou',
    venue: 'Complexe Sportif de Koudougou',
    organizer: 'Association des Entraîneurs du Faso',
    spotsRemaining: 24,
    ageGroup: 'Entraîneurs & Joueurs Pro',
    description:
      'Ateliers sur le spacing moderne, la défense sur pick-and-roll et la prévention des blessures sur terrain extérieur.',
  },
];

export const LEAGUE_STANDINGS: TeamStandingItem[] = [
  {
    rank: 1,
    team: 'AS Douanes',
    city: 'Ouagadougou',
    played: 14,
    wins: 13,
    losses: 1,
    ptsFor: 81.4,
    ptsAgainst: 64.2,
    streak: 'V6',
  },
  {
    rank: 2,
    team: 'Étoile Filante',
    city: 'Ouagadougou',
    played: 14,
    wins: 11,
    losses: 3,
    ptsFor: 77.8,
    ptsAgainst: 68.5,
    streak: 'V3',
  },
  {
    rank: 3,
    team: 'ASFB',
    city: 'Bobo-Dioulasso',
    played: 14,
    wins: 10,
    losses: 4,
    ptsFor: 75.2,
    ptsAgainst: 69.1,
    streak: 'D1',
  },
  {
    rank: 4,
    team: 'RC Kadiogo',
    city: 'Ouagadougou',
    played: 14,
    wins: 8,
    losses: 6,
    ptsFor: 71.0,
    ptsAgainst: 70.4,
    streak: 'V2',
  },
  {
    rank: 5,
    team: 'JS Koudougou',
    city: 'Koudougou',
    played: 14,
    wins: 6,
    losses: 8,
    ptsFor: 68.9,
    ptsAgainst: 72.3,
    streak: 'D2',
  },
  {
    rank: 6,
    team: 'USFA',
    city: 'Ouagadougou',
    played: 14,
    wins: 5,
    losses: 9,
    ptsFor: 66.5,
    ptsAgainst: 74.8,
    streak: 'V1',
  },
];

export const REGIONAL_TALENT_STATS: RegionTalentStat[] = [
  { region: 'Centre (Ouagadougou)', players: 168, clubs: 11, sharePct: 52 },
  { region: 'Hauts-Bassins (Bobo-Dioulasso)', players: 84, clubs: 6, sharePct: 26 },
  { region: 'Centre-Ouest (Koudougou)', players: 36, clubs: 3, sharePct: 11 },
  { region: 'Cascades & Nord (Banfora / Ouahigouya)', players: 34, clubs: 4, sharePct: 11 },
];

export const SUBSCRIPTION_TIERS: SubscriptionTier[] = [
  {
    id: 'plan-player-free',
    name: 'Joueur Licence',
    audience: 'Joueurs & Espoirs',
    priceFcfa: 0,
    periodLabel: 'Gratuit à vie',
    features: [
      'Fiche officielle dans l’annuaire national',
      'Badge de vérification licence FEBBA',
      'Candidature aux détections publiques',
      'Protection automatique des mineurs',
    ],
  },
  {
    id: 'plan-player-pro',
    name: 'Pro Talent',
    audience: 'Joueurs ambitieux',
    priceFcfa: 2500,
    periodLabel: 'par mois',
    highlighted: true,
    badge: 'Populaire',
    features: [
      'Shot chart avancé & tendances par saison',
      'Mise en avant prioritaire auprès des recruteurs',
      'Galerie vidéo moments forts illimitée',
      'Alertes instantanées sur les offres ciblées',
    ],
  },
  {
    id: 'plan-club-elite',
    name: 'Club Homologué',
    audience: 'Clubs & Académies',
    priceFcfa: 15000,
    periodLabel: 'par mois',
    badge: 'Recrutement complet',
    features: [
      'Publication illimitée d’offres de recrutement',
      'Gestion des effectifs U18 & Seniors',
      'Messagerie directe avec joueurs & tuteurs',
      'Export des fiches d’évaluation FEBBA',
    ],
  },
];

export const MOCK_MESSAGE_THREADS: MessageThread[] = [
  {
    id: 'thr-1',
    contactName: 'Coach Issaka Sawadogo',
    contactRole: 'Entraîneur Principal',
    clubOrOrg: 'AS Douanes Ouagadougou',
    verified: true,
    unreadCount: 2,
    lastTimestamp: '14:15',
    messages: [
      {
        id: 'm1',
        sender: 'them',
        text: 'Bonjour ! Nous avons analysé votre shot chart et vos matchs de coupe du Faso. Êtes-vous disponible samedi pour la séance d’essai à Ouaga 2000 ?',
        time: '13:42',
      },
      {
        id: 'm2',
        sender: 'me',
        text: 'Bonjour Coach Sawadogo, merci pour votre message ! Oui, je serai présent à 09h00 avec ma licence FEBBA à jour.',
        time: '13:58',
      },
      {
        id: 'm3',
        sender: 'them',
        text: 'Parfait. Pensez à apporter votre maillot d’entraînement et votre bouteille d’eau. À samedi !',
        time: '14:15',
      },
    ],
  },
  {
    id: 'thr-2',
    contactName: 'Direction Technique FEBBA',
    contactRole: 'Validation & Licences',
    clubOrOrg: 'Fédération Burkinabè de Basketball',
    verified: true,
    unreadCount: 0,
    lastTimestamp: 'Hier',
    messages: [
      {
        id: 'm4',
        sender: 'them',
        text: 'Votre dossier médical et votre certificat de surclassement ont bien été validés pour la saison 2026-2027.',
        time: 'Hier 16:30',
      },
    ],
  },
  {
    id: 'thr-3',
    contactName: 'Cellule Recrutement ASFB',
    contactRole: 'Club Homologué',
    clubOrOrg: 'ASFB Bobo-Dioulasso',
    verified: true,
    unreadCount: 0,
    lastTimestamp: '18 Déc',
    messages: [
      {
        id: 'm5',
        sender: 'them',
        text: 'Nous organisons un stage de détection pendant les vacances de février à Bobo-Dioulasso. Souhaitez-vous recevoir la convocation ?',
        time: '18 Déc',
      },
    ],
  },
];

export const MOCK_GUARDIAN_CONSENTS: GuardianConsentItem[] = [
  {
    id: 'gc-1',
    playerId: 'plr-2',
    playerName: 'Moussa Diallo',
    ageBand: 'U18 (17 ans)',
    clubName: 'JS Koudougou',
    status: 'ACTIVE',
    grantedAt: '12 Novembre 2026',
    visibilityRule: 'Coordonnées masquées au public · Contact via tuteur uniquement',
  },
  {
    id: 'gc-2',
    playerId: 'plr-4',
    playerName: 'Aminata Zongo',
    ageBand: 'U16 (15 ans)',
    clubName: 'Académie Centre Ouaga',
    status: 'PENDING',
    grantedAt: 'En attente de signature',
    visibilityRule: 'Profil non visible hors détection fédérale jusqu’à validation',
  },
];

export const MOCK_VALIDATION_QUEUE: ValidationRequestItem[] = [
  {
    id: 'val-1',
    entityName: 'ASFB Bobo-Dioulasso',
    role: 'CLUB',
    city: 'Bobo-Dioulasso',
    submittedAt: '20 Déc 2026',
    documentRef: 'FEBBA-CLB-2026-041',
    status: 'PENDING',
    notes: 'Récépissé d’affiliation régionale et attestation d’assurance terrain joints.',
  },
  {
    id: 'val-2',
    entityName: 'Coach Abdoulaye Compaoré',
    role: 'COACH',
    city: 'Ouagadougou',
    submittedAt: '19 Déc 2026',
    documentRef: 'FIBA-L2-BF-118',
    status: 'PENDING',
    notes: 'Diplôme Entraîneur Niveau 2 FIBA Afrique vérifié.',
  },
  {
    id: 'val-3',
    entityName: 'Salifou Béré',
    role: 'AGENT',
    city: 'Ouagadougou',
    submittedAt: '17 Déc 2026',
    documentRef: 'AGT-FEBBA-2026-09',
    status: 'APPROVED',
    notes: 'Mandat validé pour la saison 2026-2027.',
  },
];
