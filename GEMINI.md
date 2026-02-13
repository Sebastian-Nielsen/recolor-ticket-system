# GEMINI.md - Recolour Ticket System

## Project Overview
The **Recolour Ticket System** is a full-stack application designed to manage product recolouring requests. It allows operators to create tickets with specific colour and pattern requirements, send them to external partners, and enables managers to review and approve the final work.

### Tech Stack
- **Frontend:** Vue 3 (Composition API, `<script setup>`), Pinia (State Management), Vue Router 4, Vite.
- **Backend:** Node.js with Express.
- **Data Store:** In-memory store (volatile, resets on server restart) seeded with mock data.
- **Styling:** Custom CSS design system located in `client/src/assets/main.css`.

### Architecture
- **Monorepo Structure:** Separate `client/` and `server/` directories.
- **Client:** A modern SPA that communicates with the backend via a REST API. It uses Vite's proxy feature to route `/api` requests to the Express server during development.
- **Server:** A modular Express app. Routes are partitioned by resource (tickets, partners, dashboard, etc.). Mock data is managed in `server/data/store.js`.
- **Auth Simulation:** Role-based access control (Operator vs. Manager) is simulated using custom headers (`X-User-Id`, `X-User-Role`) sent by the client based on the active user in the `auth` Pinia store.

---

## Building and Running

### Prerequisites
- Node.js (v16+ recommended)
- npm

### Installation
1.  **Root & Backend:** `npm install`
2.  **Frontend:** `cd client && npm install`

### Development
Run both the frontend and backend concurrently from the root directory:
```bash
npm run dev
```
- **Frontend:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:3001](http://localhost:3001)

### Production Build
```bash
npm run build
```
The backend is configured to serve the static files from `client/dist` if they exist.

---

## Development Conventions

### Frontend (Vue 3)
- **State Management:** Use Pinia stores in `client/src/stores/`.
    - `auth.js`: Manages the current user and simulation of roles.
    - `tickets.js`: Handles all ticket-related API interactions.
    - `toast.js`: Manages global notification toasts.
- **Components:** Functional components using `<script setup>`.
- **API Calls:** Use the `fetch` API. Headers should be retrieved from `authStore.authHeaders()` to ensure the simulated user context is passed to the backend.
- **Routing:** Defined in `client/src/router/index.js`.

### Backend (Express)
- **Routing:** Keep routes modular in `server/routes/`.
- **Data Access:** All data operations should go through the central store in `server/data/store.js`.
- **Middleware:** The server uses a custom middleware in `server/index.js` to extract user context from headers and attach it to the `req` object (`req.userId`, `req.userRole`).

### Testing
- No automated testing framework is currently configured. Manual verification via the UI is the primary method.

### Contribution
- When adding new features, ensure they respect the role-based views (e.g., hiding Manager-only actions from Operators).
- Update the mock data in `server/data/store.js` if new fields are added to the ticket schema.
