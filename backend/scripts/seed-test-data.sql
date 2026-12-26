-- =============================================================================
-- FasoHoops.BF — Script de Seed de Test Idempotent (PostgreSQL / Neon)
-- Mot de passe des comptes générés par TestSeedRunner : FasoHoops!Test2026
-- Ce script SQL permet d'injecter des données de test métier (clubs, offres,
-- événements, joueurs, exploits, portfolio, consentement) sur une branche de test.
-- À NE PAS EXÉCUTER sur la base de production sans accord explicite.
-- =============================================================================

BEGIN;

-- 1. Comptes de test (tous les rôles, mot de passe hashé compatible ou réinitialisable via Spring)
INSERT INTO accounts (id, email, password_hash, full_name, role, validation_status, city, email_verified, email_verified_at)
VALUES
  ('11111111-1111-4111-8111-111111111101', 'joueur.elite@seed.fasohoops.bf', '{bcrypt}$2a$12$9R.i8q8f1Q7xY5sJ9nX8CeO4mW2r1vF6zP3wS7tK0uQ4yV5xN2qHa', 'Koné Traoré', 'PLAYER', 'NOT_APPLICABLE', 'Ouagadougou', TRUE, NOW()),
  ('11111111-1111-4111-8111-111111111102', 'joueur.u18@seed.fasohoops.bf', '{bcrypt}$2a$12$9R.i8q8f1Q7xY5sJ9nX8CeO4mW2r1vF6zP3wS7tK0uQ4yV5xN2qHa', 'Moussa Diallo', 'PLAYER', 'NOT_APPLICABLE', 'Bobo-Dioulasso', TRUE, NOW()),
  ('11111111-1111-4111-8111-111111111103', 'club.douanes@seed.fasohoops.bf', '{bcrypt}$2a$12$9R.i8q8f1Q7xY5sJ9nX8CeO4mW2r1vF6zP3wS7tK0uQ4yV5xN2qHa', 'AS Douanes Ouagadougou', 'CLUB', 'APPROVED', 'Ouagadougou', TRUE, NOW()),
  ('11111111-1111-4111-8111-111111111104', 'club.pending@seed.fasohoops.bf', '{bcrypt}$2a$12$9R.i8q8f1Q7xY5sJ9nX8CeO4mW2r1vF6zP3wS7tK0uQ4yV5xN2qHa', 'Association Sportive Koudougou', 'CLUB', 'PENDING', 'Koudougou', TRUE, NOW()),
  ('11111111-1111-4111-8111-111111111105', 'coach.sawadogo@seed.fasohoops.bf', '{bcrypt}$2a$12$9R.i8q8f1Q7xY5sJ9nX8CeO4mW2r1vF6zP3wS7tK0uQ4yV5xN2qHa', 'Coach Issaka Sawadogo', 'COACH', 'APPROVED', 'Ouagadougou', TRUE, NOW()),
  ('11111111-1111-4111-8111-111111111106', 'agent.bere@seed.fasohoops.bf', '{bcrypt}$2a$12$9R.i8q8f1Q7xY5sJ9nX8CeO4mW2r1vF6zP3wS7tK0uQ4yV5xN2qHa', 'Salifou Béré', 'AGENT', 'APPROVED', 'Banfora', TRUE, NOW()),
  ('11111111-1111-4111-8111-111111111107', 'tuteur.diallo@seed.fasohoops.bf', '{bcrypt}$2a$12$9R.i8q8f1Q7xY5sJ9nX8CeO4mW2r1vF6zP3wS7tK0uQ4yV5xN2qHa', 'Mariam Diallo', 'GUARDIAN', 'NOT_APPLICABLE', 'Bobo-Dioulasso', TRUE, NOW())
ON CONFLICT (email) DO NOTHING;

