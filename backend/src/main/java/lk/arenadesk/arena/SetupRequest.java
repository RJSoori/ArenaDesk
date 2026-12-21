package lk.arenadesk.arena;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record SetupRequest(
        @NotBlank(message = "Arena name is required.") @Size(max = 120) String arenaName,
        @Size(max = 255) String address,
        @Pattern(regexp = "^[0-9 +()-]{0,20}$", message = "Use digits only, e.g. 0112 581 234.") String phone,
        @NotBlank(message = "Timezone is required.") @Size(max = 64) String timezone,
        @NotBlank(message = "Owner name is required.") @Size(max = 120) String ownerName,
        @NotBlank(message = "Username is required.")
        @Pattern(regexp = "^[a-zA-Z0-9._-]{3,40}$", message = "3–40 letters, digits, dots, dashes or underscores.")
        String username,
        @NotBlank(message = "Password is required.")
        @Size(min = 8, max = 72, message = "Password must be 8–72 characters.")
        String password) {
}
