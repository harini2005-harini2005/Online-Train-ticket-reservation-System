package com.trainreservation;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class TrainReservationApplication {
    public static void main(String[] args) {
        SpringApplication.run(TrainReservationApplication.class, args);
    }
}
