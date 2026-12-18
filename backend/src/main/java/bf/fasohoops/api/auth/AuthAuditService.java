package bf.fasohoops.api.auth;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/**
 * Append-only audit log for identity & authentication events.
 * Never records passwords, raw tokens, or TOTP secrets.
 */
@Service
public class AuthAuditService {

    private final JdbcTemplate jdbc;

    public AuthAuditService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void record(UUID accountId, String eventType, String clientIp, String outcome, String detail) {
        String safeIp = clientIp == null ? null : (clientIp.length() > 45 ? clientIp.substring(0, 45) : clientIp);
        String safeDetail = detail == null ? null : (detail.length() > 255 ? detail.substring(0, 255) : detail);
        jdbc.update(
                "INSERT INTO auth_audit_logs(id, account_id, event_type, client_ip, outcome, detail) VALUES (?,?,?,?,?,?)",
                UUID.randomUUID(), accountId, eventType, safeIp, outcome, safeDetail);
    }
}
