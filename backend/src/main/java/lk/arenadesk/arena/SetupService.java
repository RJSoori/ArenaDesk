package lk.arenadesk.arena;

import java.time.DateTimeException;
import java.time.ZoneId;

import lk.arenadesk.auth.AppUser;
import lk.arenadesk.auth.AppUserRepository;
import lk.arenadesk.auth.Role;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/** First-run setup: creates the arena and its first OWNER. Works exactly once per installation. */
@Service
public class SetupService {

    private final ArenaRepository arenas;
    private final AppUserRepository users;
    private final PasswordEncoder passwordEncoder;

    SetupService(ArenaRepository arenas, AppUserRepository users, PasswordEncoder passwordEncoder) {
        this.arenas = arenas;
        this.users = users;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public boolean isSetupNeeded() {
        return arenas.count() == 0;
    }

    @Transactional
    public void setup(SetupRequest request) {
        if (!isSetupNeeded()) {
            throw alreadySetUp();
        }
        try {
            ZoneId.of(request.timezone());
        } catch (DateTimeException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown timezone: " + request.timezone());
        }
        Arena arena = new Arena(request.arenaName().trim(), blankToNull(request.address()),
                blankToNull(request.phone()), request.timezone());
        try {
            // The single-installation unique index catches two wizards submitted at the same moment.
            arenas.saveAndFlush(arena);
        } catch (DataIntegrityViolationException e) {
            throw alreadySetUp();
        }
        users.save(new AppUser(arena.getId(), request.ownerName().trim(), request.username(),
                passwordEncoder.encode(request.password()), Role.OWNER));
    }

    private static ResponseStatusException alreadySetUp() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "This arena is already set up. Please sign in.");
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
