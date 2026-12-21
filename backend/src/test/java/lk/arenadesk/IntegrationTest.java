package lk.arenadesk;

import jakarta.servlet.http.Cookie;
import lk.arenadesk.arena.Arena;
import lk.arenadesk.arena.ArenaRepository;
import lk.arenadesk.auth.AppUser;
import lk.arenadesk.auth.AppUserRepository;
import lk.arenadesk.auth.Role;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.testcontainers.containers.PostgreSQLContainer;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

/** Base for tests that run the whole app against a real PostgreSQL 16 in Docker. Each test starts empty. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(IntegrationTest.Containers.class)
public abstract class IntegrationTest {

    public static final String PASSWORD = "Correct#Horse1";

    @TestConfiguration(proxyBeanMethods = false)
    static class Containers {
        @Bean
        @ServiceConnection
        PostgreSQLContainer<?> postgres() {
            return new PostgreSQLContainer<>("postgres:16-alpine");
        }
    }

    @Autowired
    protected MockMvc mvc;
    @Autowired
    protected ArenaRepository arenas;
    @Autowired
    protected AppUserRepository users;
    @Autowired
    protected PasswordEncoder passwordEncoder;
    @Autowired
    private JdbcTemplate jdbc;

    protected Arena arena;

    @BeforeEach
    void cleanDatabase() {
        jdbc.execute("TRUNCATE refresh_token, app_user, arena CASCADE");
        arena = null;
    }

    protected Arena arena() {
        if (arena == null) {
            arena = arenas.save(new Arena("Colombo Sports Arena", null, null, "Asia/Colombo"));
        }
        return arena;
    }

    protected AppUser user(String username, Role role) {
        return users.save(new AppUser(arena().getId(), "Test " + role, username, passwordEncoder.encode(PASSWORD), role));
    }

    protected MvcResult login(String username, String password) throws Exception {
        return mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"username":"%s","password":"%s"}""".formatted(username, password)))
                .andReturn();
    }

    protected String accessToken(String username) throws Exception {
        return com.jayway.jsonpath.JsonPath.read(login(username, PASSWORD).getResponse().getContentAsString(),
                "$.accessToken");
    }

    protected static Cookie refreshCookie(MvcResult result) {
        return result.getResponse().getCookie("arenadesk_refresh");
    }
}
