package bf.fasohoops.api.messaging;

import bf.fasohoops.api.auth.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/v1/messages")
@SecurityRequirement(name = "bearerAuth")
public class MessagingController {

    private static final Pattern EMAIL_OR_PHONE_PATTERN = Pattern.compile(
            "(?:[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}|(?:\\+?226|00226)?[\\s.-]?[5-7][0-9]{7})");

    private final JdbcTemplate jdbc;

    public MessagingController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping("/threads")
    @Operation(summary = "Lister les conversations du compte connecté")
    public List<ThreadDto> listThreads(@AuthenticationPrincipal Jwt jwt) {
        UUID me = UUID.fromString(jwt.getSubject());
        List<ThreadHeader> headers = jdbc.query("""
                SELECT mt.id,
                       CASE WHEN mt.participant_a_id = ? THEN mt.participant_b_id ELSE mt.participant_a_id END AS other_id,
                       mt.subject,
                       mt.last_message_at,
                       other.full_name AS other_name,
                       other.role AS other_role,
                       other.validation_status AS other_status,
                       other.city AS other_city,
                       COALESCE(NULLIF(TRIM(cp.club_name), ''), other.city) AS org_name
                  FROM message_threads mt
                  JOIN accounts other ON other.id = (CASE WHEN mt.participant_a_id = ? THEN mt.participant_b_id ELSE mt.participant_a_id END)
                  LEFT JOIN club_profiles cp ON cp.account_id = other.id
                 WHERE mt.participant_a_id = ? OR mt.participant_b_id = ?
                 ORDER BY mt.last_message_at DESC
                """, (rs, n) -> new ThreadHeader(
                UUID.fromString(rs.getString("id")),
                rs.getString("other_id"),
                rs.getString("other_name"),
                rs.getString("other_role"),
                "APPROVED".equals(rs.getString("other_status")),
                rs.getString("org_name"),
                rs.getTimestamp("last_message_at").toInstant()
        ), me, me, me, me);

        return headers.stream().map(header -> {
            List<MessageItemDto> messages = jdbc.query("""
                    SELECT id, sender_account_id, body, created_at
                      FROM messages
                     WHERE thread_id = ?
                     ORDER BY created_at ASC
                    """, (rs, n) -> new MessageItemDto(
                    rs.getString("id"),
                    me.toString().equals(rs.getString("sender_account_id")) ? "me" : "them",
                    rs.getString("body"),
                    rs.getTimestamp("created_at").toInstant()
            ), header.threadId());

            long unreadCount = queryLong(
                    "SELECT COUNT(*) FROM messages WHERE thread_id = ? AND sender_account_id <> ? AND read_at IS NULL",
                    header.threadId(), me);

            return new ThreadDto(
                    header.threadId().toString(),
                    header.otherId(),
                    header.otherName(),
                    header.otherRole(),
                    header.orgName(),
                    header.verified(),
                    unreadCount,
                    header.lastMessageAt(),
                    messages
            );
        }).toList();
    }

    @GetMapping("/contacts")
    @Operation(summary = "Lister les contacts disponibles (clubs/entraîneurs homologués)")
    public List<ContactCandidateDto> listContacts(@AuthenticationPrincipal Jwt jwt) {
        UUID me = UUID.fromString(jwt.getSubject());
        return jdbc.query("""
                SELECT a.id,
                       COALESCE(NULLIF(TRIM(cp.club_name), ''), a.full_name) AS display_name,
                       a.role,
                       a.city
                  FROM accounts a
                  LEFT JOIN club_profiles cp ON cp.account_id = a.id
                 WHERE a.id <> ?
                   AND ((a.role IN ('CLUB', 'COACH') AND a.validation_status = 'APPROVED')
                        OR a.role = 'ADMIN')
                 ORDER BY display_name ASC
                 LIMIT 50
                """, (rs, n) -> new ContactCandidateDto(
                rs.getString("id"),
                rs.getString("display_name"),
                rs.getString("role"),
                rs.getString("city")
        ), me);
    }

    @PostMapping("/threads")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    @Operation(summary = "Démarrer ou réouvrir une conversation avec un destinataire autorisé")
    public ThreadDto startThread(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody StartThreadBody body) {
        UUID me = UUID.fromString(jwt.getSubject());
        UUID targetId = body.recipientAccountId();
        if (me.equals(targetId)) {
            throw new AuthService.AuthFailure(400, "INVALID_RECIPIENT", "Vous ne pouvez pas vous écrire à vous-même.");
        }
        String text = body.initialMessage().trim();
        validateNoContactLeakIfMinor(me, targetId, text);

        var targetRows = jdbc.query(
                "SELECT id FROM accounts WHERE id = ?",
                (rs, n) -> rs.getString("id"), targetId);
        if (targetRows.isEmpty()) {
            throw new AuthService.AuthFailure(404, "RECIPIENT_NOT_FOUND", "Destinataire introuvable.");
        }

        UUID existingThreadId = jdbc.query("""
                SELECT id FROM message_threads
                 WHERE (participant_a_id = ? AND participant_b_id = ?)
                    OR (participant_a_id = ? AND participant_b_id = ?)
                 LIMIT 1
                """, (rs, n) -> UUID.fromString(rs.getString("id")), me, targetId, targetId, me)
                .stream().findFirst().orElse(null);

        UUID threadId = existingThreadId != null ? existingThreadId : UUID.randomUUID();
        if (existingThreadId == null) {
            jdbc.update("""
                    INSERT INTO message_threads(id, participant_a_id, participant_b_id, subject, last_message_at, created_at)
                    VALUES (?, ?, ?, ?, NOW(), NOW())
                    """, threadId, me, targetId, body.subject());
        } else {
            jdbc.update("UPDATE message_threads SET last_message_at = NOW() WHERE id = ?", threadId);
        }

        jdbc.update("""
                INSERT INTO messages(id, thread_id, sender_account_id, body, created_at)
                VALUES (?, ?, ?, ?, NOW())
                """, UUID.randomUUID(), threadId, me, text);

        jdbc.update("""
                INSERT INTO notifications(id, account_id, title, message, type, is_read, link, created_at)
                VALUES (?, ?, ?, ?, 'SYSTEM', FALSE, '/messages', NOW())
                """, UUID.randomUUID(), targetId,
                "Nouveau message reçu",
                "Vous avez reçu un message dans votre messagerie FasoHoops.");

        return listThreads(jwt).stream()
                .filter(t -> t.id().equals(threadId.toString()))
                .findFirst()
                .orElseThrow();
    }

