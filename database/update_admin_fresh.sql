-- Reset admin user with fresh bcrypt hash for "Admin@123"
USE train_reservation_db;

DELETE FROM users WHERE email = 'admin@trainreservation.com';

INSERT INTO users (name, email, password, phone, role, is_active, created_at, updated_at) 
VALUES ('Admin User', 'admin@trainreservation.com', '$2b$10$dfHrqeY9UsTV/kFZCzCyxOCUkBi.25nuMdJbJWmUyVT.knrDFEnXS', '9999999999', 'ADMIN', 1, NOW(), NOW());

SELECT id, name, email, role FROM users WHERE email = 'admin@trainreservation.com';
