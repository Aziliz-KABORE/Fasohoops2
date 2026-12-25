package bf.fasohoops.api.auth;

import bf.fasohoops.api.common.error.ApiError;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Duration;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/auth")
@Validated
public class AuthController {

    private static final String COOKIE = "refresh_token";
    private static final Set<String> SELF_SERVICE_ROLES = Set.of("PLAYER", "COACH", "GUARDIAN", "CLUB", "AGENT");

    private final AuthService auth;
    private final AuthRateLimiter rateLimiter;
    private final ClientIpResolver ipResolver;
    private final boolean secureCookies;
    private final Duration refreshTtl;

    public AuthController(AuthService auth,
                          AuthRateLimiter rateLimiter,
                          ClientIpResolver ipResolver,
                          @Value("${app.security.cookie.secure:false}") boolean secureCookies,
                          @Value("${app.security.refresh-token-ttl:P30D}") Duration refreshTtl) {
        this.auth = auth;
        this.rateLimiter = rateLimiter;
        this.ipResolver = ipResolver;
        this.secureCookies = secureCookies;
        this.refreshTtl = refreshTtl;
    }

    @PostMapping("/register")
    public ResponseEntity<LoginResponse> register(@Valid @RequestBody RegisterBody body, HttpServletRequest request) {
        String ip = ipResolver.resolve(request);
        rateLimiter.checkOrThrow(AuthRateLimiter.Action.REGISTER, ip);
        if (!SELF_SERVICE_ROLES.contains(body.role())) {
            throw new AuthService.AuthFailure(400, "INVALID_ROLE", "Ce rôle ne peut pas être choisi à l'inscription.");
        }
        AuthService.IssuedSession issued = auth.register(
                new AuthService.RegisterRequest(
                        body.email(),
                        body.password(),
                        body.fullName(),
                        body.role(),
                        body.city(),
                        body.position(),
                        body.level(),
                        body.heightCm(),
                        body.clubName(),
                        body.league(),
                        body.registrationNumber(),
                        body.certificationLevel(),
                        body.experienceYears(),
                        body.specialty(),
                        body.agencyName(),
                        body.licenseNumber()), ip);
        return sessionResponse(HttpStatus.CREATED, issued);
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginBody body, HttpServletRequest request) {
        String ip = ipResolver.resolve(request);
        rateLimiter.checkOrThrow(AuthRateLimiter.Action.LOGIN, ip);
        AuthService.IssuedSession issued = auth.login(new AuthService.LoginRequest(body.email(), body.password()), ip);
        return sessionResponse(HttpStatus.OK, issued);
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(@CookieValue(name = COOKIE, required = false) String token, HttpServletRequest request) {
        String ip = ipResolver.resolve(request);
        rateLimiter.checkOrThrow(AuthRateLimiter.Action.REFRESH, ip);
        AuthService.IssuedSession issued = auth.refresh(token, ip);
        if (issued == null) {
            ApiError problem = ApiError.builder()
                    .type("https://fasohoops.bf/errors/invalid-refresh-token")
                    .title("Session expirée")
                    .status(401)
                    .code("INVALID_REFRESH_TOKEN")
                    .detail("La session a expiré ou doit être renouvelée.")
                    .instance("/api/v1/auth/refresh")
                    .build();
            return ResponseEntity.status(401)
                    .contentType(MediaType.APPLICATION_PROBLEM_JSON)
                    .header(HttpHeaders.SET_COOKIE, refreshCookie("", Duration.ZERO).toString())
                    .body(problem);
        }
        return sessionResponse(HttpStatus.OK, issued);
    }

    @PostMapping("/logout")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<Void> logout(@AuthenticationPrincipal Jwt jwt,
                                       @CookieValue(name = COOKIE, required = false) String token,
                                       HttpServletRequest request) {
        auth.logout(UUID.fromString(jwt.getSubject()), token, ipResolver.resolve(request));
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, refreshCookie("", Duration.ZERO).toString())
                .build();
    }

    @GetMapping("/me")
    @SecurityRequirement(name = "bearerAuth")
    public AuthService.Account me(@AuthenticationPrincipal Jwt jwt) {
        return auth.account(UUID.fromString(jwt.getSubject()));
    }

