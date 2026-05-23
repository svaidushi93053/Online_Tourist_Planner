package com.kt.tourist.repository;

import com.kt.tourist.model.PackageStatus;
import com.kt.tourist.model.TravelPackage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TravelPackageRepository extends JpaRepository<TravelPackage, Long> {
    List<TravelPackage> findByStatus(PackageStatus status);
}
