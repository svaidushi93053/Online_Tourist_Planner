package com.kt.tourist.repository;

import com.kt.tourist.model.Booking;
import com.kt.tourist.model.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUserId(Long userId);

    List<Booking> findByBookingStatus(BookingStatus status);

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.vehicle.id = :vehicleId AND b.bookingStatus <> 'CANCELLED' AND b.travelDate <= :endDate AND b.endDate >= :startDate")
    long countConflictingVehicleBookings(@Param("vehicleId") Long vehicleId,
                                          @Param("startDate") LocalDate startDate,
                                          @Param("endDate") LocalDate endDate);

    @Query("SELECT b FROM Booking b WHERE MONTH(b.travelDate) = :month AND YEAR(b.travelDate) = :year")
    List<Booking> findByMonthAndYear(@Param("month") int month, @Param("year") int year);

    @Query("SELECT SUM(b.totalAmount) FROM Booking b WHERE b.paymentStatus = 'PAID' AND YEAR(b.travelDate) = :year AND MONTH(b.travelDate) = :month")
    Double getMonthlyRevenue(@Param("year") int year, @Param("month") int month);

    @Query("SELECT b.travelPackage.id, b.travelPackage.name, COUNT(b) as cnt FROM Booking b WHERE b.bookingStatus <> 'CANCELLED' GROUP BY b.travelPackage.id, b.travelPackage.name ORDER BY cnt DESC")
    List<Object[]> findTopPackages();

    @Query("SELECT b.vehicle.id, b.vehicle.vehicleNumber, COUNT(b) as cnt FROM Booking b WHERE b.vehicle IS NOT NULL AND b.bookingStatus <> 'CANCELLED' GROUP BY b.vehicle.id, b.vehicle.vehicleNumber")
    List<Object[]> findVehicleUtilization();
}
