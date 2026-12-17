# PKS Course & Enrollment Portal
NestJS + MongoDB (Mongoose) + React (Vite).

## Chạy local
    docker compose up -d
    cd backend && cp .env.example .env && npm i && npm run seed && npm run start:dev
    cd frontend && cp .env.example .env && npm i && npm run dev

## Chống race condition
Transaction + atomic update có điều kiện (`enrolledCount < capacity`) + unique index `(student, course)`.
Transaction yêu cầu MongoDB chạy replica set (docker-compose hoặc Atlas).
