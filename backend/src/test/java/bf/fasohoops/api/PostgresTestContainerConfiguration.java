package bf.fasohoops.api;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.testcontainers.containers.PostgreSQLContainer;

/** One PostgreSQL Testcontainer shared by every Spring integration-test context. */
@TestConfiguration(proxyBeanMethods = false)
public class PostgresTestContainerConfiguration {

    private static final PostgreSQLContainer<?> POSTGRES =
            new PostgreSQLContainer<>("postgres:16-alpine")
                    .withDatabaseName("fasohoops_test")
                    .withUsername("test_user")
                    .withPassword("test_password");

    @Bean(destroyMethod = "")
    @ServiceConnection
    PostgreSQLContainer<?> postgresContainer() {
        return POSTGRES;
    }
}
