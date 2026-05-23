package com.kt.tourist.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "destinations")
public class Destination {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "package_id", nullable = false)
    private TravelPackage travelPackage;

    @Column(nullable = false)
    private String destinationName;

    private Integer noOfDays;
    private Integer noOfNights;

    @Column(columnDefinition = "TEXT")
    private String foodDetails;

    @Column(columnDefinition = "TEXT")
    private String accommodationDetails;

    @Column(columnDefinition = "TEXT")
    private String sightseeingDetails;
}
