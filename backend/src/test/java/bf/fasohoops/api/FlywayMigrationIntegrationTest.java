package bf.fasohoops.api;

import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.MigrationInfo;
import org.flywaydb.core.api.MigrationState;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * AC-0-3 et AC-0-4 — Vérifie que les migrations Flyway s'exécutent correctement
 * depuis une base vide grâce à Testcontainers PostgreSQL.
 *
 * <p>Given : une base PostgreSQL vide (Testcontainers).
 * When  : Spring Boot démarre et Flyway s'exécute.
 * Then  : toutes les migrations sont appliquées avec succès.
 */
@DisplayName("AC-0-3 / AC-0-4 : Flyway migrations run from empty database")
class FlywayMigrationIntegrationTest extends AbstractIntegrationTest {

    @Autowired
    private Flyway flyway;

    @Test
    @DisplayName("Au moins une migration doit avoir été appliquée")
    void atLeastOneMigrationMustBeApplied() {
        MigrationInfo[] applied = flyway.info().applied();
        assertThat(applied)
                .as("Au moins V1 doit être appliquée")
                .isNotEmpty();
    }

    @Test
    @DisplayName("Toutes les migrations appliquées doivent être dans l'état SUCCESS")
    void allAppliedMigrationsMustSucceed() {
        MigrationInfo[] applied = flyway.info().applied();
        for (MigrationInfo info : applied) {
            assertThat(info.getState())
                    .as("Migration %s doit être en état SUCCESS, trouvé : %s",
                            info.getVersion(), info.getState())
                    .isIn(MigrationState.SUCCESS, MigrationState.BASELINE);
        }
    }

    @Test
    @DisplayName("Il ne doit pas rester de migrations en attente après le démarrage")
    void noPendingMigrationsAfterStartup() {
        MigrationInfo[] pending = flyway.info().pending();
        assertThat(pending)
                .as("Aucune migration ne doit rester en attente")
                .isEmpty();
    }

    @Test
    @DisplayName("V1__init_schema doit figurer parmi les migrations appliquées")
    void v1InitSchemaMustBeApplied() {
        MigrationInfo[] applied = flyway.info().applied();
        boolean v1Found = java.util.Arrays.stream(applied)
                .anyMatch(m -> m.getVersion() != null
                        && m.getVersion().getVersion().equals("1")
                        && m.getState() == MigrationState.SUCCESS);
        assertThat(v1Found)
                .as("V1__init_schema doit être appliquée avec succès")
                .isTrue();
    }
}

