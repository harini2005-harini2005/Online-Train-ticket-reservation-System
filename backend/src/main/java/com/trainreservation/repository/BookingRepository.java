package com.trainreservation.repository;

import com.trainreservation.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    Optional<Booking> findByPnrNumber(String pnrNumber);

    List<Booking> findByUserIdOrderByCreatedAtDesc(Long userId);

    @Query("SELECT b FROM Booking b WHERE b.train.id = :trainId AND b.journeyDate = :journeyDate AND b.bookingStatus != 'CANCELLED'")
    List<Booking> findActiveBookingsByTrainAndDate(
            @Param("trainId") Long trainId,
            @Param("journeyDate") LocalDate journeyDate);

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.train.id = :trainId AND b.journeyDate = :journeyDate AND b.bookingStatus = 'WAITING'")
    Long countWaitingBookings(@Param("trainId") Long trainId, @Param("journeyDate") LocalDate journeyDate);

    @Query("SELECT b FROM Booking b WHERE b.bookingStatus = 'WAITING' AND b.train.id = :trainId ORDER BY b.createdAt ASC")
    List<Booking> findWaitingBookingsByTrainOrderByDate(@Param("trainId") Long trainId);

    @Query("SELECT b FROM Booking b ORDER BY b.createdAt DESC")
    List<Booking> findAllOrderByCreatedAtDesc();

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.bookingStatus != 'CANCELLED'")
    Long countActiveBookings();

    @Query("SELECT SUM(b.totalFare) FROM Booking b WHERE b.paymentStatus = 'PAID'")
    Double getTotalRevenue();
}
