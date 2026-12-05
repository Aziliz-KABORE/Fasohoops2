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
        // Return the exact cookie value, which is the raw token expected in X-XSRF-TOKEN.
        String setCookie = response.getHeader("Set-Cookie");
        String prefix = "XSRF-TOKEN=";
        String token = setCookie != null && setCookie.startsWith(prefix)
                ? setCookie.substring(prefix.length()).split(";", 2)[0]
                : csrfToken.getToken();
        return new CsrfResponse(token);
    }

    public record CsrfResponse(String token) {}
}
