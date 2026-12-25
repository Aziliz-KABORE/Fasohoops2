package bf.fasohoops.api.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import java.time.Duration;

@Configuration
public class RateLimitConfig {

    @Value("${app.security.rate-limit.window:PT15M}")
    private Duration windowDuration;

    @Value("${app.security.rate-limit.register-max:5}")
    private int registerMax;

    @Value("${app.security.rate-limit.login-max:10}")
    private int loginMax;

    @Value("${app.security.rate-limit.refresh-max:30}")
    private int refreshMax;

    public Duration getWindowDuration() {
        return windowDuration;
    }

    public int getRegisterMax() {
        return registerMax;
    }

    public int getLoginMax() {
        return loginMax;
    }

    public int getRefreshMax() {
        return refreshMax;
    }
}