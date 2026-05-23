package com.kt.tourist.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;

@Data
public class BookingRequest {
    @NotNull
    private Long packageId;

    @NotNull @Future
    private LocalDate travelDate;

    @NotNull @Min(1)
    private Integer noOfPersons;

    // Payment details (simulated)
    @NotNull
    private String cardNumber;
    @NotNull
    private String cardExpiry;
    @NotNull
    private String cardCvv;
    private String cardHolderName;
}
