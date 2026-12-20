# Typing Battle Arena

A full-stack, real-time multiplayer typing competition web application built with **React**, **Tailwind CSS**, **Node.js**, **Express**, **Socket.IO**, and **Supabase**.

## Features

- **Normal Mode (Solo Practice)**: Choose Easy / Medium / Hard difficulty, 30s / 60s / 120s durations, and 6 paragraph categories with live WPM, CPM, Accuracy %, Score, and green/red character highlighting.
- **Multiplayer Mode (Real-Time Battles)**: Create private rooms with 6-character codes, share invite links, invite friends in real time, ready up in the waiting room, race after a synchronized `3, 2, 1, GO!` countdown, and view live progress bars & podium results.
- **Global Leaderboard**: Filter by Daily, Weekly, Monthly, and All-Time rankings.
- **User Profiles & Gamification**: XP, Levels, 8 unlockable Achievements, game history, and profile customization.
- **Security & Validation**: JWT authentication, server-side character validation, server-controlled race timers, tie-breaking rules, and duplicate-submission protection.

## Project Structure

```text
typing game/
├── backend/
│   ├── config/         # Environment & Supabase client
│   ├── controllers/    # Auth, Game, Leaderboard, Profile, Friends, Room
│   ├── middleware/     # JWT auth & input validation
│   ├── models/         # Supabase data access layer
│   ├── routes/         # Express REST API routes
│   ├── sockets/        # Socket.IO real-time multiplayer engine
│   ├── utils/          # Paragraphs, scoring, and achievements
│   └── server.js
├── frontend/
│   └── src/
│       ├── components/ # Navbar, TypingBox, CountdownOverlay, Badges
│       ├── context/    # AuthContext, SocketContext, ToastContext
│       ├── hooks/      # useTypingEngine
│       ├── pages/      # Home, Auth, Solo, Multiplayer, Leaderboard, Profile
│       ├── services/   # Axios API client, Socket.IO client, fallback paragraphs
│       └── styles/     # Tailwind & custom dark neon theme
└── supabase/
    └── schema.sql      # PostgreSQL schema for Supabase
```

## Setup Instructions

### 1. Supabase Database Setup
1. Create a project on [Supabase](https://supabase.com/).
2. Open **SQL Editor** in your Supabase dashboard and run the contents of `supabase/schema.sql`.
3. Copy your **Project URL** and **Service Role Key** from **Project Settings -> API**.

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env` and set:
```env
PORT=5000
CLIENT_URL=http://localhost:5173
JWT_SECRET=your_strong_random_secret
JWT_EXPIRES_IN=7d
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```
Start the backend:
```bash
npm run dev
```

### 3. Run Both Backend & Frontend Together (One Command)
From the project root directory:
```bash
npm install
npm run dev
```

Or run them separately:
```bash
# Terminal 1 (Backend)
cd backend
npm install
npm run dev

# Terminal 2 (Frontend)
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173` in your browser!
