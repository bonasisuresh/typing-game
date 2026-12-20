const http = require('http');
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');
const config = require('./config/env');

const authRoutes = require('./routes/authRoutes');
const gameRoutes = require('./routes/gameRoutes');
const leaderboardRoutes = require('./routes/leaderboardRoutes');
const profileRoutes = require('./routes/profileRoutes');
const friendsRoutes = require('./routes/friendsRoutes');
const roomRoutes = require('./routes/roomRoutes');
const { initMultiplayerSocket } = require('./sockets/multiplayerSocket');

const app = express();
const server = http.createServer(app);

const allowedOrigins = (config.clientUrl || '')
  .split(',')
  .map((u) => u.trim().replace(/\/$/, ''))
  .filter(Boolean);

function corsOriginCheck(origin, callback) {
  if (!origin) return callback(null, true);
  const normalized = origin.replace(/\/$/, '');
  if (
    allowedOrigins.includes(normalized) ||
    normalized.endsWith('.vercel.app') ||
    normalized.endsWith('.onrender.com') ||
    normalized.startsWith('http://localhost:')
  ) {
    return callback(null, true);
  }
  return callback(null, false);
}

const io = new Server(server, {
  cors: {
    origin: corsOriginCheck,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

app.set('io', io);
initMultiplayerSocket(io);

app.use(
  cors({
    origin: corsOriginCheck,
    credentials: true,
  })
);
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Typing Battle Arena API' });
});

// REST API Routes
app.use('/api/auth', authRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/friends', friendsRoutes);
app.use('/api/rooms', roomRoutes);

// Serve built frontend in production (single-server deployment)
const frontendDistPath = path.resolve(__dirname, '../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) {
      return next();
    }
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

// Global error handler
app.use((err, req, res, next) => {
  console.error('[API Error]', err);
  const status = err.statusCode || 500;
  res.status(status).json({
    message: err.message || 'Internal server error',
  });
});

server.listen(config.port, () => {
  console.log(`Typing Battle Arena backend running on http://localhost:${config.port}`);
});
