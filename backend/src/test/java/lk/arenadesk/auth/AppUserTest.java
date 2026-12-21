package lk.arenadesk.auth;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class AppUserTest {

    private final Instant now = Instant.parse("2026-01-05T03:00:00Z");
    private final AppUser user = new AppUser(UUID.randomUUID(), "Dilani", "  Dilani ", "hash", Role.FRONT_DESK);

    @Test
    void usernameIsStoredLowercaseAndTrimmed() {
        assertThat(user.getUsername()).isEqualTo("dilani");
    }

    @Test
    void locksOnTheFifthFailureForTheGivenDuration() {
        for (int i = 0; i < 4; i++) {
            assertThat(user.recordFailedLogin(now, 5, Duration.ofMinutes(5))).isFalse();
        }
        assertThat(user.recordFailedLogin(now, 5, Duration.ofMinutes(5))).isTrue();

        assertThat(user.isLocked(now.plus(Duration.ofMinutes(4)))).isTrue();
        assertThat(user.isLocked(now.plus(Duration.ofMinutes(5)))).isFalse();
    }

    @Test
    void successfulLoginResetsTheCounter() {
        user.recordFailedLogin(now, 5, Duration.ofMinutes(5));
        user.recordSuccessfulLogin(now);

        assertThat(user.getFailedAttempts()).isZero();
        assertThat(user.getLastLoginAt()).isEqualTo(now);
    }
}
