package com.kt.tourist.service;

import com.kt.tourist.model.Vehicle;
import com.kt.tourist.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VehicleService {

    private final VehicleRepository vehicleRepository;

    public List<Vehicle> getAll() {
        return vehicleRepository.findAll();
    }

    public Vehicle getById(Long id) {
        return vehicleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vehicle not found"));
    }

    public Vehicle create(Vehicle vehicle) {
        return vehicleRepository.save(vehicle);
    }

    public Vehicle update(Long id, Vehicle updated) {
        Vehicle v = getById(id);
        v.setVehicleType(updated.getVehicleType());
        v.setVehicleNumber(updated.getVehicleNumber());
        v.setCapacity(updated.getCapacity());
        v.setMileage(updated.getMileage());
        v.setChargePerKm(updated.getChargePerKm());
        v.setMiscCharges(updated.getMiscCharges());
        v.setDescription(updated.getDescription());
        if (updated.getAvailable() != null) v.setAvailable(updated.getAvailable());
        return vehicleRepository.save(v);
    }

    public void delete(Long id) {
        vehicleRepository.deleteById(id);
    }

    public List<Vehicle> getAvailableVehicles(LocalDate startDate, LocalDate endDate) {
        return vehicleRepository.findAvailableVehicles(startDate, endDate);
    }
}
