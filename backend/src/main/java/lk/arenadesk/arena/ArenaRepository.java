package lk.arenadesk.arena;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ArenaRepository extends JpaRepository<Arena, UUID> {
}
