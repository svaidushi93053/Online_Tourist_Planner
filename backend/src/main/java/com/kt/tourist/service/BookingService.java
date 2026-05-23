package com.kt.tourist.service;

import com.kt.tourist.dto.BookingRequest;
import com.kt.tourist.model.*;
import com.kt.tourist.repository.BookingRepository;
import com.kt.tourist.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final PackageService packageService;
    private final VehicleRepository vehicleRepository;
    private final EmailService emailService;

    public Booking createBooking(User user, BookingRequest req) {
        TravelPackage pkg = packageService.getById(req.getPackageId());

        if (req.getNoOfPersons() > pkg.getCapacity()) {
            throw new RuntimeException("Requested persons exceed package capacity of " + pkg.getCapacity());
        }

        LocalDate travelDate = req.getTravelDate();
        LocalDate endDate = travelDate.plusDays(pkg.getTotalDays() != null ? pkg.getTotalDays() - 1 : 0);

        // Auto-assign first available vehicle
        List<Vehicle> available = vehicleRepository.findAvailableVehicles(travelDate, endDate);
        Vehicle vehicle = available.stream()
                .filter(v -> v.getCapacity() >= req.getNoOfPersons())
                .findFirst()
                .orElse(null);

        double totalAmount = pkg.getPrice() * req.getNoOfPersons();
        if (vehicle != null && vehicle.getMiscCharges() != null) {
            totalAmount += vehicle.getMiscCharges();
        }

        Booking booking = new Booking();
        booking.setUser(user);
        booking.setTravelPackage(pkg);
        booking.setVehicle(vehicle);
        booking.setTravelDate(travelDate);
        booking.setEndDate(endDate);
        booking.setNoOfPersons(req.getNoOfPersons());
        booking.setTotalAmount(totalAmount);
        booking.setPaymentStatus(PaymentStatus.PAID);
        booking.setBookingStatus(BookingStatus.CONFIRMED);
        booking.setTransactionId("TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());

        // Store only last 4 digits of card
        String cardNum = req.getCardNumber().replaceAll("\\s+", "");
        booking.setCardLast4(cardNum.substring(Math.max(0, cardNum.length() - 4)));

        Booking saved = bookingRepository.save(booking);
        emailService.sendBookingConfirmation(saved);
        return saved;
    }

    public List<Booking> getUserBookings(Long userId) {
        return bookingRepository.findByUserId(userId);
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public Booking updateStatus(Long id, BookingStatus status) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        booking.setBookingStatus(status);
        return bookingRepository.save(booking);
    }

    public Booking cancelBooking(Long id, User requestingUser) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        boolean isAdmin = requestingUser.getRole() == Role.ADMIN;
        boolean isOwner = booking.getUser().getId().equals(requestingUser.getId());
        if (!isAdmin && !isOwner) {
            throw new RuntimeException("Not authorized to cancel this booking");
        }
        booking.setBookingStatus(BookingStatus.CANCELLED);
        booking.setPaymentStatus(PaymentStatus.REFUNDED);
        return bookingRepository.save(booking);
    }
}
