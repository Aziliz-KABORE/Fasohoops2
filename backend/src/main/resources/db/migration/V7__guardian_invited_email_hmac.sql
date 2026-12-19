ALTER TABLE guardian_invitations
    ADD COLUMN invited_email_hmac CHAR(64),
    ADD COLUMN invited_email_key_version VARCHAR(32) NOT NULL DEFAULT 'v1';

CREATE INDEX guardian_invitations_email_hmac_idx
    ON guardian_invitations(invited_email_hmac);
