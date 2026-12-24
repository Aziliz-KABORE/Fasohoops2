-- V9__club_offers_recruitment.sql
-- Décision : offres de recrutement pour clubs (section Clubs, Phase C)
CREATE TABLE club_offers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    club_account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    title VARCHAR(120) NOT NULL,
    position VARCHAR(30) NOT NULL CHECK (position IN ('POINT_GUARD', 'SHOOTING_GUARD', 'SMALL_FORWARD', 'POWER_FORWARD', 'CENTER')),
    level VARCHAR(20) NOT NULL CHECK (level IN ('DEBUTANT', 'INTERMEDIAIRE', 'AVANCE', 'SEMI_PRO', 'PRO')),
    description VARCHAR(1000) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX club_offers_club_idx ON club_offers(club_account_id);
