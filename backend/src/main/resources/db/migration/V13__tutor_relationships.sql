-- Migration V13 — Table de relations tuteur-élève avec jeton unique
CREATE TABLE tutor_relationships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    player_account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    tutor_account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    token UUID NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    consent_given BOOLEAN NOT NULL DEFAULT FALSE,
    consent_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    withdrawal_date TIMESTAMPTZ
);

-- Index pour recherches rapides par joueur ou tuteur
CREATE INDEX idx_tutor_relationships_player ON tutor_relationships(player_account_id);
CREATE INDEX idx_tutor_relationships_tutor ON tutor_relationships(tutor_account_id);
CREATE INDEX idx_tutor_relationships_token ON tutor_relationships(token);
CREATE INDEX idx_tutor_relationships_expires ON tutor_relationships(expires_at);