-- ============================================================
-- Train Ticket Reservation System - MySQL Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS train_reservation_db;
USE train_reservation_db;

-- ============================================================
-- TABLE: users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(15) NOT NULL,
    role ENUM('USER', 'ADMIN') DEFAULT 'USER',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT chk_email CHECK (email LIKE '%@%.%'),
    CONSTRAINT chk_phone CHECK (LENGTH(phone) >= 10)
);

-- ============================================================
-- TABLE: trains
-- ============================================================
CREATE TABLE IF NOT EXISTS trains (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    train_number VARCHAR(10) NOT NULL UNIQUE,
    train_name VARCHAR(150) NOT NULL,
    source_station VARCHAR(100) NOT NULL,
    destination_station VARCHAR(100) NOT NULL,
    departure_time TIME NOT NULL,
    arrival_time TIME NOT NULL,
    journey_duration VARCHAR(20),
    total_seats INT NOT NULL DEFAULT 100,
    available_seats INT NOT NULL DEFAULT 100,
    rac_seats INT NOT NULL DEFAULT 10,
    waiting_list_limit INT NOT NULL DEFAULT 20,
    fare_per_seat DECIMAL(10,2) NOT NULL,
    train_type ENUM('EXPRESS', 'SUPERFAST', 'LOCAL', 'RAJDHANI', 'SHATABDI') DEFAULT 'EXPRESS',
    days_of_operation VARCHAR(50) DEFAULT 'MON,TUE,WED,THU,FRI,SAT,SUN',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT chk_seats CHECK (available_seats >= 0),
    CONSTRAINT chk_fare CHECK (fare_per_seat > 0)
);

-- ============================================================
-- TABLE: seats
-- ============================================================
CREATE TABLE IF NOT EXISTS seats (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    train_id BIGINT NOT NULL,
    seat_number VARCHAR(10) NOT NULL,
    coach VARCHAR(10) NOT NULL,
    seat_type ENUM('WINDOW', 'MIDDLE', 'AISLE') DEFAULT 'AISLE',
    berth_type ENUM('LOWER', 'MIDDLE', 'UPPER', 'SIDE_LOWER', 'SIDE_UPPER') DEFAULT 'LOWER',
    status ENUM('AVAILABLE', 'BOOKED', 'RAC', 'WAITING') DEFAULT 'AVAILABLE',
    booking_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (train_id) REFERENCES trains(id) ON DELETE CASCADE,
    UNIQUE KEY unique_seat (train_id, seat_number, coach)
);

-- ============================================================
-- TABLE: bookings
-- ============================================================
CREATE TABLE IF NOT EXISTS bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    pnr_number VARCHAR(20) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL,
    train_id BIGINT NOT NULL,
    journey_date DATE NOT NULL,
    booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total_passengers INT NOT NULL DEFAULT 1,
    total_fare DECIMAL(10,2) NOT NULL,
    booking_status ENUM('CONFIRMED', 'RAC', 'WAITING', 'CANCELLED') DEFAULT 'CONFIRMED',
    payment_status ENUM('PENDING', 'PAID', 'REFUNDED') DEFAULT 'PENDING',
    cancellation_date TIMESTAMP NULL,
    refund_amount DECIMAL(10,2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (train_id) REFERENCES trains(id) ON DELETE CASCADE,
    CONSTRAINT chk_passengers CHECK (total_passengers > 0),
    CONSTRAINT chk_fare_positive CHECK (total_fare >= 0)
);

-- ============================================================
-- TABLE: passengers
-- ============================================================
CREATE TABLE IF NOT EXISTS passengers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    seat_id BIGINT,
    name VARCHAR(100) NOT NULL,
    age INT NOT NULL,
    gender ENUM('MALE', 'FEMALE', 'OTHER') NOT NULL,
    id_proof_type ENUM('AADHAR', 'PAN', 'PASSPORT', 'DRIVING_LICENSE') NOT NULL,
    id_proof_number VARCHAR(50) NOT NULL,
    seat_number VARCHAR(10),
    berth_preference ENUM('LOWER', 'MIDDLE', 'UPPER', 'SIDE_LOWER', 'SIDE_UPPER', 'NO_PREFERENCE') DEFAULT 'NO_PREFERENCE',
    passenger_status ENUM('CONFIRMED', 'RAC', 'WAITING') DEFAULT 'CONFIRMED',
    waiting_number INT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (seat_id) REFERENCES seats(id) ON DELETE SET NULL,
    CONSTRAINT chk_age CHECK (age > 0 AND age <= 120)
);

-- ============================================================
-- TABLE: payments
-- ============================================================
CREATE TABLE IF NOT EXISTS payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL UNIQUE,
    transaction_id VARCHAR(50) NOT NULL UNIQUE,
    amount DECIMAL(10,2) NOT NULL,
    payment_method ENUM('CREDIT_CARD', 'DEBIT_CARD', 'NET_BANKING', 'UPI', 'WALLET') NOT NULL,
    payment_status ENUM('PENDING', 'SUCCESS', 'FAILED', 'REFUNDED') DEFAULT 'PENDING',
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    refund_amount DECIMAL(10,2) DEFAULT 0.00,
    refund_date TIMESTAMP NULL,
    gateway_response TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    CONSTRAINT chk_amount CHECK (amount > 0)
);

