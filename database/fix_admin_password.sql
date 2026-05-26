-- Fix admin password for "Admin@123"
-- This bcrypt hash is for "Admin@123"
USE train_reservation_db;

UPDATE users SET password = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lh7y' 
WHERE email = 'admin@trainreservation.com';

SELECT 'Admin password updated successfully' AS status;
