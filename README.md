# Finance Data Processing and Access Control Backend

## Overview

This is a complete full-stack Finance Dashboard application designed to evaluate backend API design, data modeling, role-based access control (RBAC), and analytics delivery.

### 🏛 Architecture
- **Backend**: Node.js + Express + TypeScript + Sequelize + SQLite
- **Frontend**: React + Vite + TypeScript + Tailwind CSS (v4) + Zustand + Recharts

The application is split into two directories: structure: `backend` and `frontend`.

## Features
- **User Authentication**: JWT-based login and session handling.
- **RBAC**: 
  - `VIEWER`: Can login but has a restricted dashboard.
  - `ANALYST`: Can view dashboard metrics, charts, and read transaction records.
  - `ADMIN`: Full access (CRUD records, manage users' roles & status).
- **Records Management**: Create, Read, Update, Delete with basic search and pagination structure.
- **Dashboard Summary**: REST API for aggregation (Total Income, Total Expense, Net Balance, Categorical distributions with pie & bar charts, Recent transactions).
- **Clean UI**: Tailwind styled dashboard with cards, data tables, intuitive modals, and Toast notifications.

## Requirements & Setup

This application has been developed to be purely plug-and-play. It uses SQLite for the database, so there is no need to set up Docker containers or manual Postgres databases. 

### Recommended Setup

Open 2 terminal windows and execute the following.

#### 1. Backend

```bash
cd backend
npm install
npm run seed  # Auto-generates default schema, users and dummy records
npm run dev
```

The backend server will run on **http://localhost:5000**.

#### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend will be accessible via Vite (usually **http://localhost:5173**).

## Test Accounts

The seed script generated three predefined users. Use the following to test RBAC roles logic:

| Role      | Email                  | Password     | Capabilities                               |
|-----------|------------------------|--------------|--------------------------------------------|
| Admin     | `admin@system.com`     | `admin123`   | Full System Access, Manage Users & Records |
| Analyst   | `analyst@system.com`   | `analyst123` | Can read dashboard, charts, records table  |
| Viewer    | `viewer@system.com`    | `viewer123`  | Locked out of metrics and records          |

## Design Decisions

1. **Database & ORM**: We utilized Sequelize with SQLite to meet the "simplicity" aspect of the requirement. 
2. **Access Control**: Middlewares (`authMiddleware` and `roleMiddleware`) enforce authorization robustly at the endpoint level before accessing Controllers.
3. **Validation logic**: `Zod` provides runtime validation in controllers ensuring integrity on payload insertions.
4. **State Management**: `zustand` holds the central Auth token logic preventing the need to rely on prop-drilling or overly-complex Redux stores.
