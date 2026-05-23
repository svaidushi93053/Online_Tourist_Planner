package com.kt.tourist.controller;

import com.kt.tourist.dto.ApiResponse;
import com.kt.tourist.service.AnalysisService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analysis")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AnalysisController {

    private final AnalysisService analysisService;

    @GetMapping("/revenue")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> revenue(
            @RequestParam(defaultValue = "0") int year) {
        int y = year == 0 ? LocalDate.now().getYear() : year;
        return ResponseEntity.ok(ApiResponse.ok("Monthly revenue", analysisService.getMonthlyRevenue(y)));
    }

    @GetMapping("/top-packages")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> topPackages() {
        return ResponseEntity.ok(ApiResponse.ok("Top packages", analysisService.getTopPackages()));
    }

    @GetMapping("/vehicle-utilization")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> vehicleUtilization() {
        return ResponseEntity.ok(ApiResponse.ok("Vehicle utilization", analysisService.getVehicleUtilization()));
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> stats() {
        return ResponseEntity.ok(ApiResponse.ok("Booking stats", analysisService.getBookingStats()));
    }
}
