package com.trainreservation.service;

import com.trainreservation.entity.Booking;
import com.trainreservation.entity.Passenger;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendBookingConfirmation(String toEmail, Booking booking, List<Passenger> passengers) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject("Booking Confirmation - PNR: " + booking.getPnrNumber());
            message.setText(buildBookingConfirmationText(booking, passengers));
            mailSender.send(message);
            log.info("Booking confirmation email sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send booking confirmation email: {}", e.getMessage());
        }
    }

    public void sendCancellationConfirmation(String toEmail, Booking booking, BigDecimal refundAmount) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject("Booking Cancellation - PNR: " + booking.getPnrNumber());
            message.setText(buildCancellationText(booking, refundAmount));
            mailSender.send(message);
            log.info("Cancellation confirmation email sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send cancellation email: {}", e.getMessage());
        }
    }

    private String buildBookingConfirmationText(Booking booking, List<Passenger> passengers) {
        StringBuilder sb = new StringBuilder();
        sb.append("Dear ").append(booking.getUser().getName()).append(",\n\n");
        sb.append("Your train ticket has been booked successfully!\n\n");
        sb.append("Booking Details:\n");
        sb.append("PNR Number: ").append(booking.getPnrNumber()).append("\n");
        sb.append("Train: ").append(booking.getTrain().getTrainName())
                .append(" (").append(booking.getTrain().getTrainNumber()).append(")\n");
        sb.append("From: ").append(booking.getTrain().getSourceStation()).append("\n");
        sb.append("To: ").append(booking.getTrain().getDestinationStation()).append("\n");
        sb.append("Journey Date: ").append(booking.getJourneyDate()).append("\n");
        sb.append("Booking Status: ").append(booking.getBookingStatus()).append("\n");
        sb.append("Total Fare: ₹").append(booking.getTotalFare()).append("\n\n");
        sb.append("Passenger Details:\n");
        for (Passenger p : passengers) {
            sb.append("- ").append(p.getName())
                    .append(", Age: ").append(p.getAge())
                    .append(", Seat: ").append(p.getSeatNumber() != null ? p.getSeatNumber() : "Not Assigned")
                    .append("\n");
        }
        sb.append("\nThank you for booking with us!\n");
        sb.append("Train Reservation System");
        return sb.toString();
    }

    private String buildCancellationText(Booking booking, BigDecimal refundAmount) {
        StringBuilder sb = new StringBuilder();
        sb.append("Dear ").append(booking.getUser().getName()).append(",\n\n");
        sb.append("Your booking has been cancelled successfully.\n\n");
        sb.append("Cancellation Details:\n");
        sb.append("PNR Number: ").append(booking.getPnrNumber()).append("\n");
        sb.append("Train: ").append(booking.getTrain().getTrainName()).append("\n");
        sb.append("Refund Amount: ₹").append(refundAmount).append("\n");
        sb.append("Refund will be processed within 5-7 business days.\n\n");
        sb.append("Thank you!\n");
        sb.append("Train Reservation System");
        return sb.toString();
    }
}
