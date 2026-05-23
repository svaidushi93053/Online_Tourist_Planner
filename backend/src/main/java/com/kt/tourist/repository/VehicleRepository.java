package com.kt.tourist.repository;

import com.kt.tourist.model.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface VehicleRepository extends JpaRepository<Vehicle, Long> {

    @Query("""
        SELECT v FROM Vehicle v WHERE v.id NOT IN (
            SELECT b.vehicle.id FROM Booking b
            WHERE b.vehicle IS NOT NULL
            AND b.bookingStatus <> 'CANCELLED'
            AND b.travelDate <= :endDate
            AND b.endDate >= :startDate
        )
        """)
    List<Vehicle> findAvailableVehicles(@Param("startDate") LocalDate startDate,
                                         @Param("endDate") LocalDate endDate);
}
