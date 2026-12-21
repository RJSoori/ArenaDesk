package lk.arenadesk.arena;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/setup")
class SetupController {

    /** Public: tells the app whether to show the setup wizard, and which arena the login page belongs to. */
    record SetupStatus(boolean setupNeeded, String arenaName) {
    }

    private final SetupService setup;
    private final ArenaRepository arenas;

    SetupController(SetupService setup, ArenaRepository arenas) {
        this.setup = setup;
        this.arenas = arenas;
    }

    @GetMapping("/status")
    SetupStatus status() {
        return arenas.findAll().stream().findFirst()
                .map(arena -> new SetupStatus(false, arena.getName()))
                .orElseGet(() -> new SetupStatus(true, null));
    }

    /** Public on purpose: only works while no arena exists (the service rejects it afterwards). */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("permitAll()")
    void create(@Valid @RequestBody SetupRequest request) {
        setup.setup(request);
    }
}
