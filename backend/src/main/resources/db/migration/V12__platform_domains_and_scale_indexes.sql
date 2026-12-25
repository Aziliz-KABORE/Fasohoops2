-- V12__platform_domains_and_scale_indexes.sql
-- Domaines métier complémentaires (candidatures, inscriptions événements,
-- effectifs club, messagerie interne, validation admin) et index de montée en charge.

ALTER TABLE accounts
    ADD COLUMN IF NOT EXISTS rejection_reason VARCHAR(500),
    ADD COLUMN IF NOT EXISTS validated_by UUID REFERENCES accounts(id),
    ADD COLUMN IF NOT EXISTS validated_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS offer_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    offer_id UUID NOT NULL REFERENCES club_offers(id) ON DELETE CASCADE,
    applicant_account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    motivation VARCHAR(1000) NOT NULL,
    stage VARCHAR(32) NOT NULL DEFAULT 'NEW'
        CHECK (stage IN ('NEW', 'SHORTLISTED', 'TRIAL_INVITED', 'REJECTED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT offer_applications_unique UNIQUE (offer_id, applicant_account_id)
);

CREATE TABLE IF NOT EXISTS event_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT event_registrations_unique UNIQUE (event_id, account_id)
);

CREATE TABLE IF NOT EXISTS club_team_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    club_account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    player_account_id UUID REFERENCES accounts(id) ON DELETE SET NULL,
    full_name VARCHAR(120) NOT NULL,
    position VARCHAR(30) NOT NULL
        CHECK (position IN ('POINT_GUARD', 'SHOOTING_GUARD', 'SMALL_FORWARD', 'POWER_FORWARD', 'CENTER')),
    squad VARCHAR(40) NOT NULL
        CHECK (squad IN ('SENIOR_ELITE', 'U18_ESPOIRS')),
    height_cm INTEGER CHECK (height_cm IS NULL OR (height_cm >= 80 AND height_cm <= 260)),
    jersey_number SMALLINT CHECK (jersey_number IS NULL OR (jersey_number >= 0 AND jersey_number <= 99)),
    febba_licensed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS message_threads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    participant_a_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    participant_b_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    subject VARCHAR(160),
    last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT message_threads_distinct CHECK (participant_a_id <> participant_b_id)
);

CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    thread_id UUID NOT NULL REFERENCES message_threads(id) ON DELETE CASCADE,
    sender_account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    body VARCHAR(2000) NOT NULL,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index pour requêtes agrégées et recherche à grande échelle (milliers d'utilisateurs)
CREATE INDEX IF NOT EXISTS accounts_role_status_city_idx
    ON accounts(role, validation_status, city);
CREATE INDEX IF NOT EXISTS player_profiles_directory_idx
    ON player_profiles(moderation_status, is_minor, visibility_requested, position, level);
CREATE INDEX IF NOT EXISTS events_public_start_idx
    ON events(is_public, start_at);
CREATE INDEX IF NOT EXISTS club_offers_search_idx
    ON club_offers(position, level, created_at DESC);
CREATE INDEX IF NOT EXISTS offer_applications_offer_idx
    ON offer_applications(offer_id, created_at DESC);
CREATE INDEX IF NOT EXISTS offer_applications_applicant_idx
    ON offer_applications(applicant_account_id, created_at DESC);
CREATE INDEX IF NOT EXISTS event_registrations_account_idx
    ON event_registrations(account_id, event_id);
CREATE INDEX IF NOT EXISTS club_team_members_club_idx
    ON club_team_members(club_account_id, squad);
CREATE INDEX IF NOT EXISTS message_threads_part_a_idx
    ON message_threads(participant_a_id, last_message_at DESC);
CREATE INDEX IF NOT EXISTS message_threads_part_b_idx
    ON message_threads(participant_b_id, last_message_at DESC);
CREATE INDEX IF NOT EXISTS messages_thread_created_idx
    ON messages(thread_id, created_at ASC);
