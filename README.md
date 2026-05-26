# 🚂 Train Ticket Reservation System

A full-stack railway reservation system built with **React.js**, **Spring Boot**, and **MySQL** — similar to IRCTC.

---

## 📁 Project Structure

```
train-reservation-system/
├── backend/                    # Spring Boot Application
│   ├── src/main/java/com/trainreservation/
│   │   ├── controller/
│   │   ├── service/
│   │   ├── repository/
│   │   ├── entity/
│   │   ├── dto/
│   │   ├── security/
│   │   ├── exception/
│   │   └── config/
│   └── src/main/resources/
│       └── application.properties
├── frontend/                   # React Application
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── context/
│       └── services/
└── database/
    └── schema.sql
```

## 🛠️ Tech Stack
- Frontend: React.js, HTML, CSS, JavaScript
- Backend: Java 17, Spring Boot 3
- Database: MySQL 8
- Auth: JWT

## ⚙️ Setup
1. Run `database/schema.sql` in MySQL
2. Update `backend/src/main/resources/application.properties`
3. Run `mvn spring-boot:run` in backend/
4. Run `npm install && npm start` in frontend/

## Default Admin: admin@trainreservation.com / Admin@123
