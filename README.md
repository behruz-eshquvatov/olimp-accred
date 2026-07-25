# 🏅 QR Badge Accreditation System ("PREZIDENT OLIMPIADASI" 2026)

This monorepo contains the enterprise-grade code for the **QR Badge Accreditation System ("OlimpAccred")**. It is designed with offline-first architecture, high-speed QR scanning, role-based security, and real-time meal slot enforcement.

The project is divided into three core components:
1. **Backend** (`/backend`): NestJS, TypeScript, Prisma ORM, PostgreSQL, Redis, Swagger UI, Prometheus metrics, Sentry logging.
2. **Frontend** (`/frontend`): React 18, TypeScript, Vite, Tailwind CSS, Shadcn UI, Glassmorphism design, Excel/PDF export, Web QR Scanner.
3. **Mobile** (`/mobile`): React Native, Expo, WatermelonDB (Offline-First SQLite), Zustand State Management, Time Drift Monitor, Sound/Haptic feedback.

---

## 🔑 Test Credentials & Default Passwords

For rapid testing and development, default credentials and fallback mechanisms are built into both the frontend and mobile applications.

### 1. Web Admin Dashboard (`/frontend`)
* **URL:** `http://localhost:5173`
* **Default Username:** `admin`
* **Default Password:** `admin`
* **Role:** `SUPER_ADMIN` (Full access to Users, Zones, Participants, Categories, Reports, and System Settings).
* *💡 Development Fallback:* If your local backend server is not running, logging in with `admin` / `admin` automatically triggers an intelligent offline UI fallback so you can explore and test the dashboard immediately!

### 2. Mobile Scanner App (`/mobile`)
* **Default Test Username:** `test` (or any operator created via web panel)
* **Default Test Password:** `test`
* *💡 Offline Package Seed:* Logging in with `test` / `test` instantly initializes the offline WatermelonDB database with mock zones (`Gate Entry 01`, `VIP Zona`, `Oshxona / Meal`) and test badges, allowing you to test camera scanning, targeting reticle, haptics, and meal validation natively without needing a live network connection!

### 3. Backend Database Seeding (`/backend`)
When setting up a fresh PostgreSQL database, run the automated seed script to generate default roles and the primary admin account:
```bash
cd backend
npx ts-node prisma/seed.ts
# OR
npx prisma db seed
```
This creates:
* **Roles:** `SUPER_ADMIN`, `OPERATOR`, `ZONA_MANAGER`, `OSHXONA_XODIMI`
* **Admin User:** `admin` / `admin` (hashed with bcrypt)

---

## 🛠 Prerequisites
Make sure you have the following installed on your machine:
- **Node.js** (v18 or higher)
- **npm** (v9 or higher)
- **PostgreSQL** (running locally on port 5433 or via Docker)
- **Redis** (running locally on port 6379 or via Docker)
- **Expo Go** app on your iPhone/Android (for native mobile testing)

---

## 🚀 How to Run the System Locally

To run the full stack simultaneously, open **three separate terminal windows**:

### 1. Backend Server (NestJS API)
```bash
# 1. Navigate to the backend directory
cd backend

# 2. Start PostgreSQL & Redis using Docker Compose (from project root)
docker-compose up -d

# 3. Apply Prisma migrations and seed default passwords/roles
npx prisma db push
npx ts-node prisma/seed.ts

# 4. Start the backend server in watch mode
npm run start:dev
```
* API URL: `http://localhost:3000`
* Swagger API Docs: `http://localhost:3000/api/docs`

### 2. Frontend Web Panel (React + Vite)
```bash
# 1. Navigate to the frontend directory
cd frontend

# 2. Install dependencies (if not already installed)
npm install

# 3. Start the Vite dev server
npm run dev
```
* Dashboard URL: `http://localhost:5173`

### 3. Mobile Scanner App (React Native + Expo)
```bash
# 1. Navigate to the mobile directory
cd mobile

# 2. Install dependencies (if not already installed)
npm install

# 3. Start Expo server
npm start
# OR
npx expo start
```
* **Physical Phone:** Scan the displayed QR code with the **Expo Go** app.
* **Android Emulator:** Press `a` in the terminal.
* **iOS Simulator:** Press `i` in the terminal (macOS only).

---

## 🏗 Project Architecture & Highlights

### Offline-First Mobile Scanner (`/mobile`)
* **WatermelonDB Integration:** All zones, badge categories, and meal schedules are downloaded and cached locally in SQLite. Scans operate with 0ms network latency.
* **Time Drift Monitor:** Automatically calculates server-to-device time offset during synchronization. Meal schedule checks (e.g., Lunch between 12:00–15:00) use the synced server clock, preventing quota bypass even if an operator manually changes their phone's OS time!
* **Offline Sync Daemon:** A background task checks every 30 seconds for pending offline scan logs and silently pushes them to `POST /api/sync/upload-logs`.
* **Dynamic UI & Haptics:** Features a targeting reticle, bottom Quick Toast with last scan status, and full-screen color-coded modal overlays (🟢 Granted, 🟡 Area Already Entered, 🔴 Denied) with vibration feedback.

### Enterprise Web Panel (`/frontend`)
* **Glassmorphism UI:** Built with Tailwind CSS and Shadcn UI components featuring vibrant color palettes, dark mode support, and smooth micro-animations.
* **Live Audit Reports:** Real-time occupancy tracking, export to Excel/PDF, and direct browser-based QR camera scanning for registration desks.

### Robust NestJS Backend (`/backend`)
* **Redis Occupancy & Caching:** High-speed Redis caching for access control checks and live zone headcount monitoring.
* **Role-Based Access Control (RBAC):** Granular permission enforcement (`participant.create`, `zone.manage`, `meal.scan`).
* **Observability:** Built-in Sentry error tracking and Prometheus metrics endpoint (`/metrics`) ready for Grafana dashboards.
