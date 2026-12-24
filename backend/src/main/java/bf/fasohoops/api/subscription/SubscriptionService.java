package bf.fasohoops.api.subscription;

import bf.fasohoops.api.auth.AuthService;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class SubscriptionService {

    private static final String SUBSCRIPTION_NOT_FOUND = "SUBSCRIPTION_NOT_FOUND";

    private final JdbcTemplate jdbc;

    public SubscriptionService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<Subscription> getSubscriptionsByAccount(UUID accountId) {
        return jdbc.query(
                "SELECT id, account_id, plan_id, status, started_at, expires_at, auto_renew, created_at, updated_at " +
                        "FROM subscriptions WHERE account_id = ? ORDER BY created_at DESC",
                new Object[]{accountId},
                (rs, rowNum) -> new Subscription(
                        UUID.fromString(rs.getString("id")),
                        UUID.fromString(rs.getString("account_id")),
                        rs.getString("plan_id"),
                        rs.getString("status"),
                        rs.getObject("started_at", LocalDateTime.class),
                        rs.getObject("expires_at", LocalDateTime.class),
                        rs.getBoolean("auto_renew"),
                        rs.getObject("created_at", LocalDateTime.class),
                        rs.getObject("updated_at", LocalDateTime.class)
                )
        );
    }

    public Subscription getSubscriptionById(UUID subscriptionId, UUID accountId) {
        Subscription subscription = jdbc.queryForObject(
                "SELECT id, account_id, plan_id, status, started_at, expires_at, auto_renew, created_at, updated_at " +
                        "FROM subscriptions WHERE id = ? AND account_id = ?",
                new Object[]{subscriptionId, accountId},
                (rs, rowNum) -> new Subscription(
                        UUID.fromString(rs.getString("id")),
                        UUID.fromString(rs.getString("account_id")),
                        rs.getString("plan_id"),
                        rs.getString("status"),
                        rs.getObject("started_at", LocalDateTime.class),
                        rs.getObject("expires_at", LocalDateTime.class),
                        rs.getBoolean("auto_renew"),
                        rs.getObject("created_at", LocalDateTime.class),
                        rs.getObject("updated_at", LocalDateTime.class)
                )
        );
        if (subscription == null) {
            throw new AuthService.AuthFailure(404, SUBSCRIPTION_NOT_FOUND, "Abonnement introuvable.");
        }
        return subscription;
    }

    @Transactional
    public Subscription createSubscription(UUID accountId, String planId, Integer durationMonths, Boolean autoRenew) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = now.plusMonths(durationMonths == null ? 1 : durationMonths);

        UUID subscriptionId = UUID.randomUUID();
        jdbc.update(
                "INSERT INTO subscriptions(id, account_id, plan_id, status, started_at, expires_at, auto_renew, created_at, updated_at) " +
                        "VALUES (?,?,?,?,?,?,?,NOW(),NOW())",
                subscriptionId, accountId, planId, "ACTIVE", now, expiresAt, autoRenew != null && autoRenew);

        return new Subscription(
                subscriptionId, accountId, planId, "ACTIVE", now, expiresAt, autoRenew != null && autoRenew,
                now, now
        );
    }

    @Transactional
    public void cancelSubscription(UUID subscriptionId, UUID accountId) {
        getSubscriptionById(subscriptionId, accountId);
        jdbc.update(
                "UPDATE subscriptions SET status = 'CANCELLED', updated_at = NOW() WHERE id = ?",
                subscriptionId);
    }
}
