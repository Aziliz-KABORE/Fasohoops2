package bf.fasohoops.api.common.error;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

class ApiErrorContractTest {

    private final ObjectMapper objectMapper = new ObjectMapper().registerModule(new JavaTimeModule());

    @Test
    void serializesProblemDetailsWithoutEchoingRejectedInput() throws Exception {
        ApiError response = ApiError.builder()
                .type("https://fasohoops.bf/errors/validation")
                .title("Données invalides")
                .status(400)
                .detail("Un ou plusieurs champs sont invalides.")
                .code("VALIDATION_FAILED")
                .violations(List.of(ApiValidationError.of("password", "Format invalide.")))
                .build();

        JsonNode json = objectMapper.readTree(objectMapper.writeValueAsBytes(response));

        assertEquals("Un ou plusieurs champs sont invalides.", json.path("detail").asText());
        assertEquals(400, json.path("status").asInt());
        assertEquals("VALIDATION_FAILED", json.path("code").asText());
        assertFalse(json.has("message"));
        assertFalse(json.path("violations").get(0).has("rejectedValue"));
    }
}
