package com.trainreservation.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Entity
@Table(name = "trains")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Train {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Train number is required")
    @Column(name = "train_number", nullable = false, unique = true)
    private String trainNumber;

    @NotBlank(message = "Train name is required")
    @Column(name = "train_name", nullable = false)
    private String trainName;

    @NotBlank(message = "Source station is required")
    @Column(name = "source_station", nullable = false)
    private String sourceStation;

    @NotBlank(message = "Destination station is required")
    @Column(name = "destination_station", nullable = false)
    private String destinationStation;

    @Column(name = "departure_time", nullable = false)
    private LocalTime departureTime;

    @Column(name = "arrival_time", nullable = false)
    private LocalTime arrivalTime;

    @Column(name = "journey_duration")
    private String journeyDuration;

    @Min(value = 1, message = "Total seats must be at least 1")
    @Column(name = "total_seats", nullable = false)
    @Builder.Default
    private Integer totalSeats = 100;

    @Column(name = "available_seats", nullable = false)
    @Builder.Default
    private Integer availableSeats = 100;

    @Column(name = "rac_seats", nullable = false)
    @Builder.Default
    private Integer racSeats = 10;

    @Column(name = "waiting_list_limit", nullable = false)
    @Builder.Default
    private Integer waitingListLimit = 20;

    @DecimalMin(value = "0.01", message = "Fare must be greater than 0")
    @Column(name = "fare_per_seat", nullable = false, precision = 10, scale = 2)
    private BigDecimal farePerSeat;

    @Enumerated(EnumType.STRING)
    @Column(name = "train_type")
    @Builder.Default
    private TrainType trainType = TrainType.EXPRESS;

    @Column(name = "days_of_operation")
    @Builder.Default
    private String daysOfOperation = "MON,TUE,WED,THU,FRI,SAT,SUN";

    @Column(name = "is_active")
    @Builder.Default
    private Boolean isActive = true;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "train", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private List<Seat> seats;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public enum TrainType {
        EXPRESS, SUPERFAST, LOCAL, RAJDHANI, SHATABDI
    }
}
