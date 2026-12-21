package lk.arenadesk.auth;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** A refresh token. Only the SHA-256 hash is stored; the raw value lives in the user's httpOnly cookie. */
@Entity
@Table(name = "refresh_token")
public class RefreshToken {

    /** A freshly created token together with its raw value, which is never stored. */
    record Issued(RefreshToken token, String raw) {
    }

    @Id
    private UUID id;
    private UUID userId;
    private String tokenHash;
    private Instant expiresAt;
    private Instant revokedAt;
    private UUID replacedBy;

    protected RefreshToken() {
    }

    RefreshToken(UUID userId, String tokenHash, Instant expiresAt) {
        this.id = UUID.randomUUID();
        this.userId = userId;
        this.tokenHash = tokenHash;
        this.expiresAt = expiresAt;
    }

    void revoke(Instant now, UUID replacement) {
        this.revokedAt = now;
        this.replacedBy = replacement;
    }

    boolean isRevoked() {
        return revokedAt != null;
    }

    boolean isExpired(Instant now) {
        return !expiresAt.isAfter(now);
    }

    public UUID getId() {
        return id;
    }

    public UUID getUserId() {
        return userId;
    }

    public Instant getRevokedAt() {
        return revokedAt;
    }
}
