package com.trainreservation.controller;

import com.trainreservation.dto.ApiResponse;
import com.trainreservation.dto.TrainDTO;
import com.trainreservation.entity.Seat;
import com.trainreservation.service.TrainService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/trains")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class TrainController {

    private final TrainService trainService;

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<TrainDTO>>> searchTrains(
            @RequestParam String source,
            @RequestParam String destination) {
        List<TrainDTO> trains = trainService.searchTrains(source, destination);
        return ResponseEntity.ok(ApiResponse.success(
                trains.isEmpty() ? "No trains found" : "Trains found", trains));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<TrainDTO>>> getAllTrains() {
        List<TrainDTO> trains = trainService.getAllTrains();
        return ResponseEntity.ok(ApiResponse.success("All trains", trains));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<TrainDTO>> getTrainById(@PathVariable Long id) {
        TrainDTO train = trainService.getTrainById(id);
        return ResponseEntity.ok(ApiResponse.success("Train details", train));
    }

    @GetMapping("/{id}/seats")
    public ResponseEntity<ApiResponse<List<Seat>>> getSeatsByTrainId(@PathVariable Long id) {
        List<Seat> seats = trainService.getSeatsByTrainId(id);
        return ResponseEntity.ok(ApiResponse.success("Seat availability", seats));
    }

    @GetMapping("/{id}/available-seats")
    public ResponseEntity<ApiResponse<List<Seat>>> getAvailableSeats(@PathVariable Long id) {
        List<Seat> seats = trainService.getAvailableSeatsByTrainId(id);
        return ResponseEntity.ok(ApiResponse.success("Available seats", seats));
    }
}
