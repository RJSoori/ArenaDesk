package lk.arenadesk.auth;

import java.util.Optional;
import java.util.UUID;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

public interface AppUserRepository extends JpaRepository<AppUser, UUID> {

    /** Row lock so parallel wrong-password attempts are counted correctly. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<AppUser> findForLoginByUsername(String username);
}
