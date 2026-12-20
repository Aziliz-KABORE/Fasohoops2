package bf.fasohoops.api.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

class AuthRateLimitFilterTest {
    @Test
    void loginLimitReturnsProblemDetailsAndRetryAfter() throws Exception {
        var filter = new AuthRateLimitFilter(mapper(), List.of());
        MockHttpServletResponse response = null;

        for (int attempt = 1; attempt <= 11; attempt++) {
            var request = request("198.51.100.10", null);
            response = new MockHttpServletResponse();
            filter.doFilter(request, response, new MockFilterChain());
        }

        assertEquals(429, response.getStatus());
        assertEquals("RATE_LIMITED", mapper().readTree(response.getContentAsString()).get("code").asText());
        assertNotNull(response.getHeader("Retry-After"));
    }

    @Test
    void untrustedForwardedForCannotBypassTheClientLimit() throws Exception {
        var filter = new AuthRateLimitFilter(mapper(), List.of("10.0.0.2"));
        MockHttpServletResponse response = null;

        for (int attempt = 1; attempt <= 11; attempt++) {
            var request = request("198.51.100.10", "203.0.113." + attempt);
            response = new MockHttpServletResponse();
            filter.doFilter(request, response, new MockFilterChain());
        }

        assertEquals(429, response.getStatus());
    }

    private MockHttpServletRequest request(String remoteAddress, String forwardedFor) {
        var request = new MockHttpServletRequest("POST", "/api/v1/auth/login");
        request.setRemoteAddr(remoteAddress);
        if (forwardedFor != null) request.addHeader("X-Forwarded-For", forwardedFor);
        return request;
    }

    private ObjectMapper mapper() {
        return new ObjectMapper().findAndRegisterModules();
    }
}
