package bf.fasohoops.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.security.autoconfigure.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Point d'entrée principal — FasoHoops.BF Backend API.
 *
 * <p>
 * Structure modulaire par package fonctionnel :
 * <ul>
 * <li>{@code auth} — Authentification et gestion des jetons</li>
 * <li>{@code user} — Comptes utilisateurs multi-rôles</li>
 * <li>{@code profile} — Profils par rôle et liens entre comptes</li>
 * <li>{@code search} — Moteur de recherche de joueurs</li>
 * <li>{@code offer} — Offres de recrutement et candidatures</li>
 * <li>{@code messaging} — Messagerie et notifications temps réel</li>
 * <li>{@code event} — Événements et compétitions</li>
 * <li>{@code stats} — Statistiques et exports</li>
 * <li>{@code admin} — Administration FEBBA et audit</li>
 * <li>{@code payment} — Abonnements CinetPay</li>
 * <li>{@code common} — Utilitaires partagés (erreurs, pagination,
 * sécurité)</li>
 * <li>{@code config} — Configuration Spring (Security, CORS, OpenAPI,
 * WebSocket)</li>
 * </ul>
 */
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
@ConfigurationPropertiesScan
@EnableScheduling
public class FasohoopsApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(FasohoopsApiApplication.class, args);
    }
}
