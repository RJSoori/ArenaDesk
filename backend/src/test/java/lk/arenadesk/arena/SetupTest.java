package lk.arenadesk.arena;

import lk.arenadesk.IntegrationTest;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class SetupTest extends IntegrationTest {

    private static final String VALID = """
            {"arenaName":"Colombo Sports Arena","address":"42 Havelock Road, Colombo 05","phone":"0112 581 234",
             "timezone":"Asia/Colombo","ownerName":"Nuwan Perera","username":"Owner","password":"Correct#Horse1"}""";

    @Test
    void setupRunsOnceAndCreatesAnOwnerWhoCanLogIn() throws Exception {
        mvc.perform(get("/api/setup/status")).andExpect(jsonPath("$.setupNeeded").value(true));

        mvc.perform(post("/api/setup").contentType(MediaType.APPLICATION_JSON).content(VALID))
                .andExpect(status().isCreated());

        mvc.perform(get("/api/setup/status"))
                .andExpect(jsonPath("$.setupNeeded").value(false))
                .andExpect(jsonPath("$.arenaName").value("Colombo Sports Arena"));
        assertThat(users.findAll()).singleElement().satisfies(u -> {
            assertThat(u.getUsername()).isEqualTo("owner");
            assertThat(u.getRole().name()).isEqualTo("OWNER");
        });
        assertThat(login("owner", PASSWORD).getResponse().getStatus()).isEqualTo(200);
    }

    @Test
    void secondSetupIsRejected() throws Exception {
        mvc.perform(post("/api/setup").contentType(MediaType.APPLICATION_JSON).content(VALID))
                .andExpect(status().isCreated());

        mvc.perform(post("/api/setup").contentType(MediaType.APPLICATION_JSON).content(VALID))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("This arena is already set up. Please sign in."));
        assertThat(arenas.count()).isEqualTo(1);
    }

    @Test
    void invalidInputReturnsFieldErrors() throws Exception {
        mvc.perform(post("/api/setup").contentType(MediaType.APPLICATION_JSON).content("""
                        {"arenaName":"","timezone":"Asia/Colombo","ownerName":"Nuwan","username":"x","password":"short"}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.arenaName").exists())
                .andExpect(jsonPath("$.errors.username").exists())
                .andExpect(jsonPath("$.errors.password").exists());
        assertThat(arenas.count()).isZero();
    }

    @Test
    void unknownTimezoneIsRejected() throws Exception {
        mvc.perform(post("/api/setup").contentType(MediaType.APPLICATION_JSON)
                        .content(VALID.replace("Asia/Colombo", "Mars/Olympus")))
                .andExpect(status().isBadRequest());
        assertThat(arenas.count()).isZero();
    }
}
