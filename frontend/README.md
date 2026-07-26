# 🏅 QR Badge Accreditation System - Frontend Admin Dashboard

This is the enterprise web admin panel for the **QR Badge Accreditation System ("PRESIDENTIAL OLYMPIAD" 2026)**. Built with React 18, TypeScript, Vite, Tailwind CSS, and Shadcn UI, it features a stunning Glassmorphic design, live occupancy reporting, badge generation, and Excel/PDF export capabilities.

---

## 🔑 Test Credentials & Default Passwords

To log into the admin dashboard at `http://localhost:5173`:

* **Default Username:** `admin`
* **Default Password:** `admin`
* **Role:** `SUPER_ADMIN` (Full access to all modules: Dashboard, Participants, Zones, Categories, Scan Reports, Users, and Settings).

> [!TIP]
> **Development Fallback Mode:** If your local NestJS backend server (`http://localhost:3000`) is not running, logging in with `admin` / `admin` automatically triggers a client-side mock fallback session. This allows you to explore the UI, test layouts, and view UI components immediately without needing a database connection!

---

## 🚀 How to Run Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start Vite development server:**
   ```bash
   npm run dev
   ```
   Open your browser and navigate to `http://localhost:5173`.

3. **Build for Production:**
   ```bash
   npm run build
   ```
   The production-ready static assets will be generated in the `/dist` directory.

---

## 🌟 Key Features
* **Modern Design System:** Curated color palettes, sleek dark modes, dynamic hover animations, and premium typography (Outfit / Inter).
* **Live QR Scanner:** Built-in web camera QR scanner (`/scanner`) for stationary accreditation and checkpoint desks.
* **Excel & PDF Export:** Export participant lists and audit logs to `.xlsx` or `.pdf` with one click.
* **Role-Based Access Control:** UI elements adapt dynamically based on user permissions (`SUPER_ADMIN`, `OPERATOR`, `ZONE_MANAGER`).
