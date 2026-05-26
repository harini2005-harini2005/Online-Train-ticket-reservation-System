package com.trainreservation.controller;

import com.trainreservation.dto.ApiResponse;
import com.trainreservation.dto.BookingResponse;
import com.trainreservation.dto.TrainDTO;
import com.trainreservation.service.AdminService;
import com.trainreservation.service.BookingService;
import com.trainreservation.service.TrainService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@CrossOrigin(origins = "http://localhost:3000")
public class AdminController {

    private final TrainService trainService;
    private final BookingService bookingService;
    private final AdminService adminService;

    // ---- Train Management ----

    @GetMapping("/trains")
    public ResponseEntity<ApiResponse<List<TrainDTO>>> getAllTrains() {
        return ResponseEntity.ok(ApiResponse.success("All trains", trainService.getAllTrains()));
    }

    @PostMapping("/trains")
    public ResponseEntity<ApiResponse<TrainDTO>> createTrain(
            @Valid @RequestBody TrainDTO trainDTO) {
        TrainDTO created = trainService.createTrain(trainDTO);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Train created successfully", created));
    }

    @PutMapping("/trains/{id}")
    public ResponseEntity<ApiResponse<TrainDTO>> updateTrain(
            @PathVariable Long id,
            @Valid @RequestBody TrainDTO trainDTO) {
        TrainDTO updated = trainService.updateTrain(id, trainDTO);
        return ResponseEntity.ok(ApiResponse.success("Train updated successfully", updated));
    }

    @DeleteMapping("/trains/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteTrain(@PathVariable Long id) {
        trainService.deleteTrain(id);
        return ResponseEntity.ok(ApiResponse.success("Train deactivated successfully", null));
    }

    // ---- Booking Management ----

    @GetMapping("/bookings")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getAllBookings() {
        return ResponseEntity.ok(ApiResponse.success("All bookings", bookingService.getAllBookings()));
    }

    // ---- Analytics ----

    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAnalytics() {
        return ResponseEntity.ok(ApiResponse.success("Analytics data", adminService.getAnalytics()));
    }
}