-- 2. Profils sportifs et organisations
INSERT INTO user_profiles (account_id, birth_date, gender, bio)
VALUES
  ('11111111-1111-4111-8111-111111111101', '2002-05-14', 'MALE', 'Ailier fort explosif, solide au rebond défensif et expérimenté en LNBB Élite.'),
  ('11111111-1111-4111-8111-111111111102', CURRENT_DATE - INTERVAL '16 years', 'MALE', 'Meneur organisateur U18 rapide en transition.')
ON CONFLICT (account_id) DO NOTHING;

INSERT INTO player_profiles (account_id, position, height_cm, weight_kg, level, is_minor, febba_licensed, visibility_requested, moderation_status)
VALUES
  ('11111111-1111-4111-8111-111111111101', 'POWER_FORWARD', 198, 91, 'PRO', FALSE, TRUE, TRUE, 'PUBLISHED'),
  ('11111111-1111-4111-8111-111111111102', 'POINT_GUARD', 181, 74, 'AVANCE', TRUE, TRUE, TRUE, 'PUBLISHED')
ON CONFLICT (account_id) DO NOTHING;

INSERT INTO club_profiles (account_id, club_name, city, league, registration_number)
VALUES
  ('11111111-1111-4111-8111-111111111103', 'AS Douanes Ouagadougou', 'Ouagadougou', 'LNBB Élite', 'FEBBA-CLUB-2026-001'),
  ('11111111-1111-4111-8111-111111111104', 'Association Sportive Koudougou', 'Koudougou', 'Division 2 Centre-Ouest', 'FEBBA-CLUB-2026-044')
ON CONFLICT (account_id) DO NOTHING;

INSERT INTO coach_profiles (account_id, certification_level, experience_years, specialty)
VALUES ('11111111-1111-4111-8111-111111111105', 'FIBA Niveau 2', 9, 'Formation U18 & Défense collective')
ON CONFLICT (account_id) DO NOTHING;

INSERT INTO agent_profiles (account_id, agency_name, license_number)
VALUES ('11111111-1111-4111-8111-111111111106', 'Faso Hoops Management', 'AGT-FEBBA-2026-01')
ON CONFLICT (account_id) DO NOTHING;

INSERT INTO guardian_profiles (account_id)
VALUES ('11111111-1111-4111-8111-111111111107')
ON CONFLICT (account_id) DO NOTHING;

-- 3. Exploits, portfolio, offres & événements
INSERT INTO user_achievements (id, account_id, title, season, category, highlight_stat, description)
VALUES
  ('22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101', 'Champion National LNBB', '2025-2026', 'TITRE', '18.4 pts · 8.7 reb', 'Titulaire play-offs Palais des Sports Ouaga 2000.'),
  ('22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111105', 'Meilleur Formateur Centre', '2025', 'DISTINCTION', '6 joueurs promus', 'Détection et formation U18.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO club_offers (id, club_account_id, title, position, level, description)
VALUES
  ('33333333-3333-4333-8333-333333333301', '11111111-1111-4111-8111-111111111103', 'Ailier Fort Titulaire — Saison Élite LNBB', 'POWER_FORWARD', 'PRO', 'Recherche poste 4 athlétique pour la saison régulière et la Coupe du Faso.'),
  ('33333333-3333-4333-8333-333333333302', '11111111-1111-4111-8111-111111111103', 'Meneur Espoir U18 — Centre de Formation', 'POINT_GUARD', 'AVANCE', 'Programme de développement U18 avec encadrement technique FEBBA.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO events (id, club_account_id, title, description, event_type, start_at, end_at, location, city, is_public, max_participants)
VALUES
  ('44444444-4444-4444-8444-444444444401', '11111111-1111-4111-8111-111111111103', 'Journée de Détection Ouaga 2000', 'Tests physiques, ateliers tactiques et oppositions 5c5.', 'TRAINING', NOW() + INTERVAL '14 days', NOW() + INTERVAL '14 days 4 hours', 'Palais des Sports de Ouaga 2000', 'Ouagadougou', TRUE, 80)
ON CONFLICT (id) DO NOTHING;

COMMIT;
