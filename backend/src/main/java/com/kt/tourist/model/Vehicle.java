package com.kt.tourist.model;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "vehicles")
public class Vehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String vehicleType;

    @Column(unique = true, nullable = false)
    private String vehicleNumber;

    @Column(nullable = false)
    private Integer capacity;

    private Double mileage;

    @Column(nullable = false)
    private Double chargePerKm;

    private Double miscCharges = 0.0;

    private Boolean available = true;

    private String description;
}
