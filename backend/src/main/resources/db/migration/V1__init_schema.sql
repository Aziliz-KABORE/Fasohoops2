-- =============================================================================
-- V1__init_schema.sql
-- FasoHoops.BF — Schéma initial
--
-- Cette migration établit la ligne de base du projet.
-- Les tables métier sont créées dans les migrations suivantes (V2+).
-- =============================================================================

-- Table sentinelle : prouve que Flyway a bien exécuté cette migration.
-- Elle sera conservée en tant que registre d'initialisation de la plateforme.
CREATE TABLE platform_info (
    id               BIGINT PRIMARY KEY DEFAULT 1,
    name             VARCHAR(100)  NOT NULL DEFAULT 'FasoHoops',
    version          VARCHAR(20)   NOT NULL DEFAULT '1.0.0',
    initialized_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT single_row CHECK (id = 1)
);

INSERT INTO platform_info (id, name, version)
VALUES (1, 'FasoHoops.BF', '1.0.0')
ON CONFLICT (id) DO NOTHING;

-- Commentaire de table (visible dans les outils DB)
COMMENT ON TABLE platform_info IS
    'Table sentinelle — confirme que les migrations Flyway ont bien été appliquées depuis la base vide.';

