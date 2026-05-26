package com.trainreservation.service;

import com.trainreservation.dto.TrainDTO;
import com.trainreservation.entity.Seat;
import com.trainreservation.entity.Train;
import com.trainreservation.exception.BadRequestException;
import com.trainreservation.exception.ResourceNotFoundException;
import com.trainreservation.repository.SeatRepository;
import com.trainreservation.repository.TrainRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TrainService {

    private final TrainRepository trainRepository;
    private final SeatRepository seatRepository;

    public List<TrainDTO> searchTrains(String source, String destination) {
        if (source == null || source.isBlank()) {
            throw new BadRequestException("Source station is required");
        }
        if (destination == null || destination.isBlank()) {
            throw new BadRequestException("Destination station is required");
        }

        List<Train> trains = trainRepository.findBySourceAndDestination(source.trim(), destination.trim());
        return trains.stream().map(TrainDTO::fromEntity).collect(Collectors.toList());
    }

    public List<TrainDTO> getAllTrains() {
        return trainRepository.findAllActiveTrains()
                .stream().map(TrainDTO::fromEntity).collect(Collectors.toList());
    }

    public TrainDTO getTrainById(Long id) {
        Train train = trainRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Train not found with id: " + id));
        return TrainDTO.fromEntity(train);
    }

    public List<Seat> getSeatsByTrainId(Long trainId) {
        trainRepository.findById(trainId)
                .orElseThrow(() -> new ResourceNotFoundException("Train not found with id: " + trainId));
        return seatRepository.findByTrainId(trainId);
    }

    public List<Seat> getAvailableSeatsByTrainId(Long trainId) {
        return seatRepository.findAvailableSeatsByTrainId(trainId);
    }

    @Transactional
    public TrainDTO createTrain(TrainDTO trainDTO) {
        if (trainRepository.existsByTrainNumber(trainDTO.getTrainNumber())) {
            throw new BadRequestException("Train number already exists: " + trainDTO.getTrainNumber());
        }

        Train train = Train.builder()
                .trainNumber(trainDTO.getTrainNumber())
                .trainName(trainDTO.getTrainName())
                .sourceStation(trainDTO.getSourceStation())
                .destinationStation(trainDTO.getDestinationStation())
                .departureTime(trainDTO.getDepartureTime())
                .arrivalTime(trainDTO.getArrivalTime())
                .journeyDuration(trainDTO.getJourneyDuration())
                .totalSeats(trainDTO.getTotalSeats())
                .availableSeats(trainDTO.getTotalSeats())
                .racSeats(trainDTO.getRacSeats() != null ? trainDTO.getRacSeats() : 10)
                .waitingListLimit(trainDTO.getWaitingListLimit() != null ? trainDTO.getWaitingListLimit() : 20)
                .farePerSeat(trainDTO.getFarePerSeat())
                .trainType(trainDTO.getTrainType() != null ? trainDTO.getTrainType() : Train.TrainType.EXPRESS)
                .daysOfOperation(trainDTO.getDaysOfOperation() != null ? trainDTO.getDaysOfOperation() : "MON,TUE,WED,THU,FRI,SAT,SUN")
                .isActive(true)
                .build();

        Train savedTrain = trainRepository.save(train);

        // Auto-generate seats
        generateSeatsForTrain(savedTrain);

        return TrainDTO.fromEntity(savedTrain);
    }

    @Transactional
    public TrainDTO updateTrain(Long id, TrainDTO trainDTO) {
        Train train = trainRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Train not found with id: " + id));

        train.setTrainName(trainDTO.getTrainName());
        train.setSourceStation(trainDTO.getSourceStation());
        train.setDestinationStation(trainDTO.getDestinationStation());
        train.setDepartureTime(trainDTO.getDepartureTime());
        train.setArrivalTime(trainDTO.getArrivalTime());
        train.setJourneyDuration(trainDTO.getJourneyDuration());
        train.setFarePerSeat(trainDTO.getFarePerSeat());
        train.setTrainType(trainDTO.getTrainType());
        train.setDaysOfOperation(trainDTO.getDaysOfOperation());
        if (trainDTO.getIsActive() != null) {
            train.setIsActive(trainDTO.getIsActive());
        }

        return TrainDTO.fromEntity(trainRepository.save(train));
    }

    @Transactional
    public void deleteTrain(Long id) {
        Train train = trainRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Train not found with id: " + id));
        train.setIsActive(false);
        trainRepository.save(train);
    }

    private void generateSeatsForTrain(Train train) {
        List<Seat> seats = new ArrayList<>();
        String[] coaches = {"A1", "A2", "B1", "B2", "C1"};
        int seatsPerCoach = train.getTotalSeats() / coaches.length;

        Seat.BerthType[] berths = Seat.BerthType.values();
        Seat.SeatType[] seatTypes = Seat.SeatType.values();

        for (String coach : coaches) {
            for (int i = 1; i <= seatsPerCoach; i++) {
                Seat seat = Seat.builder()
                        .train(train)
                        .seatNumber(coach + i)
                        .coach(coach)
                        .seatType(seatTypes[i % seatTypes.length])
                        .berthType(berths[i % berths.length])
                        .status(Seat.SeatStatus.AVAILABLE)
                        .build();
                seats.add(seat);
            }
        }
        seatRepository.saveAll(seats);
    }
}
