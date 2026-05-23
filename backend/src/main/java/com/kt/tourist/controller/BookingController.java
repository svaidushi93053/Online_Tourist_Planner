package com.kt.tourist.controller;

import com.kt.tourist.dto.ApiResponse;
import com.kt.tourist.dto.BookingRequest;
import com.kt.tourist.model.Booking;
import com.kt.tourist.model.BookingStatus;
import com.kt.tourist.model.User;
import com.kt.tourist.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<Booking>> createBooking(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody BookingRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Booking confirmed!", bookingService.createBooking(user, req)));
    }

    @GetMapping("/my")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<Booking>>> myBookings(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.ok("My bookings", bookingService.getUserBookings(user.getId())));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<Booking>>> allBookings() {
        return ResponseEntity.ok(ApiResponse.ok("All bookings", bookingService.getAllBookings()));
    }

    @PutMapping("/{id}/confirm")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Booking>> confirm(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Booking confirmed", bookingService.updateStatus(id, BookingStatus.CONFIRMED)));
    }

    @PutMapping("/{id}/cancel")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Booking>> cancel(@PathVariable Long id,
                                                        @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ApiResponse.ok("Booking cancelled", bookingService.cancelBooking(id, user)));
    }
}