    @PostMapping("/threads/{threadId}/messages")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    @Operation(summary = "Envoyer un message dans une conversation existante")
    public MessageItemDto sendMessage(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID threadId,
            @Valid @RequestBody SendMessageBody body) {
        UUID me = UUID.fromString(jwt.getSubject());
        var rows = jdbc.query("""
                SELECT participant_a_id, participant_b_id
                  FROM message_threads WHERE id = ?
                """, (rs, n) -> new UUID[]{
                UUID.fromString(rs.getString("participant_a_id")),
                UUID.fromString(rs.getString("participant_b_id"))
        }, threadId);
        if (rows.isEmpty()) {
            throw new AuthService.AuthFailure(404, "THREAD_NOT_FOUND", "Conversation introuvable.");
        }
        UUID partA = rows.get(0)[0];
        UUID partB = rows.get(0)[1];
        if (!me.equals(partA) && !me.equals(partB)) {
            throw new AuthService.AuthFailure(403, "THREAD_FORBIDDEN", "Vous n'êtes pas participant à cette conversation.");
        }
        UUID otherId = me.equals(partA) ? partB : partA;

        long recentCount = queryLong(
                "SELECT COUNT(*) FROM messages WHERE sender_account_id = ? AND created_at > NOW() - INTERVAL '1 hour'",
                me);
        if (recentCount >= 30) {
            throw new AuthService.AuthFailure(429, "MESSAGE_RATE_LIMIT",
                    "Limite de 30 messages par heure atteinte.");
        }

        String text = body.body().trim();
        validateNoContactLeakIfMinor(me, otherId, text);

        UUID msgId = UUID.randomUUID();
        jdbc.update("""
                INSERT INTO messages(id, thread_id, sender_account_id, body, created_at)
                VALUES (?, ?, ?, ?, NOW())
                """, msgId, threadId, me, text);
        jdbc.update("UPDATE message_threads SET last_message_at = NOW() WHERE id = ?", threadId);
        jdbc.update("UPDATE messages SET read_at = NOW() WHERE thread_id = ? AND sender_account_id <> ? AND read_at IS NULL",
                threadId, me);
        jdbc.update("""
                INSERT INTO notifications(id, account_id, title, message, type, is_read, link, created_at)
                VALUES (?, ?, ?, ?, 'SYSTEM', FALSE, '/messages', NOW())
                """, UUID.randomUUID(), otherId,
                "Nouveau message reçu",
                "Vous avez reçu un message dans votre messagerie FasoHoops.");

        return new MessageItemDto(msgId.toString(), "me", text, Instant.now());
    }

    private void validateNoContactLeakIfMinor(UUID actorId, UUID otherId, String text) {
        if (!EMAIL_OR_PHONE_PATTERN.matcher(text).find()) {
            return;
        }
        long minorInvolved = queryLong("""
                SELECT COUNT(*) FROM player_profiles
                 WHERE account_id IN (?, ?) AND is_minor = TRUE
                """, actorId, otherId);
        if (minorInvolved > 0) {
            throw new AuthService.AuthFailure(422, "CONTACT_EXCHANGE_FORBIDDEN",
                    "Le partage direct de coordonnées (téléphone ou e-mail) est interdit avec un joueur mineur.");
        }
    }

    private long queryLong(String sql, Object... args) {
        Long value = jdbc.queryForObject(sql, Long.class, args);
        return value == null ? 0L : value;
    }

    private record ThreadHeader(
            UUID threadId,
            String otherId,
            String otherName,
            String otherRole,
            boolean verified,
            String orgName,
            Instant lastMessageAt
    ) {}

    public record StartThreadBody(
            @NotNull UUID recipientAccountId,
            @Size(max = 160) String subject,
            @NotBlank @Size(min = 1, max = 2000) String initialMessage
    ) {}

    public record SendMessageBody(@NotBlank @Size(min = 1, max = 2000) String body) {}

    public record ContactCandidateDto(String id, String displayName, String role, String city) {}

    public record MessageItemDto(String id, String sender, String text, Instant createdAt) {}

    public record ThreadDto(
            String id,
            String contactId,
            String contactName,
            String contactRole,
            String clubOrOrg,
            boolean verified,
            long unreadCount,
            Instant lastTimestamp,
            List<MessageItemDto> messages
    ) {}
}
