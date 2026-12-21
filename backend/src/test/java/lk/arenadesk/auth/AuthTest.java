package lk.arenadesk.auth;

import java.time.Instant;

import jakarta.servlet.http.Cookie;
import lk.arenadesk.IntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AuthTest extends IntegrationTest {

    @Autowired
    private JdbcTemplate jdbc;

    @Test
    void loginReturnsAccessTokenAndHttpOnlyRefreshCookie() throws Exception {
        user("dilani", Role.FRONT_DESK);

        MvcResult result = login("Dilani", PASSWORD);

        assertThat(result.getResponse().getStatus()).isEqualTo(200);
        assertThat(result.getResponse().getContentAsString()).contains("accessToken");
        Cookie cookie = refreshCookie(result);
        assertThat(cookie.isHttpOnly()).isTrue();
        assertThat(cookie.getPath()).isEqualTo("/api/auth");
        assertThat(result.getResponse().getHeader("Set-Cookie")).contains("SameSite=Strict");
        assertThat(users.findAll().getFirst().getLastLoginAt()).isNotNull();
    }

    @Test
    void meReturnsTheSignedInUserAndArena() throws Exception {
        user("dilani", Role.FRONT_DESK);

        mvc.perform(get("/api/me").header("Authorization", "Bearer " + accessToken("dilani")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("dilani"))
                .andExpect(jsonPath("$.role").value("FRONT_DESK"))
                .andExpect(jsonPath("$.arena.name").value("Colombo Sports Arena"));
    }

    @Test
    void meWithoutTokenIs401ProblemJson() throws Exception {
        mvc.perform(get("/api/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
        mvc.perform(get("/api/me").header("Authorization", "Bearer not-a-token"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void wrongPasswordAndUnknownUserGiveTheSameError() throws Exception {
        user("dilani", Role.FRONT_DESK);

        MvcResult wrongPassword = login("dilani", "wrong-password");
        MvcResult unknownUser = login("nobody", PASSWORD);

        assertThat(wrongPassword.getResponse().getStatus()).isEqualTo(401);
        assertThat(unknownUser.getResponse().getStatus()).isEqualTo(401);
        assertThat(wrongPassword.getResponse().getContentAsString()).contains("Invalid username or password.");
        assertThat(unknownUser.getResponse().getContentAsString()).contains("Invalid username or password.");
        assertThat(refreshCookie(wrongPassword)).isNull();
    }

    @Test
    void fiveWrongPasswordsLockTheAccountForFiveMinutes() throws Exception {
        user("dilani", Role.FRONT_DESK);

        for (int i = 1; i <= 4; i++) {
            assertThat(login("dilani", "wrong").getResponse().getStatus()).isEqualTo(401);
        }
        assertThat(login("dilani", "wrong").getResponse().getStatus()).isEqualTo(423);
        // Even the right password is refused while locked.
        assertThat(login("dilani", PASSWORD).getResponse().getStatus()).isEqualTo(423);

        jdbc.update("UPDATE app_user SET locked_until = ?", java.sql.Timestamp.from(Instant.now().minusSeconds(1)));
        assertThat(login("dilani", PASSWORD).getResponse().getStatus()).isEqualTo(200);
    }

    @Test
    void inactiveUserCannotLogIn() throws Exception {
        user("kasun", Role.LIFEGUARD);
        jdbc.update("UPDATE app_user SET active = false");

        assertThat(login("kasun", PASSWORD).getResponse().getStatus()).isEqualTo(401);
    }

    @Test
    void refreshRotatesTheTokenAndReuseRevokesEverySession() throws Exception {
        user("dilani", Role.FRONT_DESK);
        Cookie first = refreshCookie(login("dilani", PASSWORD));

        MvcResult rotated = mvc.perform(post("/api/auth/refresh").cookie(first))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").exists())
                .andReturn();
        Cookie second = refreshCookie(rotated);
        assertThat(second.getValue()).isNotEqualTo(first.getValue());

        // Replaying the old token is treated as theft: it fails and the new token is revoked too.
        mvc.perform(post("/api/auth/refresh").cookie(first)).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/refresh").cookie(second)).andExpect(status().isUnauthorized());
    }

    @Test
    void refreshWithoutCookieIs401() throws Exception {
        mvc.perform(post("/api/auth/refresh")).andExpect(status().isUnauthorized());
    }

    @Test
    void logoutRevokesTheRefreshTokenAndClearsTheCookie() throws Exception {
        user("dilani", Role.FRONT_DESK);
        Cookie cookie = refreshCookie(login("dilani", PASSWORD));

        MvcResult logout = mvc.perform(post("/api/auth/logout").cookie(cookie))
                .andExpect(status().isNoContent())
                .andReturn();
        assertThat(refreshCookie(logout).getMaxAge()).isZero();

        mvc.perform(post("/api/auth/refresh").cookie(cookie)).andExpect(status().isUnauthorized());
    }
}
