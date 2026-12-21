package lk.arenadesk.arena;

import java.util.UUID;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "arena")
public class Arena {

    @Id
    private UUID id;
    private String name;
    private String address;
    private String phone;
    private String timezone;

    protected Arena() {
    }

    public Arena(String name, String address, String phone, String timezone) {
        this.id = UUID.randomUUID();
        this.name = name;
        this.address = address;
        this.phone = phone;
        this.timezone = timezone;
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getAddress() {
        return address;
    }

    public String getPhone() {
        return phone;
    }

    public String getTimezone() {
        return timezone;
    }
}
