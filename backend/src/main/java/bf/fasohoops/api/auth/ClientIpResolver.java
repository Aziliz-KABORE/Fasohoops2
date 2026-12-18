package bf.fasohoops.api.auth;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.net.InetAddress;
import java.net.UnknownHostException;
import java.util.Arrays;
import java.util.List;

/**
 * Resolves the caller's IP address without blindly trusting X-Forwarded-For.
 * Proxy headers are only inspected when the direct peer belongs to app.security.trusted-proxies.
 */
@Component
public class ClientIpResolver {

    private final List<CidrMatcher> trustedProxies;

    public ClientIpResolver(@Value("${app.security.trusted-proxies:127.0.0.1/32,::1/128}") List<String> trustedProxies) {
        this.trustedProxies = trustedProxies.stream()
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .map(CidrMatcher::parse)
                .toList();
    }

    public String resolve(HttpServletRequest request) {
        String remoteAddr = normalizeIp(request.getRemoteAddr());
        if (remoteAddr == null) {
            return "unknown";
        }
        if (!isTrustedProxy(remoteAddr)) {
            return remoteAddr;
        }
        String forwardedFor = request.getHeader("X-Forwarded-For");
        if (forwardedFor == null || forwardedFor.isBlank()) {
            return remoteAddr;
        }
        List<String> chain = Arrays.stream(forwardedFor.split(","))
                .map(ClientIpResolver::normalizeIp)
                .filter(ip -> ip != null && !ip.isBlank())
                .toList();
        // Walk right-to-left: the first non-trusted hop added by our trusted proxy is the real client IP.
        for (int i = chain.size() - 1; i >= 0; i--) {
            String candidate = chain.get(i);
            if (!isTrustedProxy(candidate)) {
                return candidate;
            }
        }
        return chain.isEmpty() ? remoteAddr : chain.get(0);
    }

    private boolean isTrustedProxy(String ip) {
        return trustedProxies.stream().anyMatch(matcher -> matcher.matches(ip));
    }

    private static String normalizeIp(String raw) {
        if (raw == null) {
            return null;
        }
        String trimmed = raw.trim();
        if (trimmed.isEmpty()) {
            return null;
        }
        try {
            return InetAddress.getByName(trimmed).getHostAddress();
        } catch (UnknownHostException e) {
            return null;
        }
    }

    private record CidrMatcher(byte[] networkBytes, int prefixBits) {
        static CidrMatcher parse(String cidr) {
            String[] parts = cidr.split("/", 2);
            try {
                byte[] addr = InetAddress.getByName(parts[0].trim()).getAddress();
                int prefix = parts.length == 2 ? Integer.parseInt(parts[1].trim()) : addr.length * 8;
                return new CidrMatcher(addr, prefix);
            } catch (UnknownHostException | NumberFormatException e) {
                throw new IllegalArgumentException("Invalid trusted proxy CIDR: " + cidr, e);
            }
        }

        boolean matches(String ip) {
            try {
                byte[] target = InetAddress.getByName(ip).getAddress();
                if (target.length != networkBytes.length) {
                    return false;
                }
                int fullBytes = prefixBits / 8;
                int remainingBits = prefixBits % 8;
                for (int i = 0; i < fullBytes; i++) {
                    if (target[i] != networkBytes[i]) {
                        return false;
                    }
                }
                if (remainingBits > 0) {
                    int mask = (0xFF << (8 - remainingBits)) & 0xFF;
                    return (target[fullBytes] & mask) == (networkBytes[fullBytes] & mask);
                }
                return true;
            } catch (UnknownHostException e) {
                return false;
            }
        }
    }
}
