package bf.fasohoops.api.notification;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/notifications")
@SecurityRequirement(name = "bearerAuth")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    @Operation(summary = "Lister les notifications du compte connecté")
    public List<Notification> getNotifications(
            @AuthenticationPrincipal Jwt jwt) {
        UUID accountId = UUID.fromString(jwt.getSubject());
        return notificationService.getNotificationsByAccount(accountId);
    }

    @GetMapping("/unread-count")
    @Operation(summary = "Nombre de notifications non lues")
    public ResponseEntity<Integer> getUnreadCount(
            @AuthenticationPrincipal Jwt jwt) {
        UUID accountId = UUID.fromString(jwt.getSubject());
        int count = notificationService.getUnreadCount(accountId);
        return ResponseEntity.ok(count);
    }

    @GetMapping("/{notificationId}")
    @Operation(summary = "Récupérer une notification par ID")
    public Notification getNotification(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID notificationId) {
        UUID accountId = UUID.fromString(jwt.getSubject());
        return notificationService.getNotificationById(notificationId, accountId);
    }

    @PutMapping("/{notificationId}/read")
    @Operation(summary = "Marquer une notification comme lue")
    public Notification markAsRead(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID notificationId) {
        UUID accountId = UUID.fromString(jwt.getSubject());
        return notificationService.markAsRead(notificationId, accountId);
    }

    @PutMapping("/read-all")
    @Operation(summary = "Marquer toutes les notifications comme lues")
    public ResponseEntity<Void> markAllAsRead(
            @AuthenticationPrincipal Jwt jwt) {
        UUID accountId = UUID.fromString(jwt.getSubject());
        notificationService.markAllAsRead(accountId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{notificationId}")
    @Operation(summary = "Supprimer une notification")
    public ResponseEntity<Void> deleteNotification(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID notificationId) {
        UUID accountId = UUID.fromString(jwt.getSubject());
        notificationService.deleteNotification(notificationId, accountId);
        return ResponseEntity.noContent().build();
    }
}
