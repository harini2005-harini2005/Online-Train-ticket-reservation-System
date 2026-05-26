package com.trainreservation.dto;

import com.trainreservation.entity.Passenger;
import com.trainreservation.entity.Payment;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookingRequest {

    @NotNull(message = "Train ID is required")
    private Long trainId;

    @NotNull(message = "Journey date is required")
    @Future(message = "Journey date must be in the future")
    private LocalDate journeyDate;

    @NotEmpty(message = "At least one passenger is required")
    @Size(max = 6, message = "Maximum 6 passengers per booking")
    @Valid
    private List<PassengerRequest> passengers;

    @NotNull(message = "Payment method is required")
    private Payment.PaymentMethod paymentMethod;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PassengerRequest {

        @NotBlank(message = "Passenger name is required")
        private String name;

        @Min(value = 1, message = "Age must be at least 1")
        @Max(value = 120, message = "Age must be at most 120")
        private Integer age;

        @NotNull(message = "Gender is required")
        private Passenger.Gender gender;

        @NotNull(message = "ID proof type is required")
        private Passenger.IdProofType idProofType;

        @NotBlank(message = "ID proof number is required")
        private String idProofNumber;

        @Builder.Default
        private Passenger.BerthPreference berthPreference = Passenger.BerthPreference.NO_PREFERENCE;

        private String seatNumber; // optional - for seat selection
    }
}
