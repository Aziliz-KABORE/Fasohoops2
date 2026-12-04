package bf.fasohoops.api.config;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class SecurityProbeController {

    @PostMapping({"/api/v1/auth/register", "/api/v1/auth/login"})
    ResponseEntity<Void> publicAuthRoute() {
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }

    @GetMapping("/api/v1/auth/me")
    ResponseEntity<Void> identityRoute() {
        return ResponseEntity.noContent().build();
    }

    @PostMapping({"/api/v1/auth/refresh", "/api/v1/auth/logout"})
    ResponseEntity<Void> cookieAuthRoute() {
        return ResponseEntity.noContent().build();
    }
}
