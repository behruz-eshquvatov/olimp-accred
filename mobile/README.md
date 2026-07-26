# 🏅 QR Badge Accreditation System - Mobile Scanner App ("OlimpAccred")

This is the enterprise-grade Mobile Scanner Application for the **QR Badge Accreditation System ("PRESIDENTIAL OLYMPIAD" 2026)**. Built with React Native, Expo, and WatermelonDB (SQLite), it provides an ultra-fast, offline-first scanning experience for security operators and dining hall staff.

---

## 🔑 Test Credentials & Default Passwords

To log into the mobile scanner app:

* **Default Test Username:** `test`
* **Default Test Password:** `test`
* *(You can also log in using `admin` / `admin` or any operator account created in the web panel).*

> [!TIP]
> **Offline Package Auto-Seed:** Logging in with `test` / `test` instantly initializes the local WatermelonDB SQLite database with mock zones (`Gate Entry 01`, `VIP Zone`, `Dining Hall / Meal`) and test badges. This allows developers and testers to immediately test QR scanning, the targeting reticle, audio alarms, vibration haptics, and time-drift meal validation on physical phones or emulators without running a local backend API!

---

## 🚀 How to Run Natively

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start Expo Development Server:**
   ```bash
   npm start
   # OR
   npx expo start
   ```

3. **Test on Devices:**
   * **Physical iOS / Android Phone:** Download the **Expo Go** app from the App Store or Google Play, scan the QR code displayed in your terminal, and test camera scanning natively!
   * **Android Emulator:** Press `a` in the terminal to launch in Android Studio emulator.
   * **iOS Simulator:** Press `i` in the terminal to launch in Apple iOS Simulator (macOS only).

---

## 🌟 Key Architectural Features (MOBILE TZ)

* **Offline-First WatermelonDB:** Access zones, participant badges, and meal schedules are cached locally in SQLite. QR verification takes less than 10ms with zero network latency.
* **Time Drift Monitor:** Automatically calculates server-to-device time offset during synchronization. Meal slot checks (e.g., Lunch 12:00–15:00) use the synced server clock, preventing quota bypass even if an operator changes their phone's OS clock!
* **Offline Sync Daemon:** A background task checks every 30 seconds for pending offline scan logs and silently pushes them to the backend API (`POST /api/sync/upload-logs`).
* **High-Speed UI:** Features a green targeting reticle, a bottom Quick Toast showing the last scan result, and full-screen color-coded result modals (🟢 Granted, 🟡 Area Already Entered, 🔴 Denied) with haptic vibration.
