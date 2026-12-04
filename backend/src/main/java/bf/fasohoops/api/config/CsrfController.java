package bf.fasohoops.api.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Provides the SPA with a CSRF cookie before it sends a state-changing request. */
@RestController
@RequestMapping("/api/v1/auth")
public class CsrfController {

    private final CsrfTokenRepository csrfTokenRepository;

    public CsrfController(CsrfTokenRepository csrfTokenRepository) {
        this.csrfTokenRepository = csrfTokenRepository;
    }

    @GetMapping("/csrf")
    public CsrfResponse csrf(CsrfToken csrfToken,
                             HttpServletRequest request,
                             HttpServletResponse response) {
        csrfTokenRepository.saveToken(csrfToken, request, response);
        return new CsrfResponse(csrfToken.getToken());
    }

    public record CsrfResponse(String token) {}
}
