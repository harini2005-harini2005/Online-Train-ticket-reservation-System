package com.trainreservation.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "passengers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Passenger {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false)
    @ToString.Exclude
    private Booking booking;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "seat_id")
    @ToString.Exclude
    private Seat seat;

    @NotBlank(message = "Passenger name is required")
    @Column(nullable = false)
    private String name;

    @Min(value = 1, message = "Age must be at least 1")
    @Max(value = 120, message = "Age must be at most 120")
    @Column(nullable = false)
    private Integer age;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Gender gender;

    @Enumerated(EnumType.STRING)
    @Column(name = "id_proof_type", nullable = false)
    private IdProofType idProofType;

    @NotBlank(message = "ID proof number is required")
    @Column(name = "id_proof_number", nullable = false)
    private String idProofNumber;

    @Column(name = "seat_number")
    private String seatNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "berth_preference")
    @Builder.Default
    private BerthPreference berthPreference = BerthPreference.NO_PREFERENCE;

    @Enumerated(EnumType.STRING)
    @Column(name = "passenger_status")
    @Builder.Default
    private PassengerStatus passengerStatus = PassengerStatus.CONFIRMED;

    @Column(name = "waiting_number")
    private Integer waitingNumber;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public enum Gender {
        MALE, FEMALE, OTHER
    }

    public enum IdProofType {
        AADHAR, PAN, PASSPORT, DRIVING_LICENSE
    }

    public enum BerthPreference {
        LOWER, MIDDLE, UPPER, SIDE_LOWER, SIDE_UPPER, NO_PREFERENCE
    }

    public enum PassengerStatus {
        CONFIRMED, RAC, WAITING
    }
}
