package bf.fasohoops.api.event;

import bf.fasohoops.api.auth.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/events")
@SecurityRequirement(name = "bearerAuth")
public class EventRegistrationController {

    private final JdbcTemplate jdbc;

    public EventRegistrationController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping("/my-registrations")
    @Operation(summary = "Lister les IDs des événements auxquels le compte connecté est inscrit")
    public List<String> myRegistrations(@AuthenticationPrincipal Jwt jwt) {
        UUID accountId = UUID.fromString(jwt.getSubject());
        return jdbc.queryForList(
                "SELECT event_id::text FROM event_registrations WHERE account_id = ?",
                String.class, accountId);
    }

    @PostMapping("/{eventId}/register")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    @Operation(summary = "S'inscrire à un événement")
    public RegistrationResult register(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID eventId) {
        UUID accountId = UUID.fromString(jwt.getSubject());
        var events = jdbc.query(
                "SELECT id, is_public, max_participants FROM events WHERE id = ? FOR UPDATE",
                (rs, n) -> new Object[]{
                        rs.getBoolean("is_public"),
                        (Integer) rs.getObject("max_participants")
                }, eventId);
        if (events.isEmpty()) {
            throw new AuthService.AuthFailure(404, "EVENT_NOT_FOUND", "Événement introuvable.");
        }
        Integer maxParticipants = (Integer) events.get(0)[1];
        if (maxParticipants != null) {
            Integer currentCount = jdbc.queryForObject(
                    "SELECT COUNT(*) FROM event_registrations WHERE event_id = ?",
                    Integer.class, eventId);
            if (currentCount != null && currentCount >= maxParticipants) {
                throw new AuthService.AuthFailure(409, "EVENT_FULL", "Cet événement a atteint sa capacité maximale.");
            }
        }
        try {
            jdbc.update(
                    "INSERT INTO event_registrations(id, event_id, account_id, created_at) VALUES (?, ?, ?, NOW())",
                    UUID.randomUUID(), eventId, accountId);
        } catch (DuplicateKeyException ignored) {
            // Idempotent registration
        }
        long count = queryCount(eventId);
        return new RegistrationResult(eventId.toString(), true, count);
    }

    @DeleteMapping("/{eventId}/register")
    @Transactional
    @Operation(summary = "Annuler son inscription à un événement")
    public ResponseEntity<RegistrationResult> unregister(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID eventId) {
        UUID accountId = UUID.fromString(jwt.getSubject());
        jdbc.update("DELETE FROM event_registrations WHERE event_id = ? AND account_id = ?", eventId, accountId);
        long count = queryCount(eventId);
        return ResponseEntity.ok(new RegistrationResult(eventId.toString(), false, count));
    }

    private long queryCount(UUID eventId) {
        Long value = jdbc.queryForObject(
                "SELECT COUNT(*) FROM event_registrations WHERE event_id = ?",
                Long.class, eventId);
        return value == null ? 0L : value;
    }

    public record RegistrationResult(String eventId, boolean registered, long registeredCount) {}
}
