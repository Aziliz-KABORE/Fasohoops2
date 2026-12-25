package bf.fasohoops.api.club;

import bf.fasohoops.api.auth.AuthService;
import bf.fasohoops.api.config.CorsConfig;
import bf.fasohoops.api.config.JwtConfig;
import bf.fasohoops.api.config.SecurityConfig;
import bf.fasohoops.api.event.Event;
import bf.fasohoops.api.event.EventController;
import bf.fasohoops.api.event.EventService;
import bf.fasohoops.api.payment.Payment;
import bf.fasohoops.api.payment.PaymentService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {ClubOfferController.class, EventController.class})
@Import({SecurityConfig.class, CorsConfig.class, JwtConfig.class})
@ActiveProfiles("security-probe")
@TestPropertySource(properties = {
        "app.security.jwt.secret=test-only-signing-secret-at-least-32-bytes-long"
})
@DisplayName("ClubOffer & Event public read + ownership security")
class ClubOfferAndEventSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ClubOfferService offerService;

    @MockitoBean
    private EventService eventService;

    @Test
    @DisplayName("Public GET /events and /clubs/offers succeed anonymously; mutations require auth")
    void publicReadsAllowedMutationsProtected() throws Exception {
        when(eventService.searchEvents(null, null, Boolean.TRUE)).thenReturn(List.of());
        when(offerService.searchOffers(null, null)).thenReturn(List.of());

        mockMvc.perform(get("/api/v1/events"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray());

        mockMvc.perform(get("/api/v1/clubs/offers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray());

        mockMvc.perform(post("/api/v1/clubs/offers").with(csrf()))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(delete("/api/v1/events/{id}", UUID.randomUUID()).with(csrf()))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Private events cannot be read anonymously")
    void privateEventForbiddenAnonymously() throws Exception {
        UUID eventId = UUID.randomUUID();
        Event privateEvent = new Event(
                eventId, UUID.randomUUID(), "Stage interne", "Stage réservé au club",
                "TRAINING", LocalDateTime.now().plusDays(1), LocalDateTime.now().plusDays(2),
                "Ouaga 2000", "Ouagadougou", Boolean.FALSE, 20, LocalDateTime.now(), LocalDateTime.now());
        when(eventService.getEventById(eventId)).thenReturn(privateEvent);

        mockMvc.perform(get("/api/v1/events/{id}", eventId))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("EVENT_PRIVATE"));
    }

    @Test
    @DisplayName("Non-owner club cannot delete another club's offer (IDOR protection)")
    void offerOwnershipEnforced() throws Exception {
        UUID offerId = UUID.randomUUID();
        UUID ownerId = UUID.randomUUID();
        UUID otherClubId = UUID.randomUUID();

        JdbcTemplate jdbc = Mockito.mock(JdbcTemplate.class);
        ClubOffer existing = new ClubOffer(offerId, ownerId, "Pivot Élite", "CENTER", "PRO",
                "Recherche pivot expérimenté pour la saison", LocalDate.now(), LocalDate.now());
        when(jdbc.query(anyString(), any(RowMapper.class), any())).thenReturn(List.of(existing));

        ClubOfferService realService = new ClubOfferService(jdbc);
        AuthService.AuthFailure failure = assertThrows(AuthService.AuthFailure.class,
                () -> realService.deleteOffer(offerId, otherClubId));
        assertEquals(403, failure.status());
        assertEquals("OFFER_FORBIDDEN", failure.code());
    }

    @Test
    @DisplayName("PaymentService.updatePaymentStatus returns 404 cleanly without null account_id crash")
    void paymentServiceHandlesMissingAndUpdatesCleanly() {
        JdbcTemplate jdbc = Mockito.mock(JdbcTemplate.class);
        UUID paymentId = UUID.randomUUID();
        UUID accountId = UUID.randomUUID();
        Payment updated = new Payment(paymentId, accountId, null, "CINETPAY", "tx-99",
                5000, "SUCCEEDED", "+22670000000", null, "RCP-1", "idem-1",
                LocalDateTime.now(), LocalDateTime.now());

        when(jdbc.query(anyString(), any(RowMapper.class), any(UUID.class)))
                .thenReturn(List.of(updated));
        when(jdbc.update(anyString(), any(), any(), any())).thenReturn(1);

        PaymentService paymentService = new PaymentService(jdbc);
        Payment result = paymentService.updatePaymentStatus(paymentId, "SUCCEEDED", "RCP-1");
        assertEquals("SUCCEEDED", result.status());
        assertEquals("RCP-1", result.receiptNumber());

        when(jdbc.query(anyString(), any(RowMapper.class), any(UUID.class))).thenReturn(List.of());
        AuthService.AuthFailure notFound = assertThrows(AuthService.AuthFailure.class,
                () -> paymentService.updatePaymentStatus(UUID.randomUUID(), "SUCCEEDED", "RCP-2"));
        assertEquals(404, notFound.status());
    }
}
