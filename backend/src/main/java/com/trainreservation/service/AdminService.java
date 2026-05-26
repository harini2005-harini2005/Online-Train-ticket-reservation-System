package com.trainreservation.service;

import com.trainreservation.dto.TrainDTO;
import com.trainreservation.entity.User;
import com.trainreservation.repository.BookingRepository;
import com.trainreservation.repository.TrainRepository;
import com.trainreservation.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final TrainRepository trainRepository;
    private final BookingRepository bookingRepository;
    private final TrainService trainService;

    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalTrains", trainRepository.count());
        stats.put("totalBookings", bookingRepository.count());
        stats.put("activeTrains", trainRepository.findAllActiveTrains().size());
        return stats;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public List<TrainDTO> getAllTrains() {
        return trainService.getAllTrains();
    }

    public TrainDTO createTrain(TrainDTO trainDTO) {
        return trainService.createTrain(trainDTO);
    }

    public TrainDTO updateTrain(Long id, TrainDTO trainDTO) {
        return trainService.updateTrain(id, trainDTO);
    }

    public void deleteTrain(Long id) {
        trainService.deleteTrain(id);
    }

    public Map<String, Object> getAnalytics() {
        return getDashboardStats();
    }
}
