# RVFMHS Portal — Showcase Version (Backend-Free)

This is a fully self-contained showcase version of the **Rodolfo V. Feliciano Memorial High School Portal**. 

The backend database layer has been replaced with a transparent **Client-Side Fetch Interceptor** so you can view, test, and demonstrate the entire application without needing to install Python, run databases, setup docker, or start a backend server.

---

## ⚡ Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

3. **Open the application**:
   Go to `http://localhost:3000` (or `http://localhost:3001` if port 3000 is occupied).

---

## 🔑 Demo Credentials

To access locked administrator pages and interactive features, click **Secure Portal** in the upper-right corner and use the following pre-seeded credentials:

* **Email**: `demo@rvfmhs.edu.ph`
* **Password**: `demo1234`
* **OTP Code** (when prompted): `123456`
* **Privilege Level**: `Super Administrator` (unlocks all feeds, settings, user control lists, system terminal simulator logs, and roster modifications).

---

## ⚙️ Showcase Features & Mock Data Behavior

* **Local State Persistence**: All modifications (adding students, modifying sections, posting to the Freedom Wall, liking/upvoting, or toggling user privileges) are stored in your browser's `localStorage`. They persist across refreshes. If you wish to reset the database to its pristine pre-seeded state, clear your browser data or run:
  ```javascript
  localStorage.clear();
  ```
* **Student Placement Directory**: Try searching for **"dela"** in the section directory search bar to see prefix/infix lookups in action.
* **Simulated Logs Terminal**: The Super Admin dashboard has a terminal emulator that reads simulated real-time startup, sync, and access log streams.
* **Google Drive / Spreadsheet Sync Simulation**: Clicking "Sync Live DB" on the admin console simulates the 1.5s Google Spreadsheet roster sync and logs result lines cleanly.
