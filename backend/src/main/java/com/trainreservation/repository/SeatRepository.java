package com.trainreservation.repository;

import com.trainreservation.entity.Seat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface SeatRepository extends JpaRepository<Seat, Long> {

    List<Seat> findByTrainId(Long trainId);

    @Query("SELECT s FROM Seat s WHERE s.train.id = :trainId AND s.status = 'AVAILABLE'")
    List<Seat> findAvailableSeatsByTrainId(@Param("trainId") Long trainId);

    @Query("SELECT s FROM Seat s WHERE s.train.id = :trainId AND s.status = :status")
    List<Seat> findByTrainIdAndStatus(@Param("trainId") Long trainId, @Param("status") Seat.SeatStatus status);

    @Query("SELECT COUNT(s) FROM Seat s WHERE s.train.id = :trainId AND s.status = 'AVAILABLE'")
    Long countAvailableSeatsByTrainId(@Param("trainId") Long trainId);

    Optional<Seat> findByTrainIdAndSeatNumberAndCoach(Long trainId, String seatNumber, String coach);

    @Query("SELECT s FROM Seat s WHERE s.train.id = :trainId AND s.seatNumber = :seatNumber")
    Optional<Seat> findByTrainIdAndSeatNumber(@Param("trainId") Long trainId, @Param("seatNumber") String seatNumber);
}
