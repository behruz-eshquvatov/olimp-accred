# 📖 QR Badge Accreditation & Entry Control System
## Comprehensive User Manual, System Architecture & Operational Guide

**System Name:** QR Badge Accreditation, Zone Access Control & Meal Monitoring System  
**Live Production URL:** [http://140.245.108.208](http://140.245.108.208)  
**Backend API Base URL:** `http://140.245.108.208:3000/api`  
**Interactive Swagger API Docs:** [http://140.245.108.208:3000/api/docs](http://140.245.108.208:3000/api/docs)  
**Document Version:** 1.0.0  

---

## 1. Quick Start & Access Credentials

The system implements Role-Based Access Control (RBAC). Below are the pre-configured sample credentials seeded for testing and operations:

### 🔑 User Role Credentials Table

| Role | Username | Password | Web Dashboard Access | Mobile Scanner App Focus |
| :--- | :--- | :--- | :--- | :--- |
| **SUPER_ADMIN** | `admin` | `admin` | **Full Access** (All Pages, Users, Settings, Password Recovery) | Full Access (Can select any checkpoint & scan) |
| **OPERATOR** (Security Guard) | `operator1` | `operator123` | Limited (Dashboard & Participant Directory) | **Security Gate Focus** (`GATE-01`, `VIP Gate`) |
| **ZONE_MANAGER** (Supervisor) | `zone_mgr` | `operator123` | Medium (Dashboard, Participants, Zones) | **Zone Oversight** & Checkpoint Scanning |
| **MEAL_STAFF** (Catering Officer) | `meal_staff` | `operator123` | Limited (Dashboard & Participant List) | **Dining Hall Focus** (`Main Dining Hall`, `REST-01`) |
| **MOBILE TEST GUARD** | `test` | `test1234` | Limited | General Security Gate Scanning |

---

## 2. Web Admin Dashboard — Page-by-Page Breakdown

The Web Admin Dashboard is hosted at `http://140.245.108.208` and built using React, Vite, and TailwindCSS with a clean glassmorphic theme.

### 2.1 `/login` — Authentication Screen
- **Functionality**: Secure JWT login with token storage and automatic redirect.
- **Client Presence**: Automatically pings presence on login, marking the account active in the System Access directory.

### 2.2 `/dashboard` — Live Analytics & Real-Time Monitoring
- **Real-Time Occupancy Counters**: Displays live in-venue headcount calculated from IN/OUT scan events across all zones.
- **Scan Activity Stream**: Live feed of recent scan attempts with participant photos, category colors, and status badges.
- **Heartbeat Status**: Pings `/auth/ping` every 8 seconds to maintain active presence (`🟢 Online | Web (Just now)`).

### 2.3 `/participants` — Participant Directory & Badge Printing
- **CRUD Operations**: Add, edit, block, or delete athletes, coaches, referees, VIPs, and media personnel.
- **QR Code Generation**: Automatically generates a secure, signed cryptographic QR token for every participant.
- **Bulk CSV/Excel Import**: Batch register hundreds of participants at once.
- **PDF Badge Export**: Generates print-ready PDF badges with photo, name, category color strip, and QR code.

### 2.4 `/zones` — Zone & Building Management
- **Zone Configuration**: Create and manage venue zones (e.g. `Main Arena`, `VIP Lounge`, `Press Center`, `Dining Hall`).
- **IN/OUT Mode Setting**: Configure whether checkpoints track strict entry/exit count.
- **Access List Linkage**: View linked categories allowed into each zone.

### 2.5 `/reports` — Scan Logs & Audit Trail
- **Access Logs**: Complete history of all gate entry attempts with filterable results (Granted vs Denied).
- **Meal Logs**: Detailed audit of breakfast, lunch, and dinner validations.
- **Export Options**: Download filtered logs to Excel (`.xlsx`) or CSV.

### 2.6 `/categories` — Accreditation Categories
- **Category Control**: Define categories (`ATH` Athlete, `VIP` Very Important Person, `MED` Medical, `STF` Staff, `JRN` Journalist).
- **Zone Access Assignment**: Select which zones each category is authorized to enter.
- **Meal Eligibility**: Toggle meal rights on/off per category.

### 2.7 `/users` — Staff Management & Live Presence
- **Staff Directory**: List all system operators and managers.
- **Real-Time Presence Indicator**:
  - `🟢 Online | Web (Just now)` — Currently active on the Web Dashboard.
  - `🟢 Online | Mobile (Just now)` — Currently active on the Mobile Scanner App.
  - `Offline (X hours ago)` — Inactive account.
- **Active Location Badge**: Displays the guard's selected work zone (e.g., `📍 Main Gate Entry 01`).
- **Password Reset**: SuperAdmin can instantly change any staff member's password using the Key icon.

### 2.8 `/settings` — System Settings & Security Audit
- **Audit Logs**: Full log of administrative actions (who created a zone, edited a user, or reset a password).
- **Time Sync Monitor**: Server time drift monitoring and global settings.

---

## 3. Mobile Scanner App — Screen-by-Screen Breakdown

The Mobile Scanner App is built with React Native, Expo Camera, and WatermelonDB for offline-first resilience.

### 3.1 Login Screen
- Authenticates against NestJS API and stores JWT securely.
- Pings server with `clientType: 'MOBILE'` to register immediate online status.

### 3.2 Home Screen (`ZoneSelectionScreen`)
- **Role-Based Checkpoint Filtering**:
  - `MEAL_STAFF`: Automatically filters list to **Dining Checkpoints** (`Main Dining Hall`, `REST-01`).
  - `OPERATOR` / Security Guard: Displays **Security Gate Checkpoints** (`GATE-01`, `VIP Gate`).
- **Confirmation Modal**: Selecting a zone shows a glassmorphic confirmation popup before activating the camera.
- **Sync Management Section**: Displays pending offline log counters and a 1-tap **`Force Sync Now`** button.

### 3.3 Camera Scanner Screen (`CameraScannerScreen`)
- **Reticle Scanner**: Reticle overlay with flashlight toggle (`Zap`/`ZapOff`).
- **Role-Aware Scanner UI**:
  - `MEAL_STAFF`: Displays `<Utensils />` icon with prompt *"Scan badge for meal validation"*.
  - `OPERATOR`: Displays `<QrCode />` icon with prompt *"Point camera at user badge"*.
- **Result Modals**:
  - `MEAL_STAFF`: Displays **MEAL RECEIVED**, **ALREADY RECEIVED ⚠️**, or **MEAL DENIED ❌**.
  - `OPERATOR`: Displays **ACCESS GRANTED ✅**, **AREA ALREADY ENTERED ⚠️**, or **ACCESS DENIED ❌**.
- **2-Step Expandable Bottom Sheet**:
  - Real-time finger grab & drag upwards to **60% height** to inspect recent scan activity.
  - Back-drop tap-to-close overlay above 60% drawer.
  - Dragging further to **100% height** navigates to full History screen.

### 3.4 History Screen (`ScanHistoryScreen`)
- View full offline and online scan history with status filtering.

### 3.5 Device Settings Screen (`DeviceSettingsScreen`)
- Diagnostic metrics (Device ID, App Version, Device Time, Network Status).
- Hardware toggles (Sound, Haptic Feedback) styled in neutral steel blue (`#297294`).
- Soft red Logout button with confirmation modal.

### 3.6 Build & Environment Configuration (EAS Build)
For local development, the API endpoint is read from the local `.env` file. However, because cloud-based EAS builds do not include local `.env` files, standalone builds must have their environment variables defined directly inside the EAS profile configuration.

In `eas.json`, make sure you have the environment variable configured under the `preview` profile:
```json
{
  "build": {
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      },
      "env": {
        "EXPO_PUBLIC_API_URL": "https://YOUR_BACKEND_PUBLIC_IP_OR_DOMAIN/api"
      }
    }
  }
}
```
If this environment variable is missing, the mobile application's login screen will gracefully intercept the issue and show a configuration alert rather than throwing an unhandled low-level Java exception.

---

## 4. Handling Special Cases & Edge Cases

### 🛠️ Case 1: SuperAdmin Lost Password (Emergency Recovery)
If the SuperAdmin forgets their password and cannot log into the web dashboard:
1. Connect to the server via SSH:
   ```bash
   ssh -i "ssh-key-2026-07-31.key" ubuntu@140.245.108.208
   ```
2. Run the built-in SuperAdmin Reset Script:
   ```bash
   sudo docker exec -it president-olimp-backend npm run reset-admin
   ```
3. The password for `admin` will immediately reset back to `admin`.

### 🛠️ Case 2: Operator / Staff Member Lost Password
1. SuperAdmin logs into Web Dashboard (`http://140.245.108.208`).
2. Navigates to **System Access** (`/users`).
3. Clicks the **Key icon** next to the staff member's name.
4. Enters a new password and clicks **Save**.

### 🛠️ Case 3: Internet Connection Drops (Offline Mode)
1. Mobile app continues scanning uninterrupted using local WatermelonDB database.
2. Scan results are validated against local SQLite data.
3. Pending logs accumulate in background queue.
4. When internet returns, logs automatically upload or can be manually pushed via **`Force Sync Now`** on Home screen.

### 🛠️ Case 4: Duplicate Meal Scan Attempt
1. Athlete scans QR code at 12:30 for Lunch -> Status: **MEAL RECEIVED**.
2. Athlete scans QR code again at 12:45 for Lunch -> Status: **ALREADY RECEIVED ⚠️** (*"Meal already claimed today at 12:30"*).

### 🛠️ Case 5: Time Drift & Server Clock Protection
- The mobile app fetches server time drift offset (`timeDriftOffset`) on startup.
- Local scan validations use `Date.now() + timeDriftOffset` to prevent guards from changing their phone clock to bypass meal time windows.

---

## 5. Technical Architecture & Endpoints

### 5.1 Frontend Web Routes

| Path | Element / Component | Access Level |
| :--- | :--- | :--- |
| `/login` | `LoginPage` | Public |
| `/dashboard` | `DashboardPage` | All Authenticated Roles |
| `/participants` | `ParticipantsPage` | All Authenticated Roles |
| `/zones` | `ZonesPage` | SuperAdmin & Zone Manager |
| `/reports` | `ReportsPage` | SuperAdmin & Zone Manager |
| `/categories` | `CategoriesPage` | SuperAdmin |
| `/users` | `UsersPage` | SuperAdmin |
| `/settings` | `SettingsPage` | SuperAdmin |

### 5.2 NestJS Backend API Endpoints & Swagger

Interactive Swagger Documentation: `http://140.245.108.208:3000/api/docs`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Staff authentication & JWT issuance |
| `POST` | `/api/auth/ping` | Real-time presence heartbeat (`clientType: WEB \| MOBILE`) |
| `GET` | `/api/auth/users` | List all staff with presence status & location badges |
| `POST` | `/api/auth/reset-password` | Reset staff password (SuperAdmin only) |
| `GET` | `/api/participants` | Fetch participant directory |
| `POST` | `/api/participants` | Register new participant |
| `POST` | `/api/scan/access` | Validate & record gate access scan |
| `POST` | `/api/scan/meal` | Validate & record meal scan |
| `GET` | `/api/sync/offline-package` | Download full offline database package for WatermelonDB |
| `POST` | `/api/sync/upload-logs` | Upload offline scan logs from mobile app |

---

## 6. Server Infrastructure

- **Server IP**: `140.245.108.208`
- **OS**: Ubuntu 24.04 LTS (Oracle Cloud Instance)
- **Container Stack**:
  - `president-olimp-db`: PostgreSQL 15 Alpine
  - `president-olimp-redis`: Redis 7 Alpine
  - `president-olimp-backend`: NestJS Node.js App (Port 3000)
  - `president-olimp-frontend`: Vite React App + Nginx Web Server (Port 80)

---

## 7. QA & Load Testing Report (v1.0.0)

**Date of Testing:** July 31, 2026

### 7.1 Completeness & End-to-End Correctness
> **Note:** We successfully set up the backend with PostgreSQL, seeded the necessary test data (Roles, Zones, Categories, Participants), and verified that the API endpoints are structurally present. However, functional validation revealed implementation issues.

#### API Endpoint Availability Checklist
- [x] `POST /api/auth/login` (Authentication)
- [x] `POST /api/scan/access` (Zone Access Check) - **Present but buggy**
- [x] `POST /api/scan/meal` (Meal Access Check) - **Present but buggy**
- [x] `GET /api/sync/offline-package` (Offline Sync Export)
- [x] `POST /api/sync/upload-logs` (Offline Log Import)

### 7.2 Business Logic Verification

#### Double Meal Prevention (TZ 9.3)
- **Scenario:** Participant attempts to scan for 'LUNCH' twice in the same day using their QR Token.
- **Result:** **FAILED**. The API rejected the requests with HTTP 400 Bad Request: `["participantId should not be empty", "participantId must be a string"]`. 
- **Analysis:** The API implementation currently expects the raw `participantId` instead of the `qrTokenId`. This violates **FT-3** and **NFT-4**, which state that the QR code should only contain an encrypted token/ID and not raw participant data for security.
- **Status:** ❌ Failed

#### Zone Access Control (TZ 9.2)
- **Scenario:** Participant scans at an allowed Zone vs a restricted Zone.
- **Result:** **FAILED**. Similar to the meal scan, the `/api/scan/access` endpoint returns HTTP 400 Bad Request for the exact same reason (expecting raw `participantId`).
- **Status:** ❌ Failed

### 7.3 Performance & Load Testing Results
> **Warning:** The TZ requires the system to handle 200+ concurrent scanners with a response time of `< 500ms`. The backend currently fails this requirement.

#### `POST /api/scan/access`
| Metric | Value |
|--------|-------|
| Target Concurrency | 200 connections |
| Requests / Sec | **510 req/s** |
| Latency P99 | **569 ms** ❌ |
| Avg Latency | 387 ms |
| Total Requests | 5,100 |
| HTTP 2xx Responses| 0 (Due to the 400 Bad Request bug) |
| **Pass/Fail** | ❌ **FAILED** |

#### Summary of Performance
Even while returning fast `400 Bad Request` validation errors (which bypass database processing), the 99th percentile (P99) latency still reached **569 ms**, exceeding the strict `< 500ms` requirement under 200 concurrent connections. When the APIs are fixed to actually perform DB queries, this latency will likely degrade further.

#### Next Steps for Development Team
1. **Fix API Payloads:** Update the `/api/scan/access` and `/api/scan/meal` endpoints to accept `qrToken` (as required by security guidelines) rather than `participantId`, and resolve the participant internally.
2. **Optimize Performance:** The backend (NestJS/Prisma) must be optimized. Investigate database connection pooling, removing N+1 queries, and using Redis for caching active tokens to meet the strict `< 500ms` SLA under load.
