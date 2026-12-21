package lk.arenadesk.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * Login, refresh-token rotation and logout.
 * Methods throw {@link ResponseStatusException} but still commit, so failed-attempt counters and
 * reuse-detection revocations are saved even though the request fails.
 */
@Service
public class AuthService {

    public record Session(String accessToken, String refreshToken, AppUser user) {
    }

    private static final SecureRandom RANDOM = new SecureRandom();

    private final AppUserRepository users;
    private final RefreshTokenRepository tokens;
    private final PasswordEncoder passwordEncoder;
    private final JwtEncoder jwtEncoder;
    private final AuthProperties props;
    /** Compared against when the username is unknown, so response time does not reveal valid usernames. */
    private final String dummyHash;

    AuthService(AppUserRepository users, RefreshTokenRepository tokens, PasswordEncoder passwordEncoder,
                JwtEncoder jwtEncoder, AuthProperties props) {
        this.users = users;
        this.tokens = tokens;
        this.passwordEncoder = passwordEncoder;
        this.jwtEncoder = jwtEncoder;
        this.props = props;
        this.dummyHash = passwordEncoder.encode("not-a-real-password");
    }

    @Transactional(noRollbackFor = ResponseStatusException.class)
    public Session login(String username, String password) {
        Instant now = Instant.now();
        AppUser user = users.findForLoginByUsername(AppUser.normalizeUsername(username)).orElse(null);
        if (user == null) {
            passwordEncoder.matches(password, dummyHash);
            throw invalidCredentials();
        }
        if (user.isLocked(now)) {
            throw locked();
        }
        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            boolean lockedNow = user.recordFailedLogin(now, props.maxFailedAttempts(), props.lockDuration());
            throw lockedNow ? locked() : invalidCredentials();
        }
        if (!user.isActive()) {
            throw invalidCredentials();
        }
        user.recordSuccessfulLogin(now);
        RefreshToken.Issued refresh = newRefreshToken(user, now);
        return new Session(accessToken(user, now), refresh.raw(), user);
    }

    /**
     * Swaps a valid refresh token for a new one. Presenting an already-rotated token means it was copied,
     * so every session of that user is revoked.
     */
    @Transactional(noRollbackFor = ResponseStatusException.class)
    public Session refresh(String rawToken) {
        Instant now = Instant.now();
        if (rawToken == null || rawToken.isBlank()) {
            throw sessionExpired();
        }
        RefreshToken current = tokens.findByTokenHash(hash(rawToken)).orElseThrow(AuthService::sessionExpired);
        if (current.isRevoked()) {
            tokens.revokeAllForUser(current.getUserId(), now);
            throw sessionExpired();
        }
        if (current.isExpired(now)) {
            throw sessionExpired();
        }
        AppUser user = users.findById(current.getUserId())
                .filter(AppUser::isActive)
                .orElseThrow(AuthService::sessionExpired);
        RefreshToken.Issued next = newRefreshToken(user, now);
        current.revoke(now, next.token().getId());
        return new Session(accessToken(user, now), next.raw(), user);
    }

    @Transactional
    public void logout(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            return;
        }
        tokens.findByTokenHash(hash(rawToken))
                .filter(t -> !t.isRevoked())
                .ifPresent(t -> t.revoke(Instant.now(), null));
    }

    private RefreshToken.Issued newRefreshToken(AppUser user, Instant now) {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        String raw = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        RefreshToken token = tokens.save(new RefreshToken(user.getId(), hash(raw), now.plus(props.refreshTokenTtl())));
        return new RefreshToken.Issued(token, raw);
    }

    private String accessToken(AppUser user, Instant now) {
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("arenadesk")
                .subject(user.getId().toString())
                .issuedAt(now)
                .expiresAt(now.plus(props.accessTokenTtl()))
                .claim("role", user.getRole().name())
                .claim("arena", user.getArenaId().toString())
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }

    static String hash(String raw) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(raw.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    private static ResponseStatusException invalidCredentials() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid username or password.");
    }

    private ResponseStatusException locked() {
        return new ResponseStatusException(HttpStatus.LOCKED,
                "Too many failed attempts. This account is locked for " + props.lockDuration().toMinutes()
                        + " minutes.");
    }

    private static ResponseStatusException sessionExpired() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Your session has ended. Please sign in again.");
    }
}
