package com.trainreservation.dto;

import com.trainreservation.entity.Booking;
import com.trainreservation.entity.Passenger;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookingResponse {
    private Long id;
    private String pnrNumber;
    private Long userId;
    private String userName;
    private Long trainId;
    private String trainNumber;
    private String trainName;
    private String sourceStation;
    private String destinationStation;
    private LocalDate journeyDate;
    private LocalDateTime bookingDate;
    private Integer totalPassengers;
    private BigDecimal totalFare;
    private Booking.BookingStatus bookingStatus;
    private Booking.PaymentStatus paymentStatus;
    private List<PassengerInfo> passengers;
    private String message;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PassengerInfo {
        private Long id;
        private String name;
        private Integer age;
        private Passenger.Gender gender;
        private String seatNumber;
        private Passenger.PassengerStatus passengerStatus;
        private Integer waitingNumber;
    }

    public static BookingResponse fromEntity(Booking booking) {
        List<PassengerInfo> passengerInfos = booking.getPassengers() != null
                ? booking.getPassengers().stream().map(p -> PassengerInfo.builder()
                        .id(p.getId())
                        .name(p.getName())
                        .age(p.getAge())
                        .gender(p.getGender())
                        .seatNumber(p.getSeatNumber())
                        .passengerStatus(p.getPassengerStatus())
                        .waitingNumber(p.getWaitingNumber())
                        .build())
                        .collect(Collectors.toList())
                : List.of();

        return BookingResponse.builder()
                .id(booking.getId())
                .pnrNumber(booking.getPnrNumber())
                .userId(booking.getUser().getId())
                .userName(booking.getUser().getName())
                .trainId(booking.getTrain().getId())
                .trainNumber(booking.getTrain().getTrainNumber())
                .trainName(booking.getTrain().getTrainName())
                .sourceStation(booking.getTrain().getSourceStation())
                .destinationStation(booking.getTrain().getDestinationStation())
                .journeyDate(booking.getJourneyDate())
                .bookingDate(booking.getBookingDate())
                .totalPassengers(booking.getTotalPassengers())
                .totalFare(booking.getTotalFare())
                .bookingStatus(booking.getBookingStatus())
                .paymentStatus(booking.getPaymentStatus())
                .passengers(passengerInfos)
                .build();
    }
}