    @PostMapping("/email/verify")
    public ResponseEntity<StatusMessageResponse> verifyEmail(@Valid @RequestBody TokenBody body, HttpServletRequest request) {
        String ip = ipResolver.resolve(request);
        rateLimiter.checkOrThrow(AuthRateLimiter.Action.EMAIL_VERIFY, ip);
        auth.verifyEmail(body.token(), ip);
        return ResponseEntity.ok(new StatusMessageResponse("Adresse e-mail vérifiée."));
    }

    @PostMapping("/email/resend")
    public ResponseEntity<StatusMessageResponse> resendVerification(@Valid @RequestBody EmailBody body, HttpServletRequest request) {
        String ip = ipResolver.resolve(request);
        rateLimiter.checkOrThrow(AuthRateLimiter.Action.EMAIL_VERIFY, ip);
        auth.resendEmailVerification(body.email(), ip);
        return ResponseEntity.accepted().body(new StatusMessageResponse(
                "Si un compte non vérifié correspond à cette adresse, un nouvel e-mail de vérification a été envoyé."));
    }

    @PostMapping("/password/forgot")
    public ResponseEntity<StatusMessageResponse> forgotPassword(@Valid @RequestBody EmailBody body, HttpServletRequest request) {
        String ip = ipResolver.resolve(request);
        rateLimiter.checkOrThrow(AuthRateLimiter.Action.PASSWORD_RESET, ip);
        auth.requestPasswordReset(body.email(), ip);
        return ResponseEntity.accepted().body(new StatusMessageResponse(
                "Si un compte correspond à cette adresse, un lien de réinitialisation a été envoyé."));
    }

