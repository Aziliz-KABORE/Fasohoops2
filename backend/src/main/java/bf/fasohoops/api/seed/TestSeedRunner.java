package bf.fasohoops.api.seed;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.sql.Date;
import java.time.LocalDate;
import java.util.HexFormat;
import java.util.UUID;

/**
 * Peuple de manière idempotente des données de test réalistes (tous rôles,
 * offres, événements, consentements, exploits et portfolio) uniquement lorsque
 * {@code app.seed.enabled=true} (profil {@code dev} ou variable {@code APP_SEED_ENABLED=true}).
 */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
public class TestSeedRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(TestSeedRunner.class);
    public static final String DEFAULT_TEST_PASSWORD = "FasoHoops!Test2026";

    private static final UUID PLAYER_ELITE_ID = seedUuid("account:player-elite");
    private static final UUID PLAYER_U18_ID = seedUuid("account:player-u18");
    private static final UUID CLUB_APPROVED_ID = seedUuid("account:club-douanes");
    private static final UUID CLUB_PENDING_ID = seedUuid("account:club-pending");
    private static final UUID COACH_APPROVED_ID = seedUuid("account:coach-sawadogo");
    private static final UUID AGENT_APPROVED_ID = seedUuid("account:agent-bere");
    private static final UUID GUARDIAN_ID = seedUuid("account:guardian-diallo");

    private static final UUID OFFER_1_ID = seedUuid("offer:douanes-pf");
    private static final UUID OFFER_2_ID = seedUuid("offer:douanes-pg");
    private static final UUID EVENT_1_ID = seedUuid("event:detection-ouaga");
    private static final UUID EVENT_2_ID = seedUuid("event:tournoi-bobo");

    private final JdbcTemplate jdbc;
    private final PasswordEncoder passwordEncoder;

    public TestSeedRunner(JdbcTemplate jdbc, PasswordEncoder passwordEncoder) {
        this.jdbc = jdbc;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        seedAll();
    }

    public void seedAll() {
        String encodedPassword = passwordEncoder.encode(DEFAULT_TEST_PASSWORD);

        upsertAccount(PLAYER_ELITE_ID, "joueur.elite@seed.fasohoops.bf", encodedPassword,
                "Koné Traoré", "PLAYER", "NOT_APPLICABLE", "Ouagadougou", true);
        upsertAccount(PLAYER_U18_ID, "joueur.u18@seed.fasohoops.bf", encodedPassword,
                "Moussa Diallo", "PLAYER", "NOT_APPLICABLE", "Bobo-Dioulasso", true);
        upsertAccount(CLUB_APPROVED_ID, "club.douanes@seed.fasohoops.bf", encodedPassword,
                "AS Douanes Ouagadougou", "CLUB", "APPROVED", "Ouagadougou", true);
        upsertAccount(CLUB_PENDING_ID, "club.pending@seed.fasohoops.bf", encodedPassword,
                "Association Sportive Koudougou", "CLUB", "PENDING", "Koudougou", true);
        upsertAccount(COACH_APPROVED_ID, "coach.sawadogo@seed.fasohoops.bf", encodedPassword,
                "Coach Issaka Sawadogo", "COACH", "APPROVED", "Ouagadougou", true);
        upsertAccount(AGENT_APPROVED_ID, "agent.bere@seed.fasohoops.bf", encodedPassword,
                "Salifou Béré", "AGENT", "APPROVED", "Banfora", true);
        upsertAccount(GUARDIAN_ID, "tuteur.diallo@seed.fasohoops.bf", encodedPassword,
                "Mariam Diallo", "GUARDIAN", "NOT_APPLICABLE", "Bobo-Dioulasso", true);

        // Profils & fiches métiers
        jdbc.update("""
                INSERT INTO user_profiles(account_id, birth_date, gender, bio)
                VALUES (?, ?, 'MALE', ?)
                ON CONFLICT (account_id) DO NOTHING
                """, PLAYER_ELITE_ID, Date.valueOf(LocalDate.of(2002, 5, 14)),
                "Ailier fort explosif, solide au rebond défensif et expérimenté en LNBB Élite.");

        jdbc.update("""
                INSERT INTO user_profiles(account_id, birth_date, gender, bio)
                VALUES (?, ?, 'MALE', ?)
                ON CONFLICT (account_id) DO NOTHING
                """, PLAYER_U18_ID, Date.valueOf(LocalDate.now().minusYears(16)),
                "Meneur organisateur U18 rapide en transition, vision de jeu et adresse à mi-distance.");

        jdbc.update("""
                INSERT INTO player_profiles(account_id, position, height_cm, weight_kg, level, is_minor, febba_licensed, visibility_requested, moderation_status)
                VALUES (?, 'POWER_FORWARD', 198, 91, 'PRO', FALSE, TRUE, TRUE, 'PUBLISHED')
                ON CONFLICT (account_id) DO NOTHING
                """, PLAYER_ELITE_ID);

        jdbc.update("""
                INSERT INTO player_profiles(account_id, position, height_cm, weight_kg, level, is_minor, febba_licensed, visibility_requested, moderation_status)
                VALUES (?, 'POINT_GUARD', 181, 74, 'AVANCE', TRUE, TRUE, TRUE, 'PUBLISHED')
                ON CONFLICT (account_id) DO NOTHING
                """, PLAYER_U18_ID);

        jdbc.update("""
                INSERT INTO player_profile_goals(account_id, position, goal)
                VALUES (?, 0, 'Intégrer la sélection nationale A'), (?, 1, 'Maintenir > 38% à 3 points')
                ON CONFLICT (account_id, position) DO NOTHING
                """, PLAYER_ELITE_ID, PLAYER_ELITE_ID);

        jdbc.update("""
                INSERT INTO club_profiles(account_id, club_name, city, league, registration_number)
                VALUES (?, 'AS Douanes Ouagadougou', 'Ouagadougou', 'LNBB Élite', 'FEBBA-CLUB-2026-001'),
                       (?, 'Association Sportive Koudougou', 'Koudougou', 'Division 2 Centre-Ouest', 'FEBBA-CLUB-2026-044')
                ON CONFLICT (account_id) DO NOTHING
                """, CLUB_APPROVED_ID, CLUB_PENDING_ID);

        jdbc.update("""
                INSERT INTO coach_profiles(account_id, certification_level, experience_years, specialty)
                VALUES (?, 'FIBA Niveau 2', 9, 'Formation U18 & Défense collective')
                ON CONFLICT (account_id) DO NOTHING
                """, COACH_APPROVED_ID);

        jdbc.update("""
                INSERT INTO agent_profiles(account_id, agency_name, license_number)
                VALUES (?, 'Faso Hoops Management', 'AGT-FEBBA-2026-01')
                ON CONFLICT (account_id) DO NOTHING
                """, AGENT_APPROVED_ID);

        jdbc.update("""
                INSERT INTO guardian_profiles(account_id)
                VALUES (?)
                ON CONFLICT (account_id) DO NOTHING
                """, GUARDIAN_ID);

        // Lien & consentement parental pour le joueur mineur U18
        jdbc.update("""
                INSERT INTO guardian_links(id, player_account_id, guardian_account_id, relationship, status)
                VALUES (?, ?, ?, 'PARENT', 'ACTIVE')
                ON CONFLICT (player_account_id, guardian_account_id) DO NOTHING
                """, seedUuid("guardian-link:u18"), PLAYER_U18_ID, GUARDIAN_ID);

        String consentText = "Consentement parental FasoHoops v1 pour visibilité sportive encadrée U18.";
        jdbc.update("""
                INSERT INTO guardian_consents(id, player_account_id, guardian_account_id, consent_version, consent_text, consent_text_hash, status, actor_account_id, client_ip)
                VALUES (?, ?, ?, 'v1', ?, ?, 'GRANTED', ?, '127.0.0.1')
                ON CONFLICT (id) DO NOTHING
                """, seedUuid("guardian-consent:u18"), PLAYER_U18_ID, GUARDIAN_ID,
                consentText, sha256Hex(consentText), GUARDIAN_ID);

        // Exploits & portfolio sportif
        jdbc.update("""
                INSERT INTO user_achievements(id, account_id, title, season, category, highlight_stat, description)
                VALUES (?, ?, 'Champion National LNBB', '2025-2026', 'TITRE', '18.4 pts · 8.7 reb', 'Titulaire tout au long des play-offs au Palais des Sports de Ouaga 2000.'),
                       (?, ?, 'Meilleur Rebondeur du Tournoi', '2025', 'DISTINCTION', '14 rebonds en finale', 'Distinction remise par la FEBBA.'),
                       (?, ?, 'Meilleur Formateur Régional Centre', '2025', 'DISTINCTION', '6 joueurs promus Élite', 'Encadrement U18 et détection nationale.')
                ON CONFLICT (id) DO NOTHING
                """,
                seedUuid("ach:player-1"), PLAYER_ELITE_ID,
                seedUuid("ach:player-2"), PLAYER_ELITE_ID,
                seedUuid("ach:coach-1"), COACH_APPROVED_ID);

        jdbc.update("""
                INSERT INTO user_portfolio_items(id, account_id, media_kind, media_url, asset_id, title, category, description)
                VALUES (?, ?, 'VIDEO', 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', NULL, 'Highlights Saison LNBB 2026', 'MATCH', 'Actions décisives, contres et rebonds offensifs.'),
                       (?, ?, 'IMAGE', '/logo.svg', NULL, 'Session Préparation Physique', 'ENTRAINEMENT', 'Travail d''explosivité avant play-offs.')
                ON CONFLICT (id) DO NOTHING
                """,
                seedUuid("port:player-vid"), PLAYER_ELITE_ID,
                seedUuid("port:player-img"), PLAYER_ELITE_ID);

        // Offres, événements, candidatures, effectif, messages et notifications
        jdbc.update("""
                INSERT INTO club_offers(id, club_account_id, title, position, level, description)
                VALUES (?, ?, 'Ailier Fort Titulaire — Saison Élite LNBB', 'POWER_FORWARD', 'PRO', 'Recherche poste 4 athlétique pour la saison régulière et la Coupe du Faso.'),
                       (?, ?, 'Meneur Espoir U18 — Centre de Formation', 'POINT_GUARD', 'AVANCE', 'Programme de développement U18 avec encadrement technique FEBBA.')
                ON CONFLICT (id) DO NOTHING
                """, OFFER_1_ID, CLUB_APPROVED_ID, OFFER_2_ID, CLUB_APPROVED_ID);

        jdbc.update("""
                INSERT INTO events(id, club_account_id, title, description, event_type, start_at, end_at, location, city, is_public, max_participants)
                VALUES (?, ?, 'Journée de Détection Ouaga 2000', 'Tests physiques, ateliers tactiques et oppositions 5c5 supervisés par les recruteurs.', 'TRAINING', NOW() + INTERVAL '14 days', NOW() + INTERVAL '14 days 4 hours', 'Palais des Sports de Ouaga 2000', 'Ouagadougou', TRUE, 80),
                       (?, ?, 'Tournoi de Pré-saison des Hauts-Bassins', 'Rencontres inter-clubs de préparation ouverte au public et aux agents.', 'TOURNAMENT', NOW() + INTERVAL '25 days', NOW() + INTERVAL '27 days', 'Gymnase Banfora / Bobo', 'Bobo-Dioulasso', TRUE, 120)
                ON CONFLICT (id) DO NOTHING
                """, EVENT_1_ID, CLUB_APPROVED_ID, EVENT_2_ID, CLUB_APPROVED_ID);

        jdbc.update("""
                INSERT INTO club_team_members(id, club_account_id, player_account_id, full_name, position, squad, height_cm, jersey_number, febba_licensed)
                VALUES (?, ?, ?, 'Koné Traoré', 'POWER_FORWARD', 'SENIOR_ELITE', 198, 11, TRUE),
                       (?, ?, ?, 'Moussa Diallo', 'POINT_GUARD', 'U18_ESPOIRS', 181, 4, TRUE)
                ON CONFLICT (id) DO NOTHING
                """, seedUuid("roster:1"), CLUB_APPROVED_ID, PLAYER_ELITE_ID,
                seedUuid("roster:2"), CLUB_APPROVED_ID, PLAYER_U18_ID);

        jdbc.update("""
                INSERT INTO offer_applications(id, offer_id, applicant_account_id, motivation, stage)
                VALUES (?, ?, ?, 'Disponible immédiatement pour les séances de détection.', 'SHORTLISTED')
                ON CONFLICT (offer_id, applicant_account_id) DO NOTHING
                """, seedUuid("app:1"), OFFER_1_ID, PLAYER_ELITE_ID);

        jdbc.update("""
                INSERT INTO event_registrations(id, event_id, account_id)
                VALUES (?, ?, ?)
                ON CONFLICT (event_id, account_id) DO NOTHING
                """, seedUuid("evreg:1"), EVENT_1_ID, PLAYER_ELITE_ID);

        UUID threadId = seedUuid("thread:club-player");
        jdbc.update("""
                INSERT INTO message_threads(id, participant_a_id, participant_b_id, subject)
                VALUES (?, ?, ?, 'Invitation séance de détection')
                ON CONFLICT (id) DO NOTHING
                """, threadId, CLUB_APPROVED_ID, PLAYER_ELITE_ID);

        jdbc.update("""
                INSERT INTO messages(id, thread_id, sender_account_id, body)
                VALUES (?, ?, ?, 'Bonjour Koné, nous avons consulté votre fiche et souhaitons vous inviter mardi au Palais des Sports.')
                ON CONFLICT (id) DO NOTHING
                """, seedUuid("msg:1"), threadId, CLUB_APPROVED_ID);

        jdbc.update("""
                INSERT INTO notifications(id, account_id, title, message, type, is_read, link)
                VALUES (?, ?, 'Bienvenue sur FasoHoops.BF', 'Complétez vos exploits et votre portfolio vidéo pour gagner en visibilité.', 'SYSTEM', FALSE, '/profil')
                ON CONFLICT (id) DO NOTHING
                """, seedUuid("notif:1"), PLAYER_ELITE_ID);

        log.info("Test seeds initialized idempotently (7 test accounts across all roles).");
    }

    private void upsertAccount(UUID id,
                               String email,
                               String encodedPassword,
                               String fullName,
                               String role,
                               String validationStatus,
                               String city,
                               boolean emailVerified) {
        jdbc.update("""
                INSERT INTO accounts(id, email, password_hash, full_name, role, validation_status, city, email_verified, email_verified_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, CASE WHEN ? THEN NOW() ELSE NULL END)
                ON CONFLICT (email) DO NOTHING
                """, id, email, encodedPassword, fullName, role, validationStatus, city, emailVerified, emailVerified);
    }

    static UUID seedUuid(String key) {
        return UUID.nameUUIDFromBytes(("fasohoops-seed:" + key).getBytes(StandardCharsets.UTF_8));
    }

    private static String sha256Hex(String value) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
