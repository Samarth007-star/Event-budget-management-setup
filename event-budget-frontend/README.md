# Event Budget Management System — React Frontend

  A complete React.js frontend for the Spring Boot Event Budget Management System backend.

  ## Tech Stack
  - **React 18** + **Vite 5**
  - **React Router v6** for routing
  - **Axios** for HTTP with JWT interceptor
  - **React Bootstrap 5** + **Bootstrap Icons** for UI
  - **React Toastify** for notifications

  ## Features

  ### Authentication
  - Login / Register pages
  - JWT stored in localStorage
  - Auto-redirect to login on 401
  - Demo account quick-fill buttons

  ### Dashboard
  - KPI cards: events, expenses, pending approvals, reimbursements
  - Total approved spending
  - Recent events list

  ### Events (ADMIN/MANAGER can create/delete)
  - List, create, view detailed page
  - Per-category budget allocation with progress bars
  - Overall budget usage progress
  - "LOCKED" badge when budget is exceeded

  ### Expenses
  - Submit with optional receipt file upload (image/PDF, 10 MB max)
  - View own / all expenses
  - Status, approval level, link to receipt

  ### Approvals
  - Pending approval queue filtered by your role
  - Approve/Reject with comments modal

  ### Reimbursements
  - Request against APPROVED expenses
  - ADMIN can mark PAID or REJECTED

  ### Audit Logs (ADMIN only)
  - Full activity log with filter by user/action/entity

  ## Quick Start

  ```bash
  npm install
  npm run dev
  ```

  Then open **http://localhost:5173**

  The Spring Boot backend must be running at **http://localhost:8080**.

  ## Demo Accounts (auto-seeded by backend)
  | Role | Username | Password |
  |------|----------|----------|
  | Admin | admin | admin123 |
  | Manager | manager | manager123 |
  | Coordinator | coordinator | coord123 |

  See `SETUP.md` for full setup instructions.
  