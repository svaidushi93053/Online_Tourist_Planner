package com.kt.tourist.service;

import com.kt.tourist.repository.BookingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class AnalysisService {

    private final BookingRepository bookingRepository;

    public List<Map<String, Object>> getMonthlyRevenue(int year) {
        List<Map<String, Object>> result = new ArrayList<>();
        String[] months = {"Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"};
        for (int m = 1; m <= 12; m++) {
            Double rev = bookingRepository.getMonthlyRevenue(year, m);
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("month", months[m - 1]);
            entry.put("revenue", rev != null ? rev : 0.0);
            result.add(entry);
        }
        return result;
    }

    public List<Map<String, Object>> getTopPackages() {
        List<Object[]> raw = bookingRepository.findTopPackages();
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : raw) {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("packageId", row[0]);
            entry.put("packageName", row[1]);
            entry.put("bookings", row[2]);
            result.add(entry);
        }
        return result;
    }

    public List<Map<String, Object>> getVehicleUtilization() {
        List<Object[]> raw = bookingRepository.findVehicleUtilization();
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : raw) {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("vehicleId", row[0]);
            entry.put("vehicleNumber", row[1]);
            entry.put("trips", row[2]);
            result.add(entry);
        }
        return result;
    }

    public Map<String, Object> getBookingStats() {
        long total = bookingRepository.count();
        long confirmed = bookingRepository.findByBookingStatus(com.kt.tourist.model.BookingStatus.CONFIRMED).size();
        long pending = bookingRepository.findByBookingStatus(com.kt.tourist.model.BookingStatus.PENDING).size();
        long cancelled = bookingRepository.findByBookingStatus(com.kt.tourist.model.BookingStatus.CANCELLED).size();

        int thisYear = LocalDate.now().getYear();
        int thisMonth = LocalDate.now().getMonthValue();
        Double monthRevenue = bookingRepository.getMonthlyRevenue(thisYear, thisMonth);

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalBookings", total);
        stats.put("confirmed", confirmed);
        stats.put("pending", pending);
        stats.put("cancelled", cancelled);
        stats.put("currentMonthRevenue", monthRevenue != null ? monthRevenue : 0.0);
        return stats;
    }
}
