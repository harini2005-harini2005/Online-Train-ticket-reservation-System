package com.trainreservation.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "seats")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Seat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "train_id", nullable = false)
    @ToString.Exclude
    private Train train;

    @Column(name = "seat_number", nullable = false)
    private String seatNumber;

    @Column(name = "coach", nullable = false)
    private String coach;

    @Enumerated(EnumType.STRING)
    @Column(name = "seat_type")
    @Builder.Default
    private SeatType seatType = SeatType.AISLE;

    @Enumerated(EnumType.STRING)
    @Column(name = "berth_type")
    @Builder.Default
    private BerthType berthType = BerthType.LOWER;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    @Builder.Default
    private SeatStatus status = SeatStatus.AVAILABLE;

    @Column(name = "booking_date")
    private LocalDate bookingDate;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public enum SeatType {
        WINDOW, MIDDLE, AISLE
    }

    public enum BerthType {
        LOWER, MIDDLE, UPPER, SIDE_LOWER, SIDE_UPPER
    }

    public enum SeatStatus {
        AVAILABLE, BOOKED, RAC, WAITING
    }
}
