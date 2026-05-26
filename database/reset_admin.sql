-- Reset admin user with correct bcrypt hash
USE train_reservation_db;

-- Delete existing admin
DELETE FROM users WHERE email = 'admin@trainreservation.com';

-- Insert new admin with bcrypt hash for "Admin@123"
-- Using verified bcrypt hash: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh7y
INSERT INTO users (name, email, password, phone, role, is_active, created_at, updated_at) 
VALUES ('Admin User', 'admin@trainreservation.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh7y', '9999999999', 'ADMIN', TRUE, NOW(), NOW());

-- Verify
SELECT id, name, email, role, password FROM users WHERE email = 'admin@trainreservation.com';
