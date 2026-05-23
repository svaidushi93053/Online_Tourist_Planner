package com.kt.tourist.service;

import com.kt.tourist.model.Booking;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${mail.enabled:false}")
    private boolean mailEnabled;

    @Value("${spring.mail.username:noreply@kt.com}")
    private String fromEmail;

    public void sendBookingConfirmation(Booking booking) {
        if (!mailEnabled) return;

        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(fromEmail);
            msg.setTo(booking.getUser().getEmail());
            msg.setSubject("Booking Confirmed - " + booking.getTransactionId());
            msg.setText(buildConfirmationText(booking));
            mailSender.send(msg);
        } catch (Exception e) {
            // Email failure is non-fatal
            System.err.println("Email send failed: " + e.getMessage());
        }
    }

    private String buildConfirmationText(Booking booking) {
        return """
                Dear %s,

                Your booking has been confirmed!

                Booking ID     : %s
                Package        : %s
                Travel Date    : %s
                End Date       : %s
                Persons        : %d
                Total Amount   : ₹%.2f
                Payment Status : %s

                %s

                Thank you for choosing KT Tourist Planner.
                Have a wonderful trip!

                — KT Tourist Planner Team
                """.formatted(
                booking.getUser().getName(),
                booking.getTransactionId(),
                booking.getTravelPackage().getName(),
                booking.getTravelDate(),
                booking.getEndDate(),
                booking.getNoOfPersons(),
                booking.getTotalAmount(),
                booking.getPaymentStatus(),
                booking.getVehicle() != null
                        ? "Vehicle: " + booking.getVehicle().getVehicleType() + " (" + booking.getVehicle().getVehicleNumber() + ")"
                        : "Vehicle will be assigned shortly."
        );
    }
}
