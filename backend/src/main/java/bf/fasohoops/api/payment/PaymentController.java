package bf.fasohoops.api.payment;

import bf.fasohoops.api.auth.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/payments")
@SecurityRequirement(name = "bearerAuth")
public class PaymentController {

    private final PaymentService paymentService;
    private final String webhookSecret;

    public PaymentController(
            PaymentService paymentService,
            @Value("${app.cinetpay.webhook-secret:}") String webhookSecret) {
        this.paymentService = paymentService;
        this.webhookSecret = webhookSecret == null ? "" : webhookSecret.trim();
    }

    @GetMapping
    @Operation(summary = "Lister les paiements du compte connecté")
    public List<Payment> getPayments(
            @AuthenticationPrincipal Jwt jwt) {
        UUID accountId = UUID.fromString(jwt.getSubject());
        return paymentService.getPaymentsByAccount(accountId);
    }

    @GetMapping("/{paymentId}")
    @Operation(summary = "Récupérer un paiement par ID")
    public Payment getPayment(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID paymentId) {
        UUID accountId = UUID.fromString(jwt.getSubject());
        return paymentService.getPaymentById(paymentId, accountId);
    }

    @PostMapping("/initiate")
    @Operation(summary = "Initiateur un paiement (CinetPay) avec clé d'idempotence")
    @ResponseStatus(HttpStatus.CREATED)
    public Payment initiatePayment(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody PaymentInitiateRequest body,
            @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey) {

        UUID accountId = UUID.fromString(jwt.getSubject());
        return paymentService.initiatePayment(
                accountId, body.subscriptionId(), body.provider(), body.transactionId(),
                body.amountFcfa(), "PENDING", body.phoneNumber(), body.redirectUrl(), idempotencyKey);
    }

    @GetMapping("/{paymentId}/status")
    @Operation(summary = "Vérifier le statut d'un paiement")
    public Payment getPaymentStatus(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable UUID paymentId) {
        UUID accountId = UUID.fromString(jwt.getSubject());
        return paymentService.getPaymentById(paymentId, accountId);
    }

    @PostMapping("/webhook")
    @Operation(summary = "Webhook CinetPay pour mise à jour du statut de paiement")
    public ResponseEntity<Void> paymentWebhook(
            @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey,
            @RequestHeader(value = "X-Webhook-Signature", required = false) String signature,
            @Valid @RequestBody PaymentWebhookRequest body) {
        if (webhookSecret.isEmpty()) {
            throw new AuthService.AuthFailure(503, "WEBHOOK_NOT_CONFIGURED",
                    "Le secret webhook CinetPay n'est pas configuré sur cet environnement.");
        }
        verifyHmacSignature(body, signature);
        paymentService.updatePaymentStatus(
                java.util.UUID.fromString(body.paymentId()),
                body.status(),
                body.receiptNumber());
        return ResponseEntity.noContent().build();
    }

    private void verifyHmacSignature(PaymentWebhookRequest body, String signature) {
        if (signature == null || signature.isBlank()) {
            throw new AuthService.AuthFailure(401, "WEBHOOK_SIGNATURE_MISSING", "Signature webhook manquante.");
        }
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(webhookSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            String payload = body.paymentId() + ":" + body.status() + ":" + (body.receiptNumber() == null ? "" : body.receiptNumber());
            String expectedHex = HexFormat.of().formatHex(mac.doFinal(payload.getBytes(StandardCharsets.UTF_8)));
            boolean valid = MessageDigest.isEqual(
                    expectedHex.getBytes(StandardCharsets.UTF_8),
                    signature.trim().toLowerCase(java.util.Locale.ROOT).getBytes(StandardCharsets.UTF_8));
            if (!valid) {
                throw new AuthService.AuthFailure(401, "WEBHOOK_SIGNATURE_INVALID", "Signature webhook invalide.");
            }
        } catch (AuthService.AuthFailure ex) {
            throw ex;
        } catch (Exception ex) {
            throw new AuthService.AuthFailure(401, "WEBHOOK_SIGNATURE_INVALID", "Erreur de vérification webhook.");
        }
    }

    // --- Request DTOs ---

    public record PaymentInitiateRequest(
            UUID subscriptionId,
            @NotBlank @Size(min = 1, max = 50) String provider,
            @NotBlank @Size(min = 1, max = 200) String transactionId,
            @Positive Integer amountFcfa,
            @Size(max = 30) String phoneNumber,
            @Size(max = 500) String redirectUrl
    ) {}

    public record PaymentWebhookRequest(
            @NotBlank @Size(min = 1, max = 200) String paymentId,
            @NotBlank @Size(min = 1, max = 30) String status,
            @Size(max = 100) String receiptNumber
    ) {}

    public record PaymentResponse(
            UUID id,
            UUID accountId,
            UUID subscriptionId,
            String provider,
            String transactionId,
            Integer amountFcfa,
            String status,
            String phoneNumber,
            String redirectUrl,
            String receiptNumber,
            String idempotencyKey,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {
        public static PaymentResponse from(Payment payment) {
            return new PaymentResponse(
                    payment.id(),
                    payment.accountId(),
                    payment.subscriptionId(),
                    payment.provider(),
                    payment.transactionId(),
                    payment.amountFcfa(),
                    payment.status(),
                    payment.phoneNumber(),
                    payment.redirectUrl(),
                    payment.receiptNumber(),
                    payment.idempotencyKey(),
                    payment.createdAt(),
                    payment.updatedAt()
            );
        }
    }
}
