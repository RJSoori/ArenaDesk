package lk.arenadesk.dashboard;

import lk.arenadesk.IntegrationTest;
import lk.arenadesk.auth.Role;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class DashboardAccessTest extends IntegrationTest {

    @ParameterizedTest(name = "{0} -> /api/dashboards/{1} = {2}")
    @CsvSource({
            "OWNER,      owner,   200",
            "OWNER,      desk,    200",
            "OWNER,      pool,    200",
            "OWNER,      display, 200",
            "FRONT_DESK, owner,   403",
            "FRONT_DESK, desk,    200",
            "FRONT_DESK, pool,    403",
            "FRONT_DESK, display, 403",
            "LIFEGUARD,  owner,   403",
            "LIFEGUARD,  desk,    403",
            "LIFEGUARD,  pool,    200",
            "LIFEGUARD,  display, 403",
            "DISPLAY,    owner,   403",
            "DISPLAY,    desk,    403",
            "DISPLAY,    pool,    403",
            "DISPLAY,    display, 200",
    })
    void eachDashboardIsLimitedToItsRoles(Role role, String dashboard, int expected) throws Exception {
        user("staff", role);

        var result = mvc.perform(get("/api/dashboards/" + dashboard)
                        .header("Authorization", "Bearer " + accessToken("staff")))
                .andExpect(status().is(expected));
        if (expected == 403) {
            result.andExpect(jsonPath("$.detail").value("Not allowed for your role."));
        }
    }

    @ParameterizedTest
    @CsvSource({"owner", "desk", "pool", "display"})
    void dashboardsNeedALogin(String dashboard) throws Exception {
        mvc.perform(get("/api/dashboards/" + dashboard)).andExpect(status().isUnauthorized());
    }
}