-- ============================================================
-- INDEXES for performance
-- ============================================================
CREATE INDEX idx_trains_source_dest ON trains(source_station, destination_station);
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_pnr ON bookings(pnr_number);
CREATE INDEX idx_bookings_train ON bookings(train_id);
CREATE INDEX idx_seats_train ON seats(train_id);
CREATE INDEX idx_passengers_booking ON passengers(booking_id);

-- ============================================================
-- SEED DATA: Admin User (password: Admin@123)
-- ============================================================
INSERT INTO users (name, email, password, phone, role) VALUES
('Admin User', 'admin@trainreservation.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh7y', '9999999999', 'ADMIN');

-- ============================================================
-- SEED DATA: Sample Trains
-- ============================================================
INSERT INTO trains (train_number, train_name, source_station, destination_station, departure_time, arrival_time, journey_duration, total_seats, available_seats, rac_seats, waiting_list_limit, fare_per_seat, train_type, days_of_operation) VALUES
('12301', 'Rajdhani Express', 'New Delhi', 'Mumbai Central', '16:55:00', '08:35:00', '15h 40m', 100, 100, 10, 20, 1500.00, 'RAJDHANI', 'MON,TUE,WED,THU,FRI,SAT,SUN'),
('12302', 'Shatabdi Express', 'New Delhi', 'Bhopal', '06:00:00', '14:00:00', '8h 00m', 80, 80, 8, 15, 900.00, 'SHATABDI', 'MON,TUE,WED,THU,FRI,SAT'),
('12303', 'Duronto Express', 'Mumbai Central', 'Kolkata', '11:05:00', '09:55:00', '22h 50m', 120, 120, 12, 25, 1800.00, 'EXPRESS', 'MON,WED,FRI,SUN'),
('12304', 'Garib Rath', 'Chennai Central', 'New Delhi', '22:30:00', '06:00:00', '31h 30m', 150, 150, 15, 30, 700.00, 'EXPRESS', 'MON,TUE,WED,THU,FRI,SAT,SUN'),
('12305', 'Vande Bharat', 'Bangalore', 'Chennai Central', '06:00:00', '11:00:00', '5h 00m', 60, 60, 6, 10, 1200.00, 'SUPERFAST', 'MON,TUE,WED,THU,FRI,SAT,SUN'),
('12306', 'Deccan Queen', 'Mumbai CST', 'Pune', '07:15:00', '10:25:00', '3h 10m', 50, 50, 5, 10, 300.00, 'EXPRESS', 'MON,TUE,WED,THU,FRI,SAT,SUN'),
('12307', 'Howrah Mail', 'Howrah', 'New Delhi', '19:55:00', '10:00:00', '14h 05m', 100, 100, 10, 20, 1100.00, 'EXPRESS', 'MON,TUE,WED,THU,FRI,SAT,SUN'),
('12308', 'Kerala Express', 'Trivandrum', 'New Delhi', '11:15:00', '07:10:00', '43h 55m', 120, 120, 12, 25, 1600.00, 'EXPRESS', 'MON,WED,FRI'),
('12309', 'Coromandel Express', 'Howrah', 'Chennai Central', '14:50:00', '17:40:00', '26h 50m', 100, 100, 10, 20, 1300.00, 'SUPERFAST', 'MON,TUE,WED,THU,FRI,SAT,SUN'),
('12310', 'Golden Temple Mail', 'Mumbai CST', 'Amritsar', '21:35:00', '05:45:00', '32h 10m', 110, 110, 11, 22, 1400.00, 'EXPRESS', 'MON,TUE,WED,THU,FRI,SAT,SUN');

-- ============================================================
-- SEED DATA: Seats for Train 12301
-- ============================================================
INSERT INTO seats (train_id, seat_number, coach, seat_type, berth_type, status)
SELECT 
    t.id,
    CONCAT(c.coach_name, s.seat_num),
    c.coach_name,
    CASE WHEN s.seat_num % 3 = 1 THEN 'WINDOW' WHEN s.seat_num % 3 = 2 THEN 'MIDDLE' ELSE 'AISLE' END,
    CASE WHEN s.seat_num % 5 = 1 THEN 'LOWER' WHEN s.seat_num % 5 = 2 THEN 'MIDDLE' WHEN s.seat_num % 5 = 3 THEN 'UPPER' WHEN s.seat_num % 5 = 4 THEN 'SIDE_LOWER' ELSE 'SIDE_UPPER' END,
    'AVAILABLE'
FROM trains t
CROSS JOIN (SELECT 'A1' AS coach_name UNION SELECT 'A2' UNION SELECT 'B1' UNION SELECT 'B2' UNION SELECT 'C1') c
CROSS JOIN (SELECT 1 AS seat_num UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION SELECT 10 UNION SELECT 11 UNION SELECT 12 UNION SELECT 13 UNION SELECT 14 UNION SELECT 15 UNION SELECT 16 UNION SELECT 17 UNION SELECT 18 UNION SELECT 19 UNION SELECT 20) s
WHERE t.train_number = '12301';
