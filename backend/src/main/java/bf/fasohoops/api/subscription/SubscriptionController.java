package bf.fasohoops.api.subscription;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/subscriptions")
@SecurityRequirement(name = "bearerAuth")
public class SubscriptionController {

    private final SubscriptionService subscriptionService;

    public SubscriptionController(SubscriptionService subscriptionService) {
        this.subscriptionService = subscriptionService;
    }

    @GetMapping
    @Operation(summary = "Lister les abonnements du compte connecté")
    public List<Subscription> getSubscriptions(
            @AuthenticationPrincipal Jwt jwt) {
        UUID accountId = UUID.fromString(jwt.getSubject());
        return subscriptionService.getSubscriptionsByAccount(accountId);
    }

    @GetMapping("/{subscriptionId}")
    @Operation(summary = "Récupérer un abonnement par ID")
    public Subscription getSubscription(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID subscriptionId) {
        UUID accountId = UUID.fromString(jwt.getSubject());
        return subscriptionService.getSubscriptionById(subscriptionId, accountId);
    }

    @PostMapping
    @Operation(summary = "Souscrire un abonnement")
    @ResponseStatus(HttpStatus.CREATED)
    public Subscription createSubscription(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody SubscriptionCreateRequest body) {
        UUID accountId = UUID.fromString(jwt.getSubject());
        return subscriptionService.createSubscription(
                accountId, body.planId(), body.durationMonths(), body.autoRenew());
    }

    @DeleteMapping("/{subscriptionId}")
    @Operation(summary = "Annuler un abonnement")
    public ResponseEntity<Void> cancelSubscription(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID subscriptionId) {
        UUID accountId = UUID.fromString(jwt.getSubject());
        subscriptionService.cancelSubscription(subscriptionId, accountId);
        return ResponseEntity.noContent().build();
    }

    // --- Request DTOs ---

    public record SubscriptionCreateRequest(
            @NotBlank @Size(min = 1, max = 100) String planId,
            @Positive Integer durationMonths,
            Boolean autoRenew
    ) {}

    public record SubscriptionResponse(
            UUID id,
            UUID accountId,
            String planId,
            String status,
            LocalDateTime startedAt,
            LocalDateTime expiresAt,
            Boolean autoRenew,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {
        public static SubscriptionResponse from(Subscription subscription) {
            return new SubscriptionResponse(
                    subscription.id(),
                    subscription.accountId(),
                    subscription.planId(),
                    subscription.status(),
                    subscription.startedAt(),
                    subscription.expiresAt(),
                    subscription.autoRenew(),
                    subscription.createdAt(),
                    subscription.updatedAt()
            );
        }
    }
}
