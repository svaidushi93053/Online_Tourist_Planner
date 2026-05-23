package com.kt.tourist.repository;

import com.kt.tourist.model.Destination;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DestinationRepository extends JpaRepository<Destination, Long> {
    List<Destination> findByTravelPackageId(Long packageId);
    void deleteByTravelPackageId(Long packageId);
}