    @PostMapping("/password/reset")
    public ResponseEntity<StatusMessageResponse> resetPassword(@Valid @RequestBody ResetPasswordBody body, HttpServletRequest request) {
        String ip = ipResolver.resolve(request);
        rateLimiter.checkOrThrow(AuthRateLimiter.Action.PASSWORD_RESET, ip);
        auth.resetPassword(body.token(), body.newPassword(), ip);
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, refreshCookie("", Duration.ZERO).toString())
                .body(new StatusMessageResponse("Mot de passe réinitialisé. Veuillez vous reconnecter."));
    }

    @PostMapping("/password/change")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<StatusMessageResponse> changePassword(@AuthenticationPrincipal Jwt jwt,
                                                                @Valid @RequestBody ChangePasswordBody body,
                                                                HttpServletRequest request) {
        auth.changePassword(UUID.fromString(jwt.getSubject()), body.currentPassword(), body.newPassword(), ipResolver.resolve(request));
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, refreshCookie("", Duration.ZERO).toString())
                .body(new StatusMessageResponse("Mot de passe modifié. Les sessions actives ont été révoquées."));
    }

    @PostMapping("/mfa/enroll")
    @SecurityRequirement(name = "bearerAuth")
    public MfaEnrollmentResponse enrollMfa(@AuthenticationPrincipal Jwt jwt, HttpServletRequest request) {
        var result = auth.enrollMfa(UUID.fromString(jwt.getSubject()), ipResolver.resolve(request));
        return new MfaEnrollmentResponse(result.secret(), result.otpauthUri(), result.backupCodes());
    }

    @PostMapping("/mfa/confirm")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<LoginResponse> confirmMfa(@AuthenticationPrincipal Jwt jwt,
                                                    @Valid @RequestBody MfaConfirmBody body,
                                                    HttpServletRequest request) {
        AuthService.IssuedSession issued = auth.confirmMfa(UUID.fromString(jwt.getSubject()), body.code(), ipResolver.resolve(request));
        return sessionResponse(HttpStatus.OK, issued);
    }

    @PostMapping("/mfa/verify")
    public ResponseEntity<LoginResponse> verifyMfa(@Valid @RequestBody MfaVerifyBody body, HttpServletRequest request) {
        String ip = ipResolver.resolve(request);
        rateLimiter.checkOrThrow(AuthRateLimiter.Action.MFA_VERIFY, ip);
        AuthService.IssuedSession issued = auth.verifyMfaChallenge(body.mfaChallengeToken(), body.code(), body.backupCode(), ip);
        return sessionResponse(HttpStatus.OK, issued);
    }

    @PostMapping("/mfa/disable")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<StatusMessageResponse> disableMfa(@AuthenticationPrincipal Jwt jwt,
                                                            @Valid @RequestBody MfaDisableBody body,
                                                            HttpServletRequest request) {
        auth.disableMfa(UUID.fromString(jwt.getSubject()), body.currentPassword(), body.code(), ipResolver.resolve(request));
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, refreshCookie("", Duration.ZERO).toString())
                .body(new StatusMessageResponse("Double authentification désactivée."));
    }

    private ResponseEntity<LoginResponse> sessionResponse(HttpStatus status, AuthService.IssuedSession issued) {
        var builder = ResponseEntity.status(status);
        if (issued.refreshToken() != null) {
            builder.header(HttpHeaders.SET_COOKIE, refreshCookie(issued.refreshToken(), refreshTtl).toString());
        }
        return builder.body(new LoginResponse(
                issued.accessToken(),
                issued.user(),
                issued.mfaRequired(),
                issued.mfaEnrollmentRequired(),
                issued.mfaChallengeToken()));
    }

    private ResponseCookie refreshCookie(String value, Duration maxAge) {
        return ResponseCookie.from(COOKIE, value)
                .httpOnly(true)
                .secure(secureCookies)
                .sameSite("Strict")
                .path("/api/v1/auth")
                .maxAge(maxAge)
                .build();
    }

    public record LoginResponse(String accessToken, AuthService.Account user,
                                boolean mfaRequired, boolean mfaEnrollmentRequired, String mfaChallengeToken) {}
    public record StatusMessageResponse(String message) {}
    public record MfaEnrollmentResponse(String secret, String otpauthUri, List<String> backupCodes) {}

    public record RegisterBody(@NotBlank @Email @Size(max = 254) String email,
                               @NotBlank @Size(min = 10, max = 128) String password,
                               @NotBlank @Size(min = 2, max = 100) String fullName,
                               @NotBlank @Pattern(regexp = "PLAYER|COACH|GUARDIAN|CLUB|AGENT") String role,
                               @NotBlank @Size(min = 2, max = 60) String city,
                               @Pattern(regexp = "POINT_GUARD|SHOOTING_GUARD|SMALL_FORWARD|POWER_FORWARD|CENTER") String position,
                               @Pattern(regexp = "DEBUTANT|INTERMEDIAIRE|AVANCE|SEMI_PRO|PRO") String level,
                               @Min(80) @Max(260) Integer heightCm,
                               @Size(max = 120) String clubName,
                               @Size(max = 60) String league,
                               @Size(max = 80) String registrationNumber,
                               @Size(max = 60) String certificationLevel,
                               @Min(0) @Max(70) Integer experienceYears,
                               @Size(max = 120) String specialty,
                               @Size(max = 120) String agencyName,
                               @Size(max = 80) String licenseNumber) {}
    public record LoginBody(@NotBlank @Email @Size(max = 254) String email,
                            @NotBlank @Size(max = 128) String password) {}
    public record TokenBody(@NotBlank @Size(max = 256) String token) {}
    public record EmailBody(@NotBlank @Email @Size(max = 254) String email) {}
    public record ResetPasswordBody(@NotBlank @Size(max = 256) String token,
                                    @NotBlank @Size(min = 10, max = 128) String newPassword) {}
    public record ChangePasswordBody(@NotBlank @Size(max = 128) String currentPassword,
                                     @NotBlank @Size(min = 10, max = 128) String newPassword) {}
    public record MfaConfirmBody(@NotBlank @Pattern(regexp = "\\d{6}") String code) {}
    public record MfaVerifyBody(@NotBlank @Size(max = 256) String mfaChallengeToken,
                                @Pattern(regexp = "\\d{6}") String code,
                                @Size(min = 8, max = 16) String backupCode) {}
    public record MfaDisableBody(@NotBlank @Size(max = 128) String currentPassword,
                                 @NotBlank @Pattern(regexp = "\\d{6}") String code) {}
}
