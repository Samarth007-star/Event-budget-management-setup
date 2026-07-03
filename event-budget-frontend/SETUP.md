# Frontend Setup Guide

  ## Prerequisites
  - **Node.js 18+** and **npm** installed (download from https://nodejs.org)
  - **The Spring Boot backend** must be running at `http://localhost:8080`
    (see `event-budget-system/SETUP.md` to start the backend)

  ## Installation Steps

  ### 1. Unzip the project
  Extract `event-budget-frontend.zip` to your workspace, e.g. `C:\workspace\event-budget-frontend`

  ### 2. Open in your editor
  Recommended: **Visual Studio Code**
  ```
  code event-budget-frontend
  ```

  ### 3. Install dependencies
  Open a terminal inside the project folder and run:
  ```
  npm install
  ```
  This downloads React, Vite, Axios, React Bootstrap and Bootstrap Icons (~2 minutes first time).

  ### 4. (Optional) Configure backend URL
  By default the app calls `http://localhost:8080/api`.
  To change it, copy `.env.example` to `.env` and edit:
  ```
  VITE_API_BASE_URL=http://localhost:8080/api
  ```

  ### 5. Start the dev server
  ```
  npm run dev
  ```
  Vite will print:
  ```
    ➜  Local:   http://localhost:5173/
  ```
  Your browser opens automatically.

  ### 6. Log in
  Use one of the seeded demo accounts (the backend creates them on first run):
  - **admin / admin123**
  - **manager / manager123**
  - **coordinator / coord123**

  Or click the demo buttons on the login screen.

  ## Production Build
  ```
  npm run build
  ```
  Output goes to `dist/`. You can serve it with any static server (nginx, IIS, `npm run preview`).

  ## Folder Structure

  ```
  event-budget-frontend/
  ├── public/
  ├── src/
  │   ├── api/            ← axios + per-resource API modules
  │   ├── components/     ← Layout, Navbar, Sidebar, ProtectedRoute, etc.
  │   ├── context/        ← AuthContext (login state, role checks)
  │   ├── pages/          ← Login, Register, Dashboard, Events, Expenses,
  │   │                     CreateExpense, Approvals, Reimbursements, AuditLogs
  │   ├── utils/          ← format helpers (currency, date, error msg)
  │   ├── App.jsx         ← React Router routes with role-guards
  │   ├── main.jsx        ← entry point
  │   └── index.css
  ├── .env.example
  ├── index.html
  ├── package.json
  └── vite.config.js
  ```

  ## Common Issues

  **"Network Error" / CORS**
  - Make sure the backend is running at `http://localhost:8080`.
  - Spring Boot `SecurityConfig` already enables CORS for `*`. If you customised it, add `http://localhost:5173` to allowed origins.

  **Login fails immediately**
  - Confirm the backend is up: `curl http://localhost:8080/api/auth/login -X POST -H "Content-Type: application/json" -d "{\"username\":\"admin\",\"password\":\"admin123\"}"`
  - Check the browser console / Network tab for the actual response.

  **npm install errors**
  - Delete `node_modules` and `package-lock.json`, then re-run `npm install`.

  **Port 5173 already in use**
  - Edit `vite.config.js` and change `server.port` to e.g. `5174`.
  