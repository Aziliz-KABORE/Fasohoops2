-- V13__user_portfolio_media_and_achievements.sql
-- Médias sportifs (avatars, photos, vidéos courtes), portfolio et exploits utilisateur.

CREATE TABLE IF NOT EXISTS user_media_assets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    content_type VARCHAR(100) NOT NULL,
    media_kind VARCHAR(16) NOT NULL CHECK (media_kind IN ('IMAGE', 'VIDEO')),
    file_name VARCHAR(255),
    size_bytes INTEGER NOT NULL CHECK (size_bytes > 0),
    bytes BYTEA NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_portfolio_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    media_kind VARCHAR(16) NOT NULL CHECK (media_kind IN ('IMAGE', 'VIDEO')),
    media_url VARCHAR(600) NOT NULL,
    asset_id UUID REFERENCES user_media_assets(id) ON DELETE CASCADE,
    title VARCHAR(140) NOT NULL,
    category VARCHAR(60) NOT NULL DEFAULT 'MATCH',
    description VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_achievements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    title VARCHAR(140) NOT NULL,
    season VARCHAR(40),
    category VARCHAR(60) NOT NULL DEFAULT 'DISTINCTION',
    highlight_stat VARCHAR(120),
    description VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS user_media_assets_account_idx ON user_media_assets(account_id, created_at DESC);
CREATE INDEX IF NOT EXISTS user_portfolio_items_account_idx ON user_portfolio_items(account_id, created_at DESC);
CREATE INDEX IF NOT EXISTS user_achievements_account_idx ON user_achievements(account_id, created_at DESC);
