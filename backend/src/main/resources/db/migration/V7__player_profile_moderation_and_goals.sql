-- Étape 3 : modération du profil joueur, opt-in de visibilité et objectifs.
-- La catégorie d'âge saisie librement est retirée : aucune catégorie n'est
-- exposée ou acceptée avant validation FEBBA de la règle saisonnière.
ALTER TABLE player_profiles
    DROP COLUMN age_category;

ALTER TABLE player_profiles
    DROP CONSTRAINT IF EXISTS player_profiles_height_cm_check;
ALTER TABLE player_profiles
    ADD CONSTRAINT player_profiles_height_cm_check
        CHECK (height_cm IS NULL OR (height_cm >= 80 AND height_cm <= 260));

ALTER TABLE user_profiles
    ALTER COLUMN bio TYPE VARCHAR(2000);

ALTER TABLE accounts
    ALTER COLUMN city TYPE VARCHAR(100);

ALTER TABLE player_profiles
    ADD COLUMN moderation_status VARCHAR(20) NOT NULL DEFAULT 'PUBLISHED',
    ADD COLUMN rejection_reason VARCHAR(1000),
    ADD COLUMN visibility_requested BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN moderated_by UUID REFERENCES accounts(id),
    ADD COLUMN moderated_at TIMESTAMPTZ,
    ADD COLUMN appeal_requested_at TIMESTAMPTZ,
    ADD COLUMN appeal_reviewed_by UUID REFERENCES accounts(id),
    ADD COLUMN appeal_reviewed_at TIMESTAMPTZ,
    ADD CONSTRAINT player_profiles_moderation_status_check
        CHECK (moderation_status IN (
            'PUBLISHED', 'HIDDEN', 'APPEAL_REQUESTED', 'UNDER_REVIEW',
            'REJECTED', 'REINSTATED', 'REJECTION_CONFIRMED'
        )),
    ADD CONSTRAINT player_profiles_moderation_reason_check CHECK (
        (moderation_status IN ('HIDDEN', 'APPEAL_REQUESTED', 'UNDER_REVIEW', 'REJECTED', 'REJECTION_CONFIRMED')
            AND rejection_reason IS NOT NULL)
        OR (moderation_status IN ('PUBLISHED', 'REINSTATED') AND rejection_reason IS NULL)
    ),
    ADD CONSTRAINT player_profiles_appeal_reviewer_distinct CHECK (
        appeal_reviewed_by IS NULL OR moderated_by IS NULL OR appeal_reviewed_by <> moderated_by
    );

CREATE TABLE player_profile_goals (
    account_id UUID NOT NULL REFERENCES player_profiles(account_id) ON DELETE CASCADE,
    position SMALLINT NOT NULL CHECK (position BETWEEN 0 AND 4),
    goal VARCHAR(160) NOT NULL,
    PRIMARY KEY (account_id, position)
);

CREATE TABLE player_moderation_audit (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    player_account_id UUID NOT NULL REFERENCES accounts(id),
    actor_account_id UUID NOT NULL REFERENCES accounts(id),
    action VARCHAR(32) NOT NULL CHECK (action IN (
        'HIDE', 'REJECT', 'APPEAL_REQUEST', 'APPEAL_REVIEW', 'REINSTATE', 'CONFIRM_REJECTION'
    )),
    reason VARCHAR(1000) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX player_moderation_audit_player_idx
    ON player_moderation_audit(player_account_id, created_at DESC);

CREATE FUNCTION prevent_player_moderation_audit_mutation() RETURNS trigger AS $$
BEGIN
    RAISE EXCEPTION 'player_moderation_audit is append-only';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER player_moderation_audit_no_update
    BEFORE UPDATE OR DELETE ON player_moderation_audit
    FOR EACH ROW EXECUTE FUNCTION prevent_player_moderation_audit_mutation();
