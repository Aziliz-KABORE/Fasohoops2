-- V10__events_and_notifications.sql
-- Étape 5 — Événements et notifications
CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    club_account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    event_type VARCHAR(50) NOT NULL CHECK (event_type IN ('MATCH', 'TRAINING', 'TOURNAMENT', 'MEETING', 'OTHER')),
    start_at TIMESTAMPTZ NOT NULL,
    end_at TIMESTAMPTZ NOT NULL,
    location VARCHAR(300) NOT NULL,
    city VARCHAR(100) NOT NULL,
    is_public BOOLEAN NOT NULL DEFAULT TRUE,
    max_participants INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX events_club_idx ON events(club_account_id);
CREATE INDEX events_start_at_idx ON events(start_at);
CREATE INDEX events_city_idx ON events(city);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('EVENT', 'OFFER', 'MODERATION', 'VALIDATION', 'SYSTEM')),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    link VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    read_at TIMESTAMPTZ
);
CREATE INDEX notifications_account_idx ON notifications(account_id);
CREATE INDEX notifications_is_read_idx ON notifications(account_id, is_read);
CREATE INDEX notifications_created_at_idx ON notifications(created_at DESC);