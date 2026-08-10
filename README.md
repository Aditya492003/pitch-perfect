# Turfplayer / Pitch Perfect

A full-stack turf booking platform for players, turf owners, and team managers.

## Overview

Turfplayer is built to let:
- Players browse and book sports turfs with date/time slot selection.
- Owners list and manage turf venues, upload images, and view bookings.
- Managers create teams, recruit players, log matches, and track player stats.
- Clerk handle authentication, role onboarding, and secure API access.
- Stripe process checkout payments for turf bookings.

## 🚀 Tech Stack

- Frontend: React 19, TypeScript, Vite, Tailwind CSS
- Backend: Node.js, Express 5, Mongoose, Clerk SDK, Stripe, multer
- Database: MongoDB (via `MONGODB_URI`)
- Authentication: Clerk
- Payments: Stripe Checkout

## Repository Structure

- `/backend`
  - Express API server
  - Mongoose models
  - `backend/package.json`
- `/api`
  - Vercel-compatible serverless entrypoint forwarding to `backend/index.js`
- `/src`
  - Primary frontend application
- `/frontend`
  - Duplicate frontend copy with the same React/Vite configuration
- `/public`
  - Static frontend assets

> The main frontend application is available at the repository root under `/src`. The `/frontend` folder contains a mirrored copy and can be used if you prefer separate installation there.

## Key Features

- Role-based onboarding: `player`, `owner`, `manager`
- Venue listing, image upload, and turf metadata
- Player booking workflow with Stripe checkout
- Owner dashboard for venue analytics and recent bookings
- Manager dashboard for squad management, match logging, and event tracking
- Clerk-secured protected routes and role guards
- File upload support using `multer`
- Backend route handling for bookings, teams, matches, and stats

## Backend Models

- `User`
  - Clerk user ID, email, name, role, position, bio
- `Venue`
  - Turf name, location, sports, price, ownerId, amenities, description
- `Booking`
  - turfId, userId, date, timeSlot, status, price
- `Team`
  - managerId, team name
- `TeamMember`
  - teamId, userId, joinedAt
- `Match`
  - teamId, opponent, result, date, score
- `MatchEvent`
  - matchId, playerId, eventType, minute

## Important API Endpoints

### Public
- `GET /api/venues`
- `GET /api/venues/:id`

### Owner
- `GET /api/venues/owner`
- `POST /api/venues`
- `GET /api/bookings/owner`

### Player
- `POST /api/bookings`
- `GET /api/bookings/player`
- `GET /api/stats/player`

### Manager
- `GET /api/teams/squad`
- `GET /api/users/search?q=`
- `POST /api/teams/add-player`
- `POST /api/teams/remove-player`
- `GET /api/matches`
- `POST /api/matches`
- `POST /api/matches/events`

### Shared / Utility
- `POST /api/user/role`
- `POST /api/upload`
- `POST /api/create-checkout-session`
- `GET /api/protected`

## Environment Variables

### Frontend

Create a `.env` file in the project root with:

```env
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
VITE_BACKEND_URL=http://localhost:5000
```

### Backend

Create `backend/.env` with:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CLERK_SECRET_KEY=your_clerk_secret_key
STRIPE_SECRET_KEY=your_stripe_secret_key
FRONTEND_URL=http://localhost:5173
```

## Setup and Local Development

### 1. Install dependencies

```bash
npm install
cd backend
npm install
```

If you prefer working inside `/frontend` instead of root, also run:

```bash
cd ../frontend
npm install
```

### 2. Start the backend

```bash
cd backend
npm run dev
```

### 3. Start the frontend

From the root project folder:

```bash
npm run dev
```

If you are using `/frontend` instead, run:

```bash
cd frontend
npm run dev
```

### 4. Open the app

Visit `http://localhost:5173`

## Notes and Development Details

- The frontend uses `VITE_BACKEND_URL` to target the backend API.
- The backend serves static uploads under `/uploads`.
- Role-based routes are enforced with the `RoleGuard` component.
- Checkout sessions are created with Stripe in `backend/index.js` using the configured secret key.
- The onboarding flow saves role metadata to Clerk and persists user metadata in MongoDB.

## Running Production Builds

### Frontend

```bash
npm run build
```

### Backend

```bash
cd backend
npm start
```

## Troubleshooting

- Ensure `MONGODB_URI` is valid and reachable.
- Ensure Clerk publishable and secret keys match your Clerk project.
- Confirm Stripe keys are correct for the selected environment.
- If the frontend cannot reach the backend, set `VITE_BACKEND_URL` explicitly.

## License

This repository does not currently specify a license.
