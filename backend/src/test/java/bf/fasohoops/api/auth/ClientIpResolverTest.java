package bf.fasohoops.api.auth;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ClientIpResolverTest {

    @Test
    void ignoresSpoofedForwardedForWhenRemoteAddrIsNotTrustedProxy() {
        var resolver = new ClientIpResolver(List.of("10.0.0.0/8", "127.0.0.1/32"));
        MockHttpServletRequest req = new MockHttpServletRequest();
        req.setRemoteAddr("198.51.100.42");
        req.addHeader("X-Forwarded-For", "203.0.113.9");

        assertEquals("198.51.100.42", resolver.resolve(req));
    }

    @Test
    void extractsFirstUntrustedHopFromRightWhenBehindTrustedProxy() {
        var resolver = new ClientIpResolver(List.of("10.0.0.0/8", "127.0.0.1/32"));
        MockHttpServletRequest req = new MockHttpServletRequest();
        req.setRemoteAddr("10.1.2.3");
        // Client spoofed 1.2.3.4 on the left, real client IP 198.51.100.77 was appended by the trusted proxy.
        req.addHeader("X-Forwarded-For", "1.2.3.4, 198.51.100.77, 10.0.0.5");

        assertEquals("198.51.100.77", resolver.resolve(req));
    }
}
