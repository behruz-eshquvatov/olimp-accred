# QR Badge Accreditation System - Backend

This is the NestJS backend for the QR Badge Accreditation System. It uses PostgreSQL as the primary database (managed with Prisma ORM) and Redis for fast, real-time occupancy tracking.

## Prerequisites

- Node.js (v18 or higher recommended)
- Docker and Docker Compose (for local database & Redis)
- npm or yarn

## Project Setup

1. Install the dependencies:
```bash
npm install
```

2. Start the local infrastructure (PostgreSQL & Redis):
From the **root** of the project (where `docker-compose.yml` is located), run:
```bash
docker-compose up -d
```
*(This starts PostgreSQL on port `5433` and Redis on port `6379`)*

3. Set up the Database Schema:
Ensure your `.env` file in the `backend` directory contains the correct database URL:
`DATABASE_URL="postgresql://admin:adminpassword@127.0.0.1:5433/qr_badge_db?schema=public"`

Then, push the Prisma schema to your database to create the necessary tables:
```bash
npx prisma db push
```

## Running the Application

Once the database is running and the schema is pushed, you can start the NestJS server.

```bash
# development
npm run start

# watch mode (recommended for local development)
npm run start:dev

# production mode
npm run start:prod
```

## API Documentation (Swagger)

When the server is running, you can access the Swagger UI documentation at:
**[http://localhost:3000/api/docs](http://localhost:3000/api/docs)**

This interface allows you to view all available endpoints, test them directly, and authenticate using the global JWT Bearer auth.

## Database Management

To easily view and edit your database records visually, use Prisma Studio:
```bash
npx prisma studio
```
This will open a UI in your browser at `http://localhost:5555`.

## Running Tests

```bash
# unit tests
npm run test

# e2e tests
npm run test:e2e

# test coverage
npm run test:cov
```
