package com.trainreservation.dto;

import com.trainreservation.entity.Train;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TrainDTO {
    private Long id;
    private String trainNumber;
    private String trainName;
    private String sourceStation;
    private String destinationStation;
    private LocalTime departureTime;
    private LocalTime arrivalTime;
    private String journeyDuration;
    private Integer totalSeats;
    private Integer availableSeats;
    private Integer racSeats;
    private Integer waitingListLimit;
    private BigDecimal farePerSeat;
    private Train.TrainType trainType;
    private String daysOfOperation;
    private Boolean isActive;

    public static TrainDTO fromEntity(Train train) {
        return TrainDTO.builder()
                .id(train.getId())
                .trainNumber(train.getTrainNumber())
                .trainName(train.getTrainName())
                .sourceStation(train.getSourceStation())
                .destinationStation(train.getDestinationStation())
                .departureTime(train.getDepartureTime())
                .arrivalTime(train.getArrivalTime())
                .journeyDuration(train.getJourneyDuration())
                .totalSeats(train.getTotalSeats())
                .availableSeats(train.getAvailableSeats())
                .racSeats(train.getRacSeats())
                .waitingListLimit(train.getWaitingListLimit())
                .farePerSeat(train.getFarePerSeat())
                .trainType(train.getTrainType())
                .daysOfOperation(train.getDaysOfOperation())
                .isActive(train.getIsActive())
                .build();
    }
}
