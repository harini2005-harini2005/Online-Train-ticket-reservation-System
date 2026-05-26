package com.trainreservation.service;

import com.trainreservation.dto.BookingRequest;
import com.trainreservation.dto.BookingResponse;
import com.trainreservation.entity.*;
import com.trainreservation.exception.BadRequestException;
import com.trainreservation.exception.ResourceNotFoundException;
import com.trainreservation.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class BookingService {

    private final BookingRepository bookingRepository;
    private final TrainRepository trainRepository;
    private final SeatRepository seatRepository;
    private final PassengerRepository passengerRepository;
    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    @Transactional
    public BookingResponse bookTicket(BookingRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Train train = trainRepository.findById(request.getTrainId())
                .orElseThrow(() -> new ResourceNotFoundException("Train not found with id: " + request.getTrainId()));

        if (!train.getIsActive()) {
            throw new BadRequestException("Train is not active");
        }

        int passengerCount = request.getPassengers().size();
        BigDecimal totalFare = train.getFarePerSeat().multiply(BigDecimal.valueOf(passengerCount));

        // Determine booking status
        Booking.BookingStatus bookingStatus;
        if (train.getAvailableSeats() >= passengerCount) {
            bookingStatus = Booking.BookingStatus.CONFIRMED;
        } else if (train.getRacSeats() > 0) {
            bookingStatus = Booking.BookingStatus.RAC;
        } else {
            Long waitingCount = bookingRepository.countWaitingBookings(train.getId(), request.getJourneyDate());
            if (waitingCount >= train.getWaitingListLimit()) {
                throw new BadRequestException("No seats available. Waiting list is full.");
            }
            bookingStatus = Booking.BookingStatus.WAITING;
        }

        // Generate PNR
        String pnrNumber = generatePNR();

        // Create booking
        Booking booking = Booking.builder()
                .pnrNumber(pnrNumber)
                .user(user)
                .train(train)
                .journeyDate(request.getJourneyDate())
                .totalPassengers(passengerCount)
                .totalFare(totalFare)
                .bookingStatus(bookingStatus)
                .paymentStatus(Booking.PaymentStatus.PENDING)
                .build();

        Booking savedBooking = bookingRepository.save(booking);

        // Create passengers and assign seats
        List<Passenger> passengers = new ArrayList<>();

        for (int i = 0; i < request.getPassengers().size(); i++) {
            BookingRequest.PassengerRequest pr = request.getPassengers().get(i);
            Passenger passenger = Passenger.builder()
                    .booking(savedBooking)
                    .name(pr.getName())
                    .age(pr.getAge())
                    .gender(pr.getGender())
                    .idProofType(pr.getIdProofType())
                    .idProofNumber(pr.getIdProofNumber())
                    .berthPreference(pr.getBerthPreference())
                    .passengerStatus(bookingStatus == Booking.BookingStatus.CONFIRMED
                            ? Passenger.PassengerStatus.CONFIRMED
                            : bookingStatus == Booking.BookingStatus.RAC
                            ? Passenger.PassengerStatus.RAC
                            : Passenger.PassengerStatus.WAITING)
                    .build();

            // Assign seat if confirmed
            if (bookingStatus == Booking.BookingStatus.CONFIRMED) {
                Seat assignedSeat = null;
                
                // Try to find the specific seat requested by passenger
                if (pr.getSeatNumber() != null && !pr.getSeatNumber().isEmpty()) {
                    assignedSeat = seatRepository.findByTrainIdAndSeatNumber(train.getId(), pr.getSeatNumber())
                            .filter(s -> s.getStatus() == Seat.SeatStatus.AVAILABLE)
                            .orElse(null);
                }
                
                // If requested seat not available, find any available seat
                if (assignedSeat == null) {
                    List<Seat> availableSeats = seatRepository.findAvailableSeatsByTrainId(train.getId());
                    if (!availableSeats.isEmpty()) {
                        assignedSeat = availableSeats.get(0);
                    }
                }
                
                // Assign the seat to passenger
                if (assignedSeat != null) {
                    assignedSeat.setStatus(Seat.SeatStatus.BOOKED);
                    assignedSeat.setBookingDate(request.getJourneyDate());
                    seatRepository.save(assignedSeat);
                    passenger.setSeat(assignedSeat);
                    passenger.setSeatNumber(assignedSeat.getSeatNumber());
                }
            } else if (bookingStatus == Booking.BookingStatus.WAITING) {
                Long waitingCount = bookingRepository.countWaitingBookings(train.getId(), request.getJourneyDate());
                passenger.setWaitingNumber((int) (waitingCount + i + 1));
            }

            passengers.add(passenger);
        }

        passengerRepository.saveAll(passengers);
        savedBooking.setPassengers(passengers);

        // Update train seat count
        if (bookingStatus == Booking.BookingStatus.CONFIRMED) {
            train.setAvailableSeats(train.getAvailableSeats() - passengerCount);
        } else if (bookingStatus == Booking.BookingStatus.RAC) {
            train.setRacSeats(train.getRacSeats() - 1);
        }
        trainRepository.save(train);

        // Process payment
        Payment payment = Payment.builder()
                .booking(savedBooking)
                .transactionId(generateTransactionId())
                .amount(totalFare)
                .paymentMethod(request.getPaymentMethod())
                .paymentStatus(Payment.PaymentStatus.SUCCESS)
                .build();

        paymentRepository.save(payment);

        savedBooking.setPaymentStatus(Booking.PaymentStatus.PAID);
        bookingRepository.save(savedBooking);

        // Send confirmation email
        try {
            emailService.sendBookingConfirmation(user.getEmail(), savedBooking, passengers);
        } catch (Exception e) {
            log.warn("Failed to send confirmation email: {}", e.getMessage());
        }

        return BookingResponse.fromEntity(savedBooking);
    }

    @Transactional
    public BookingResponse cancelBooking(Long bookingId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + bookingId));

        if (!booking.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("You are not authorized to cancel this booking");
        }

        if (booking.getBookingStatus() == Booking.BookingStatus.CANCELLED) {
            throw new BadRequestException("Booking is already cancelled");
        }

        // Calculate refund
        BigDecimal refundAmount = calculateRefund(booking);

        // Free up seats
        if (booking.getPassengers() != null) {
            for (Passenger passenger : booking.getPassengers()) {
                if (passenger.getSeat() != null) {
                    Seat seat = passenger.getSeat();
                    seat.setStatus(Seat.SeatStatus.AVAILABLE);
                    seat.setBookingDate(null);
                    seatRepository.save(seat);
                }
            }
        }

        // Update train availability
        Train train = booking.getTrain();
        if (booking.getBookingStatus() == Booking.BookingStatus.CONFIRMED) {
            train.setAvailableSeats(train.getAvailableSeats() + booking.getTotalPassengers());
            trainRepository.save(train);
        }

        // Update booking
        booking.setBookingStatus(Booking.BookingStatus.CANCELLED);
        booking.setPaymentStatus(Booking.PaymentStatus.REFUNDED);
        booking.setCancellationDate(LocalDateTime.now());
        booking.setRefundAmount(refundAmount);
        bookingRepository.save(booking);

        // Update payment
        paymentRepository.findByBookingId(bookingId).ifPresent(payment -> {
            payment.setPaymentStatus(Payment.PaymentStatus.REFUNDED);
            payment.setRefundAmount(refundAmount);
            payment.setRefundDate(LocalDateTime.now());
            paymentRepository.save(payment);
        });

        // Auto-confirm waiting list
        processWaitingList(train);

        // Send cancellation email
        try {
            emailService.sendCancellationConfirmation(user.getEmail(), booking, refundAmount);
        } catch (Exception e) {
            log.warn("Failed to send cancellation email: {}", e.getMessage());
        }

        return BookingResponse.fromEntity(booking);
    }

    public BookingResponse getBookingByPnr(String pnrNumber) {
        Booking booking = bookingRepository.findByPnrNumber(pnrNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with PNR: " + pnrNumber));
        return BookingResponse.fromEntity(booking);
    }

    public List<BookingResponse> getUserBookingHistory(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return bookingRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(BookingResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public List<BookingResponse> getAllBookings() {
        return bookingRepository.findAllOrderByCreatedAtDesc()
                .stream()
                .map(BookingResponse::fromEntity)
                .collect(Collectors.toList());
    }

    private BigDecimal calculateRefund(Booking booking) {
        LocalDate journeyDate = booking.getJourneyDate();
        LocalDate today = LocalDate.now();
        long daysUntilJourney = today.until(journeyDate).getDays();

        BigDecimal totalFare = booking.getTotalFare();

        if (daysUntilJourney >= 7) {
            return totalFare.multiply(BigDecimal.valueOf(0.90)); // 90% refund
        } else if (daysUntilJourney >= 3) {
            return totalFare.multiply(BigDecimal.valueOf(0.75)); // 75% refund
        } else if (daysUntilJourney >= 1) {
            return totalFare.multiply(BigDecimal.valueOf(0.50)); // 50% refund
        } else {
            return BigDecimal.ZERO; // No refund
        }
    }

    @Scheduled(fixedDelay = 60000) // Run every minute
    @Transactional
    public void processWaitingListScheduled() {
        List<Train> trains = trainRepository.findTrainsWithAvailableSeats();
        for (Train train : trains) {
            processWaitingList(train);
        }
    }

    private void processWaitingList(Train train) {
        if (train.getAvailableSeats() > 0) {
            List<Booking> waitingBookings = bookingRepository.findWaitingBookingsByTrainOrderByDate(train.getId());
            for (Booking waitingBooking : waitingBookings) {
                if (train.getAvailableSeats() <= 0) break;

                waitingBooking.setBookingStatus(Booking.BookingStatus.CONFIRMED);
                bookingRepository.save(waitingBooking);

                train.setAvailableSeats(train.getAvailableSeats() - waitingBooking.getTotalPassengers());
                trainRepository.save(train);

                log.info("Waiting booking {} confirmed for train {}", waitingBooking.getPnrNumber(), train.getTrainNumber());
            }
        }
    }

    private String generatePNR() {
        Random random = new Random();
        String pnr;
        do {
            pnr = String.format("PNR%08d", random.nextInt(100000000));
        } while (bookingRepository.findByPnrNumber(pnr).isPresent());
        return pnr;
    }

    private String generateTransactionId() {
        Random random = new Random();
        String txnId;
        do {
            txnId = "TXN" + System.currentTimeMillis() + random.nextInt(1000);
        } while (paymentRepository.existsByTransactionId(txnId));
        return txnId;
    }
}
