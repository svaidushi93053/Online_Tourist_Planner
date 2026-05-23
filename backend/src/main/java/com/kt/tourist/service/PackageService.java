package com.kt.tourist.service;

import com.kt.tourist.model.Destination;
import com.kt.tourist.model.PackageStatus;
import com.kt.tourist.model.TravelPackage;
import com.kt.tourist.repository.DestinationRepository;
import com.kt.tourist.repository.TravelPackageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PackageService {

    private final TravelPackageRepository packageRepository;
    private final DestinationRepository destinationRepository;

    public List<TravelPackage> getAllActive() {
        return packageRepository.findByStatus(PackageStatus.ACTIVE);
    }

    public List<TravelPackage> getAll() {
        return packageRepository.findAll();
    }

    public TravelPackage getById(Long id) {
        return packageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Package not found"));
    }

    public TravelPackage create(TravelPackage pkg) {
        return packageRepository.save(pkg);
    }

    public TravelPackage update(Long id, TravelPackage updated) {
        TravelPackage pkg = getById(id);
        pkg.setName(updated.getName());
        pkg.setDescription(updated.getDescription());
        pkg.setCapacity(updated.getCapacity());
        pkg.setTotalDays(updated.getTotalDays());
        pkg.setTotalNights(updated.getTotalNights());
        pkg.setPrice(updated.getPrice());
        pkg.setImageUrl(updated.getImageUrl());
        if (updated.getStatus() != null) pkg.setStatus(updated.getStatus());
        return packageRepository.save(pkg);
    }

    public void delete(Long id) {
        packageRepository.deleteById(id);
    }

    public Destination addDestination(Long packageId, Destination dest) {
        TravelPackage pkg = getById(packageId);
        dest.setTravelPackage(pkg);
        return destinationRepository.save(dest);
    }

    public Destination updateDestination(Long destId, Destination updated) {
        Destination dest = destinationRepository.findById(destId)
                .orElseThrow(() -> new RuntimeException("Destination not found"));
        dest.setDestinationName(updated.getDestinationName());
        dest.setNoOfDays(updated.getNoOfDays());
        dest.setNoOfNights(updated.getNoOfNights());
        dest.setFoodDetails(updated.getFoodDetails());
        dest.setAccommodationDetails(updated.getAccommodationDetails());
        dest.setSightseeingDetails(updated.getSightseeingDetails());
        return destinationRepository.save(dest);
    }

    public void deleteDestination(Long destId) {
        destinationRepository.deleteById(destId);
    }
}
