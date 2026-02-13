# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Recolour Ticket System — a full-stack app for managing product recolouring requests. Operators create tickets with colour/pattern specs, send them to external partners, and managers review and approve completed work.

## Tech Stack

- **Frontend:** Vue 3 (Composition API, `<script setup>`), Vue Router 4, Pinia, Vite, TypeScript
- **Backend:** Node.js, Express 4, TypeScript, tsx (dev runner)
- **Data:** In-memory store (`server/data/store.ts`) with seed data — no external database. Resets on server restart.
- **Shared types:** `shared/types.ts` used by both client and server

## Commands

```bash
# Install (root + client)
npm install && cd client && npm install && cd ..

# Dev (runs both client:5173 + server:3001 concurrently)
npm run dev

# Individual dev servers
npm run dev:client    # Vite on :5173
npm run dev:server    # Express on :3001

# Production build (client bundle served by Express)
npm run build
```

No test framework is configured.

## Architecture

### Client (`client/src/`)
- `router/index.ts` — 6 routes: Dashboard, TicketQueue, TicketDetail, CreateTicket, Approved, Partners
- `stores/` — Pinia stores: `auth.ts` (user/role simulation), `tickets.ts` (API calls), `toast.ts` (notifications)
- `views/` — Page components per route
- `components/` — Reusable: AppSidebar, StatusBadge, PriorityBadge, ToastContainer, ImageLightbox
- `assets/main.css` — Custom CSS design system (Inter font, indigo/purple accents)

### Server (`server/`)
- `index.ts` — Express entry point on port 3001, middleware extracts `X-User-Id`/`X-User-Role` headers onto `req`
- `routes/` — Modular route files: tickets, dashboard, partners, approved, users, images
- `data/store.ts` — Central in-memory store with seed data (3 partners, 3 users, 4 tickets)
- `data/Ticket 1-4/` — Mock ticket images (JPGs) and descriptions

### Client-Server Communication
- Vite dev proxy routes `/api/*` to `localhost:3001`
- Auth is simulated via `X-User-Id` and `X-User-Role` request headers (no JWT/sessions)
- Client sends headers via `authStore.authHeaders()` on every fetch call
- In production, Express serves the built SPA from `client/dist`

## Data Model

Key types from `shared/types.ts`:
- `TicketStatus`: Pending → Sent → In Progress → Completed → Approved/Rejected
- `UserRole`: 'operator' | 'manager'
- `Priority`: Low | Medium | High
- `PartnerStatus`: received | in_progress | delivered | rejected | null

## API Conventions

All endpoints under `/api/`. Key ticket workflow actions:
- `POST /api/tickets/:id/send` — Send to partner
- `POST /api/tickets/:id/simulate-progress` / `simulate-complete` — Simulate partner work
- `POST /api/tickets/:id/approve` — Manager approval
- `POST /api/tickets/:id/reject` — Manager rejection with reason

## Conventions

- Vue components use `<script setup>` Composition API
- API calls use native `fetch` with auth headers from Pinia store
- Routes are modular in `server/routes/` by resource
- TypeScript strict mode enabled on both client and server
