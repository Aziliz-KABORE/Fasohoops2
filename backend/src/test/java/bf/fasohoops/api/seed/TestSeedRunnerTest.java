package bf.fasohoops.api.seed;

import org.junit.jupiter.api.Test;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.atLeast;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class TestSeedRunnerTest {

    @Test
    void seedAllEncodesTestPasswordAndUsesIdempotentUpserts() {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(encoder.encode(TestSeedRunner.DEFAULT_TEST_PASSWORD)).thenReturn("{argon2}encoded");
        when(jdbc.update(anyString(), any(Object[].class))).thenReturn(1);

        TestSeedRunner runner = new TestSeedRunner(jdbc, encoder);
        runner.run(new DefaultApplicationArguments());

        verify(encoder).encode(TestSeedRunner.DEFAULT_TEST_PASSWORD);
        verify(jdbc, atLeast(20)).update(anyString(), any(Object[].class));
    }

    @Test
    void seedUuidProducesDeterministicIdsAcrossRuns() {
        assertEquals(
                TestSeedRunner.seedUuid("account:player-elite"),
                TestSeedRunner.seedUuid("account:player-elite")
        );
    }
}
