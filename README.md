# HOSX Health OS

HOSX is a full-stack AI healthcare platform prototype with a React command center, Express REST API, local persistent data store, and PostgreSQL/Prisma deployment scaffolding.

## Included

- Responsive dark healthcare SaaS UI with glassmorphism cards, charts, role switching, and auth flows.
- Modules for IoT vitals, AI skin scans, mental health, SOS, risk prediction, telemedicine, disease AI, fitness, OCR, medication reminders, voice AI, hospital management, health records, family hub, notifications, reports, analytics, and admin.
- Express APIs for all core modules with audit logging, rate limiting, security headers, local JSON persistence, deterministic mocked AI/OCR/voice behavior, and report endpoints.
- Prisma schema for PostgreSQL production migration.
- Dockerfile and docker-compose with PostgreSQL and Redis services.

## Run Locally

```bash
npm install
copy .env.example .env
npm run dev
```

Open `http://localhost:5173`.

Backend health check:

```bash
curl http://localhost:4000/api/health
```

## Demo Accounts

- `patient@hosx.health`
- `doctor@hosx.health`
- `admin@hosx.health`
- `super@hosx.health`

Any password works in the local demo. Configure JWT secrets and password policy before real deployment.

## Production Upgrade Path

1. Add runtime dependencies for Prisma, JWT signing, bcrypt/argon2, Socket.IO, BullMQ, Redis, Cloudinary, Multer, Swagger, and provider SDKs.
2. Run Prisma migrations from `prisma/schema.prisma`.
3. Replace the local JSON repository with Prisma services.
4. Replace mocked AI/OCR/voice functions with approved clinical AI providers and human review workflows.
5. Configure encryption keys, audit retention, backups, HIPAA-style access procedures, and breach response processes.

This repository is runnable as a complete product prototype. It is not a medical device and should not be used for diagnosis without licensed clinical validation.
