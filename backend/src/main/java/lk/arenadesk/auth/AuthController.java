package lk.arenadesk.auth;

import java.time.Duration;
import java.util.UUID;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lk.arenadesk.arena.Arena;
import lk.arenadesk.arena.ArenaRepository;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
class AuthController {

    static final String REFRESH_COOKIE = "arenadesk_refresh";

    record LoginRequest(@NotBlank @Size(max = 40) String username, @NotBlank @Size(max = 72) String password) {
    }

    record TokenResponse(String accessToken, long expiresInSeconds) {
    }

    record ArenaSummary(UUID id, String name, String timezone) {
    }

    record MeResponse(UUID id, String username, String fullName, Role role, ArenaSummary arena) {
    }

    private final AuthService auth;
    private final AppUserRepository users;
    private final ArenaRepository arenas;
    private final AuthProperties props;

    AuthController(AuthService auth, AppUserRepository users, ArenaRepository arenas, AuthProperties props) {
        this.auth = auth;
        this.users = users;
        this.arenas = arenas;
        this.props = props;
    }

    @PostMapping("/api/auth/login")
    @PreAuthorize("permitAll()")
    TokenResponse login(@Valid @RequestBody LoginRequest request, HttpServletResponse response) {
        return respond(auth.login(request.username(), request.password()), response);
    }

    @PostMapping("/api/auth/refresh")
    @PreAuthorize("permitAll()")
    TokenResponse refresh(@CookieValue(name = REFRESH_COOKIE, required = false) String refreshToken,
                          HttpServletResponse response) {
        return respond(auth.refresh(refreshToken), response);
    }

    @PostMapping("/api/auth/logout")
    @PreAuthorize("permitAll()")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void logout(@CookieValue(name = REFRESH_COOKIE, required = false) String refreshToken,
                HttpServletResponse response) {
        auth.logout(refreshToken);
        response.addHeader(HttpHeaders.SET_COOKIE, refreshCookie("", Duration.ZERO));
    }

    @GetMapping("/api/me")
    MeResponse me(@AuthenticationPrincipal Jwt jwt) {
        AppUser user = users.findById(UUID.fromString(jwt.getSubject()))
                .filter(AppUser::isActive)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please sign in."));
        Arena arena = arenas.findById(user.getArenaId()).orElseThrow();
        return new MeResponse(user.getId(), user.getUsername(), user.getFullName(), user.getRole(),
                new ArenaSummary(arena.getId(), arena.getName(), arena.getTimezone()));
    }

    private TokenResponse respond(AuthService.Session session, HttpServletResponse response) {
        response.addHeader(HttpHeaders.SET_COOKIE, refreshCookie(session.refreshToken(), props.refreshTokenTtl()));
        return new TokenResponse(session.accessToken(), props.accessTokenTtl().toSeconds());
    }

    private String refreshCookie(String value, Duration maxAge) {
        return ResponseCookie.from(REFRESH_COOKIE, value)
                .httpOnly(true)
                .secure(props.cookieSecure())
                .sameSite("Strict")
                .path("/api/auth")
                .maxAge(maxAge)
                .build()
                .toString();
    }
}
