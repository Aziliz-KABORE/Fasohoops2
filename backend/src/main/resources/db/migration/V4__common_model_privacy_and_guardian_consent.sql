CREATE TABLE user_profiles (
    account_id UUID PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
    phone VARCHAR(30),
    birth_date DATE,
    gender VARCHAR(16) CHECK (gender IS NULL OR gender IN ('MALE', 'FEMALE', 'OTHER')),
    avatar_url VARCHAR(500),
    bio VARCHAR(1000),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE player_profiles (
    account_id UUID PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
    position VARCHAR(30) CHECK (position IS NULL OR position IN ('POINT_GUARD', 'SHOOTING_GUARD', 'SMALL_FORWARD', 'POWER_FORWARD', 'CENTER')),
    height_cm INTEGER CHECK (height_cm IS NULL OR (height_cm >= 120 AND height_cm <= 250)),
    weight_kg INTEGER CHECK (weight_kg IS NULL OR (weight_kg >= 35 AND weight_kg <= 180)),
    level VARCHAR(20) CHECK (level IS NULL OR level IN ('DEBUTANT', 'INTERMEDIAIRE', 'AVANCE', 'SEMI_PRO', 'PRO')),
    age_category VARCHAR(10) CHECK (age_category IS NULL OR age_category IN ('U15', 'U18', 'U20', 'SENIOR')),
    is_minor BOOLEAN NOT NULL DEFAULT TRUE,
    discoverable BOOLEAN NOT NULL DEFAULT FALSE,
    febba_licensed BOOLEAN NOT NULL DEFAULT FALSE,
    license_number VARCHAR(60),
    nationality VARCHAR(60),
    video_url VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE club_profiles (
    account_id UUID PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
    club_name VARCHAR(120) NOT NULL,
    city VARCHAR(60) NOT NULL,
    league VARCHAR(60),
    registration_number VARCHAR(80),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE coach_profiles (
    account_id UUID PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
    certification_level VARCHAR(60),
    experience_years INTEGER CHECK (experience_years IS NULL OR experience_years >= 0),
    specialty VARCHAR(120),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE agent_profiles (
    account_id UUID PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
    agency_name VARCHAR(120),
    license_number VARCHAR(80),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE guardian_profiles (
    account_id UUID PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
    national_id_ref VARCHAR(80),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE guardian_links (
    id UUID PRIMARY KEY,
    player_account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    guardian_account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    relationship VARCHAR(30) NOT NULL DEFAULT 'PARENT' CHECK (relationship IN ('PARENT', 'LEGAL_GUARDIAN')),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'REVOKED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    revoked_at TIMESTAMPTZ,
    CONSTRAINT guardian_links_unique UNIQUE (player_account_id, guardian_account_id),
    CONSTRAINT guardian_links_distinct_accounts CHECK (player_account_id <> guardian_account_id)
);
CREATE INDEX guardian_links_player_idx ON guardian_links(player_account_id, status);
CREATE INDEX guardian_links_guardian_idx ON guardian_links(guardian_account_id, status);

CREATE TABLE guardian_invitations (
    token_hash CHAR(64) PRIMARY KEY,
    player_account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    invited_email VARCHAR(254) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    accepted_at TIMESTAMPTZ,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX guardian_invitations_player_idx ON guardian_invitations(player_account_id);

CREATE TABLE guardian_consents (
    id UUID PRIMARY KEY,
    player_account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    guardian_account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    consent_version VARCHAR(32) NOT NULL,
    consent_text TEXT NOT NULL,
    consent_text_hash CHAR(64) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('GRANTED', 'REVOKED')),
    granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    revoked_at TIMESTAMPTZ,
    actor_account_id UUID NOT NULL REFERENCES accounts(id),
    client_ip VARCHAR(45),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX guardian_consents_player_idx ON guardian_consents(player_account_id, status, granted_at DESC);
CREATE INDEX guardian_consents_guardian_idx ON guardian_consents(guardian_account_id, status);

CREATE TABLE minor_access_logs (
    id UUID PRIMARY KEY,
    player_account_id UUID NOT NULL,
    viewer_account_id UUID NOT NULL,
    viewer_role VARCHAR(20) NOT NULL,
    action VARCHAR(40) NOT NULL,
    client_ip VARCHAR(45),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX minor_access_logs_player_idx ON minor_access_logs(player_account_id, created_at DESC);
CREATE INDEX minor_access_logs_viewer_idx ON minor_access_logs(viewer_account_id, created_at DESC);
