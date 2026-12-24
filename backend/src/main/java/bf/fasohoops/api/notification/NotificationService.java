package bf.fasohoops.api.notification;

import bf.fasohoops.api.auth.AuthService;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class NotificationService {

    private static final String NOTIFICATION_NOT_FOUND = "NOTIFICATION_NOT_FOUND";

    private final JdbcTemplate jdbc;

    public NotificationService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<Notification> getNotificationsByAccount(UUID accountId) {
        return jdbc.query(
                "SELECT id, account_id, title, message, type, is_read, link, created_at, read_at " +
                        "FROM notifications WHERE account_id = ? ORDER BY created_at DESC",
                new Object[]{accountId},
                (rs, rowNum) -> new Notification(
                        UUID.fromString(rs.getString("id")),
                        UUID.fromString(rs.getString("account_id")),
                        rs.getString("title"),
                        rs.getString("message"),
                        rs.getString("type"),
                        rs.getBoolean("is_read"),
                        rs.getString("link"),
                        rs.getObject("created_at", LocalDateTime.class),
                        rs.getObject("read_at", LocalDateTime.class)
                )
        );
    }

    public int getUnreadCount(UUID accountId) {
        Integer count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM notifications WHERE account_id = ? AND is_read = FALSE",
                Integer.class, accountId);
        return count == null ? 0 : count;
    }

    public Notification getNotificationById(UUID notificationId, UUID accountId) {
        Notification notification = jdbc.queryForObject(
                "SELECT id, account_id, title, message, type, is_read, link, created_at, read_at " +
                        "FROM notifications WHERE id = ? AND account_id = ?",
                new Object[]{notificationId, accountId},
                (rs, rowNum) -> new Notification(
                        UUID.fromString(rs.getString("id")),
                        UUID.fromString(rs.getString("account_id")),
                        rs.getString("title"),
                        rs.getString("message"),
                        rs.getString("type"),
                        rs.getBoolean("is_read"),
                        rs.getString("link"),
                        rs.getObject("created_at", LocalDateTime.class),
                        rs.getObject("read_at", LocalDateTime.class)
                )
        );
        if (notification == null) {
            throw new AuthService.AuthFailure(404, NOTIFICATION_NOT_FOUND, "Notification introuvable.");
        }
        return notification;
    }

    @Transactional
    public Notification markAsRead(UUID notificationId, UUID accountId) {
        Notification notification = getNotificationById(notificationId, accountId);
        if (!notification.isRead()) {
            jdbc.update(
                    "UPDATE notifications SET is_read = TRUE, read_at = NOW() WHERE id = ?",
                    notificationId);
        }
        return getNotificationById(notificationId, accountId);
    }

    @Transactional
    public void markAllAsRead(UUID accountId) {
        jdbc.update(
                "UPDATE notifications SET is_read = TRUE, read_at = NOW() WHERE account_id = ? AND is_read = FALSE",
                accountId);
    }

    @Transactional
    public void deleteNotification(UUID notificationId, UUID accountId) {
        jdbc.update(
                "DELETE FROM notifications WHERE id = ? AND account_id = ?",
                notificationId, accountId);
    }

    /**
     * Crée une notification pour un compte. Méthode utilitaire appelée en interne.
     */
    @Transactional
    public Notification createNotification(UUID accountId, String title, String message, String type, String link) {
        UUID notificationId = UUID.randomUUID();
        jdbc.update(
                "INSERT INTO notifications(id, account_id, title, message, type, is_read, link, created_at) " +
                        "VALUES (?,?,?,?,?,FALSE,?,NOW())",
                notificationId, accountId, title, message, type, link);
        return new Notification(
                notificationId, accountId, title, message, type, false, link,
                LocalDateTime.now(), null
        );
    }
}
