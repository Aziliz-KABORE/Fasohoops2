-- V8__validation_status_not_applicable.sql
-- Décision 26 : NOT_APPLICABLE pour PLAYER/GUARDIAN/ADMIN, PENDING/APPROVED/REJECTED pour CLUB/COACH/AGENT

-- Conversion des comptes existants
UPDATE accounts
   SET validation_status = 'NOT_APPLICABLE'
 WHERE role IN ('PLAYER', 'GUARDIAN', 'ADMIN');

-- Suppression de l'ancienne contrainte
ALTER TABLE accounts
    DROP CONSTRAINT IF EXISTS accounts_validation_status_check;

-- Nouvelle contrainte par rôle
ALTER TABLE accounts
    ADD CONSTRAINT accounts_validation_status_check CHECK (
        (role IN ('PLAYER', 'GUARDIAN', 'ADMIN') AND validation_status = 'NOT_APPLICABLE')
        OR (role IN ('CLUB', 'COACH', 'AGENT') AND validation_status IN ('PENDING', 'APPROVED', 'REJECTED'))
    );
