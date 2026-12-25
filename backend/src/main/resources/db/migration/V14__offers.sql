-- Migration V14 — Table d'offres de recrutement (squelette)
CREATE TABLE offers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    club_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    position VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index pour recherches par filtres courants
CREATE INDEX idx_offers_club ON offers(club_id);
CREATE INDEX idx_offers_status ON offers(status);
CREATE INDEX idx_offers_city ON offers(city);
CREATE INDEX idx_offers_position ON offers(position);