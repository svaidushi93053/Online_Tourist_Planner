package com.kt.tourist.controller;

import com.kt.tourist.dto.ApiResponse;
import com.kt.tourist.model.Destination;
import com.kt.tourist.model.TravelPackage;
import com.kt.tourist.service.PackageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/packages")
@RequiredArgsConstructor
public class PackageController {

    private final PackageService packageService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<TravelPackage>>> getActive() {
        return ResponseEntity.ok(ApiResponse.ok("Packages fetched", packageService.getAllActive()));
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<TravelPackage>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok("All packages fetched", packageService.getAll()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<TravelPackage>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Package fetched", packageService.getById(id)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<TravelPackage>> create(@RequestBody TravelPackage pkg) {
        return ResponseEntity.ok(ApiResponse.ok("Package created", packageService.create(pkg)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<TravelPackage>> update(@PathVariable Long id, @RequestBody TravelPackage pkg) {
        return ResponseEntity.ok(ApiResponse.ok("Package updated", packageService.update(id, pkg)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        packageService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Package deleted", null));
    }

    @PostMapping("/{id}/destinations")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Destination>> addDestination(@PathVariable Long id,
                                                                    @RequestBody Destination dest) {
        return ResponseEntity.ok(ApiResponse.ok("Destination added", packageService.addDestination(id, dest)));
    }

    @PutMapping("/destinations/{destId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Destination>> updateDestination(@PathVariable Long destId,
                                                                       @RequestBody Destination dest) {
        return ResponseEntity.ok(ApiResponse.ok("Destination updated", packageService.updateDestination(destId, dest)));
    }

    @DeleteMapping("/destinations/{destId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteDestination(@PathVariable Long destId) {
        packageService.deleteDestination(destId);
        return ResponseEntity.ok(ApiResponse.ok("Destination deleted", null));
    }
}
