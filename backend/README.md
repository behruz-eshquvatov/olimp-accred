# 🏅 QR Badge Accreditation System - Backend API

This is the NestJS backend for the **QR Badge Accreditation System ("PREZIDENT OLIMPIADASI" 2026)**. It utilizes PostgreSQL (via Prisma ORM) as the primary relational database and Redis for ultra-fast, real-time occupancy caching and JWT token management.

---

## 🔑 Database Seeding & Default Passwords

When setting up a fresh PostgreSQL database, run the automated seed script to populate default system roles and the primary Super Admin account:

```bash
# Run database seed
npx ts-node prisma/seed.ts
# OR
npx prisma db seed
```

This generates the following credentials:
* **Admin Username:** `admin`
* **Admin Password:** `admin`
* **Assigned Role:** `SUPER_ADMIN`

### Default System Roles Created by Seed:
1. `SUPER_ADMIN` — Full access (`all`)
2. `OPERATOR` — Access checkpoint scanner permissions (`participant.read`, `participant.create`)
3. `ZONA_MANAGER` — Zone and access rule management (`zone.manage`, `zone.read`)
4. `OSHXONA_XODIMI` — Dining area and meal slot scanner permissions (`meal.scan`)

---

## 🛠 Prerequisites & Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start Local Infrastructure (PostgreSQL & Redis):**
   From the **project root**, launch Docker Compose:
   ```bash
   docker-compose up -d
   ```
   * PostgreSQL runs on port `5433`
   * Redis runs on port `6379`

3. **Apply Prisma Schema & Migrate:**
   Ensure your `.env` contains:
   `DATABASE_URL="postgresql://admin:adminpassword@127.0.0.1:5433/qr_badge_db?schema=public"`

   Push schema and seed:
   ```bash
   npx prisma db push
   npx ts-node prisma/seed.ts
   ```

---

## 🚀 Running the Server

```bash
# development watch mode (recommended)
npm run start:dev

# production mode
npm run start:prod
```
* **API Server:** `http://localhost:3000`
* **Interactive Swagger API Docs:** `http://localhost:3000/api/docs`
* **Prometheus Metrics Endpoint:** `http://localhost:3000/metrics`

---

## 📊 Visual Database Management (Prisma Studio)
To visually inspect and edit database records in your browser:
```bash
npx prisma studio
```
Open `http://localhost:5555` to view tables for Users, Participants, Zones, Categories, AccessLogs, and MealSchedules.
