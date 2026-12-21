package lk.arenadesk.dashboard;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * One read endpoint per role dashboard. In Step 01 they only return placeholder cards; later steps replace
 * the cards with live summaries. The role rules here are the real access control for each dashboard.
 */
@RestController
@RequestMapping("/api/dashboards")
class DashboardController {

    record Card(String title, String message) {
    }

    record Dashboard(String title, List<Card> cards) {
    }

    @GetMapping("/owner")
    @PreAuthorize("hasRole('OWNER')")
    Dashboard owner() {
        return new Dashboard("Owner dashboard", List.of(
                new Card("Staff and settings", "Staff accounts, opening hours and the activity log arrive in Step 02."),
                new Card("Courts, nets and equipment", "Resource setup and the resource calendar arrive in Step 03."),
                new Card("Revenue and reports", "Revenue, utilisation and shift variance arrive in Step 08.")));
    }

    @GetMapping("/desk")
    @PreAuthorize("hasAnyRole('OWNER', 'FRONT_DESK')")
    Dashboard desk() {
        return new Dashboard("Front desk", List.of(
                new Card("Bookings", "Court and net bookings arrive in Step 04."),
                new Card("Pool check-in", "Swimmer check-in and lane allocation arrive in Step 05."),
                new Card("Equipment", "Equipment lending arrives in Step 06."),
                new Card("Shift and payments", "Payments, shift close and handover arrive in Step 07.")));
    }

    @GetMapping("/pool")
    @PreAuthorize("hasAnyRole('OWNER', 'LIFEGUARD')")
    Dashboard pool() {
        return new Dashboard("Pool deck", List.of(
                new Card("Live lane board", "Swimmers by lane arrive in Step 05."),
                new Card("Lifeguard change log", "Lifeguard on duty and changes arrive in Step 05.")));
    }

    @GetMapping("/display")
    @PreAuthorize("hasAnyRole('OWNER', 'DISPLAY')")
    Dashboard display() {
        return new Dashboard("Poolside display", List.of(
                new Card("Lane status", "Live lane status and next class times arrive in Step 08.")));
    }
}
