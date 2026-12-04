package bf.fasohoops.api.config;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = SecurityProbeController.class)
@Import({SecurityConfig.class, CorsConfig.class})
@DisplayName("SecurityConfig public endpoint policy")
class SecurityConfigTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    @DisplayName("Only registration and login are public auth routes")
    void onlyRegistrationAndLoginArePublic() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register"))
                .andExpect(status().isNoContent());
        mockMvc.perform(post("/api/v1/auth/login"))
                .andExpect(status().isNoContent());
    }

    @Test
    @DisplayName("Identity, refresh, and logout routes require authentication")
    void sensitiveAuthRoutesAreNotPublic() throws Exception {
        mockMvc.perform(get("/api/v1/auth/me"))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/v1/auth/refresh"))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/v1/auth/logout"))
                .andExpect(status().isForbidden());
    }
}
