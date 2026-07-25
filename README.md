# QR Badge Accreditation System

This monorepo contains the code for the QR Badge Accreditation System. It is divided into three main components: Backend (NestJS), Frontend (React/Vite), and Mobile (React Native/Expo).

## 🛠 Prerequisites
Make sure you have the following installed on your machine:
- **Node.js** (v18 or higher)
- **npm** (v9 or higher)
- **PostgreSQL** (running locally or in the cloud)
- **Redis** (running locally or in the cloud)
- **Expo Go** app on your phone (for testing mobile natively)

---

## 🚀 How to Run the Projects

To run the entire system, you will need to open **three separate terminal windows**, one for each project.

### 1. Backend (NestJS API)
This service must be running first, as the frontend and mobile apps depend on it.

```bash
# 1. Navigate to the backend directory
cd backend

# 2. Ensure your PostgreSQL and Redis are running.
# 3. Set your database URL in `prisma.config.ts` or your `.env` file.

# 4. Apply the database schema (Run this once to create the tables)
npx prisma db push 
# OR 
npx prisma migrate dev

# 5. Start the backend development server
npm run start:dev
```
*The API will be running at `http://localhost:3000`.*

### 2. Frontend (React + Vite Admin Panel)
Open a **new terminal window** and run the web dashboard.

```bash
# 1. Navigate to the frontend directory
cd frontend

# 2. Start the Vite development server
npm run dev
```
*The Admin Panel will be accessible at `http://localhost:5173`.*

### 3. Mobile (React Native + Expo Scanner App)
Open a **new terminal window** and run the mobile application.

```bash
# 1. Navigate to the mobile directory
cd mobile

# 2. Start the Expo development server
npm start
# OR
npx expo start
```
*How to test the mobile app:*
- **Physical Device:** Download the "Expo Go" app on your iPhone or Android, and scan the QR code displayed in the terminal.
- **Android Emulator:** Press `a` in the terminal to launch the app in your local Android Studio emulator.
- **iOS Simulator:** Press `i` in the terminal to launch the app in your local iOS Simulator (macOS only).

---

## 🏗 Project Structure Overview
- `/backend`: The core Node.js server using NestJS and Prisma ORM. Handles business logic, role-based access, and token generation.
- `/frontend`: The Admin Dashboard built with Vite, React, Tailwind CSS, and Shadcn UI. Used for managing participants, zones, and viewing live reports.
- `/mobile`: The Mobile Scanner App built with Expo, React Native, and WatermelonDB. Used by operators to scan badges and cache access logs offline.
