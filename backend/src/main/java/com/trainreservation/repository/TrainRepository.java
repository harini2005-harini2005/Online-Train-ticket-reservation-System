package com.trainreservation.repository;

import com.trainreservation.entity.Train;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TrainRepository extends JpaRepository<Train, Long> {

    Optional<Train> findByTrainNumber(String trainNumber);

    boolean existsByTrainNumber(String trainNumber);

    @Query("SELECT t FROM Train t WHERE " +
           "LOWER(t.sourceStation) LIKE LOWER(CONCAT('%', :source, '%')) AND " +
           "LOWER(t.destinationStation) LIKE LOWER(CONCAT('%', :destination, '%')) AND " +
           "t.isActive = true")
    List<Train> findBySourceAndDestination(
            @Param("source") String source,
            @Param("destination") String destination);

    @Query("SELECT t FROM Train t WHERE t.isActive = true ORDER BY t.trainNumber")
    List<Train> findAllActiveTrains();

    @Query("SELECT t FROM Train t WHERE t.availableSeats > 0 AND t.isActive = true")
    List<Train> findTrainsWithAvailableSeats();
}
