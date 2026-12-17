package bf.fasohoops.api.auth;

import bf.fasohoops.api.common.error.ApiError;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;

import java.time.Duration;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/auth")
@Validated
public class AuthController {
    private static final String COOKIE = "refresh_token";
    private static final Set<String> SELF_SERVICE_ROLES = Set.of("PLAYER", "COACH", "GUARDIAN", "CLUB", "AGENT");
    private final AuthService auth;
    private final boolean secureCookies;
    private final Duration refreshTtl;

    public AuthController(AuthService auth,
                          @Value("${app.security.cookie.secure:false}") boolean secureCookies,
                          @Value("${app.security.refresh-token-ttl:P30D}") Duration refreshTtl) {
        this.auth = auth; this.secureCookies = secureCookies; this.refreshTtl = refreshTtl;
    }

    @PostMapping("/register")
    public ResponseEntity<LoginResponse> register(@Valid @RequestBody RegisterBody body) {
        if (!SELF_SERVICE_ROLES.contains(body.role())) throw new AuthService.AuthFailure(400, "INVALID_ROLE", "Ce rôle ne peut pas être choisi à l'inscription.");
        AuthService.IssuedSession issued = auth.register(new AuthService.RegisterRequest(body.email(), body.password(), body.fullName(), body.role(), body.city()));
        return ResponseEntity.status(HttpStatus.CREATED).header(HttpHeaders.SET_COOKIE, refreshCookie(issued.refreshToken(), refreshTtl).toString()).body(response(issued));
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginBody body) {
        AuthService.IssuedSession issued = auth.login(new AuthService.LoginRequest(body.email(), body.password()));
        return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE, refreshCookie(issued.refreshToken(), refreshTtl).toString()).body(response(issued));
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(@CookieValue(name = COOKIE, required = false) String token) {
        AuthService.IssuedSession issued = auth.refresh(token);
        if (issued == null) {
            ApiError problem = ApiError.builder().type("https://fasohoops.bf/errors/invalid-refresh-token")
                    .title("Session expirée").status(401).code("INVALID_REFRESH_TOKEN")
                    .detail("La session a expiré ou doit être renouvelée.")
                    .instance("/api/v1/auth/refresh").build();
            return ResponseEntity.status(401).contentType(org.springframework.http.MediaType.APPLICATION_PROBLEM_JSON)
                    .header(HttpHeaders.SET_COOKIE, refreshCookie("", Duration.ZERO).toString()).body(problem);
        }
        return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE, refreshCookie(issued.refreshToken(), refreshTtl).toString()).body(response(issued));
    }

    @PostMapping("/logout")
    @SecurityRequirement(name = "bearerAuth")
    public ResponseEntity<Void> logout(@AuthenticationPrincipal Jwt jwt,
                                       @CookieValue(name = COOKIE, required = false) String token) {
        auth.logout(UUID.fromString(jwt.getSubject()), token);
        return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE, refreshCookie("", Duration.ZERO).toString()).build();
    }

    @GetMapping("/me")
    @SecurityRequirement(name = "bearerAuth")
    public AuthService.Account me(@AuthenticationPrincipal Jwt jwt) {
        return auth.account(UUID.fromString(jwt.getSubject()));
    }

    private LoginResponse response(AuthService.IssuedSession session) { return new LoginResponse(session.accessToken(), session.user()); }
    private ResponseCookie refreshCookie(String value, Duration maxAge) {
        return ResponseCookie.from(COOKIE, value).httpOnly(true).secure(secureCookies).sameSite("Strict")
                .path("/api/v1/auth").maxAge(maxAge).build();
    }

    public record LoginResponse(String accessToken, AuthService.Account user) {}
    public record RegisterBody(@NotBlank @Email @Size(max=254) String email,
                               @NotBlank @Size(min=10,max=128) String password,
                               @NotBlank @Size(min=2,max=100) String fullName,
                               @NotBlank @Pattern(regexp="PLAYER|COACH|GUARDIAN|CLUB|AGENT") String role,
                               @NotBlank @Size(min=2,max=60) String city) {}
    public record LoginBody(@NotBlank @Email @Size(max=254) String email,
                            @NotBlank @Size(max=128) String password) {}
}
