package bf.fasohoops.api.payment;

import bf.fasohoops.api.auth.AuthService;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class PaymentService {

    private static final String PAYMENT_NOT_FOUND = "PAYMENT_NOT_FOUND";
    private static final String IDEMPOTENCY_KEY_CONFLICT = "IDEMPOTENCY_KEY_CONFLICT";

    private final JdbcTemplate jdbc;

    public PaymentService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<Payment> getPaymentsByAccount(UUID accountId) {
        return jdbc.query(
                "SELECT id, account_id, subscription_id, provider, transaction_id, amount_fcfa, status, " +
                        "phone_number, redirect_url, receipt_number, idempotency_key, created_at, updated_at " +
                        "FROM payments WHERE account_id = ? ORDER BY created_at DESC",
                new Object[]{accountId},
                (rs, rowNum) -> new Payment(
                        UUID.fromString(rs.getString("id")),
                        UUID.fromString(rs.getString("account_id")),
                        rs.getObject("subscription_id", UUID.class),
                        rs.getString("provider"),
                        rs.getString("transaction_id"),
                        rs.getInt("amount_fcfa"),
                        rs.getString("status"),
                        rs.getString("phone_number"),
                        rs.getString("redirect_url"),
                        rs.getString("receipt_number"),
                        rs.getString("idempotency_key"),
                        rs.getObject("created_at", LocalDateTime.class),
                        rs.getObject("updated_at", LocalDateTime.class)
                )
        );
    }

    public Payment getPaymentById(UUID paymentId, UUID accountId) {
        Payment payment = jdbc.queryForObject(
                "SELECT id, account_id, subscription_id, provider, transaction_id, amount_fcfa, status, " +
                        "phone_number, redirect_url, receipt_number, idempotency_key, created_at, updated_at " +
                        "FROM payments WHERE id = ? AND account_id = ?",
                new Object[]{paymentId, accountId},
                (rs, rowNum) -> new Payment(
                        UUID.fromString(rs.getString("id")),
                        UUID.fromString(rs.getString("account_id")),
                        rs.getObject("subscription_id", UUID.class),
                        rs.getString("provider"),
                        rs.getString("transaction_id"),
                        rs.getInt("amount_fcfa"),
                        rs.getString("status"),
                        rs.getString("phone_number"),
                        rs.getString("redirect_url"),
                        rs.getString("receipt_number"),
                        rs.getString("idempotency_key"),
                        rs.getObject("created_at", LocalDateTime.class),
                        rs.getObject("updated_at", LocalDateTime.class)
                )
        );
        if (payment == null) {
            throw new AuthService.AuthFailure(404, PAYMENT_NOT_FOUND, "Paiement introuvable.");
        }
        return payment;
    }

    public Payment getPaymentByIdempotencyKey(String idempotencyKey) {
        return jdbc.queryForObject(
                "SELECT id, account_id, subscription_id, provider, transaction_id, amount_fcfa, status, " +
                        "phone_number, redirect_url, receipt_number, idempotency_key, created_at, updated_at " +
                        "FROM payments WHERE idempotency_key = ?",
                new Object[]{idempotencyKey},
                (rs, rowNum) -> new Payment(
                        UUID.fromString(rs.getString("id")),
                        UUID.fromString(rs.getString("account_id")),
                        rs.getObject("subscription_id", UUID.class),
                        rs.getString("provider"),
                        rs.getString("transaction_id"),
                        rs.getInt("amount_fcfa"),
                        rs.getString("status"),
                        rs.getString("phone_number"),
                        rs.getString("redirect_url"),
                        rs.getString("receipt_number"),
                        rs.getString("idempotency_key"),
                        rs.getObject("created_at", LocalDateTime.class),
                        rs.getObject("updated_at", LocalDateTime.class)
                )
        );
    }

    @Transactional
    public Payment initiatePayment(
            UUID accountId, UUID subscriptionId, String provider, String transactionId,
            Integer amountFcfa, String status, String phoneNumber, String redirectUrl,
            String idempotencyKey) {

        // Vérification d'idempotence : si la clé existe déjà, retourner le paiement existant
        if (idempotencyKey != null && !idempotencyKey.isBlank()) {
            Payment existing = getPaymentByIdempotencyKey(idempotencyKey);
            if (existing != null) {
                return existing;
            }
        }

        UUID paymentId = UUID.randomUUID();
        LocalDateTime now = LocalDateTime.now();
        jdbc.update(
                "INSERT INTO payments(id, account_id, subscription_id, provider, transaction_id, amount_fcfa, " +
                        "status, phone_number, redirect_url, receipt_number, idempotency_key, created_at, updated_at) " +
                        "VALUES (?,?,?,?,?,?,?,?,?,?,?,NOW(),NOW())",
                paymentId, accountId, subscriptionId, provider, transactionId, amountFcfa, status,
                phoneNumber, redirectUrl, null, idempotencyKey);

        return new Payment(
                paymentId, accountId, subscriptionId, provider, transactionId, amountFcfa, status,
                phoneNumber, redirectUrl, null, idempotencyKey, now, now
        );
    }

    @Transactional
    public Payment updatePaymentStatus(UUID paymentId, String status, String receiptNumber) {
        Payment payment = getPaymentByIdInternal(paymentId);
        jdbc.update(
                "UPDATE payments SET status = ?, receipt_number = ?, updated_at = NOW() WHERE id = ?",
                status, receiptNumber, paymentId);
        return getPaymentByIdInternal(paymentId);
    }

    // Méthode utilitaire pour récupérer un paiement sans filtre par compte (usage interne webhook)
    private Payment getPaymentByIdInternal(UUID paymentId) {
        return getPaymentById(paymentId, null);
    }
}
