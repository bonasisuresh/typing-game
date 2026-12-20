const jwt = require('jsonwebtoken');
const config = require('../config/env');
const userModel = require('../models/userModel');
const roomModel = require('../models/roomModel');
const { getRandomParagraph } = require('../utils/paragraphs');
const { calculateTypingMetrics } = require('../utils/scoring');
const { persistUserGameResult } = require('../controllers/gameController');

const MAX_PLAYERS = 8;
const activeRooms = new Map();

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

/**
 * Ranks players according to the exact winner rules:
 * 1. Finished players before unfinished players
 * 2. Finished players sorted by completionTime ascending; if within 0.25s, accuracy descending
 * 3. Unfinished players sorted by correctChars descending, then accuracy descending
 */
function rankPlayers(players) {
  return [...players].sort((a, b) => {
    if (a.finished && !b.finished) return -1;
    if (!a.finished && b.finished) return 1;

    if (a.finished && b.finished) {
      const timeDiff = Math.abs((a.completionTime || 0) - (b.completionTime || 0));
      if (timeDiff > 0.25) {
        return (a.completionTime || 0) - (b.completionTime || 0);
      }
      return (b.accuracy || 0) - (a.accuracy || 0);
    }

    if ((b.correctChars || 0) !== (a.correctChars || 0)) {
      return (b.correctChars || 0) - (a.correctChars || 0);
    }
    return (b.accuracy || 0) - (a.accuracy || 0);
  });
}

function serializeRoom(room) {
  return {
    roomCode: room.roomCode,
    hostId: room.hostId,
    status: room.status,
    gameSettings: room.gameSettings,
    paragraph: room.status === 'waiting' ? '' : room.paragraph,
    startedAt: room.startedAt || null,
    players: room.players.map((p) => ({
      userId: p.userId,
      username: p.username,
      profilePicture: p.profilePicture,
      level: p.level,
      isReady: p.isReady,
      isOnline: p.isOnline,
      progress: p.progress || 0,
      wpm: p.wpm || 0,
      accuracy: p.accuracy || 100,
      correctChars: p.correctChars || 0,
      incorrectChars: p.incorrectChars || 0,
      finished: Boolean(p.finished),
      completionTime: p.completionTime || null,
      score: p.score || 0,
    })),
    results: room.results || null,
  };
}

function clearRoomTimers(room) {
  if (room.countdownInterval) {
    clearInterval(room.countdownInterval);
    room.countdownInterval = null;
  }
  if (room.matchTimeout) {
    clearTimeout(room.matchTimeout);
    room.matchTimeout = null;
  }
}

async function finishMatch(io, roomCode) {
  const room = activeRooms.get(roomCode);
  if (!room || room.status === 'finished' || room.resultsPersisted) return;

  room.status = 'finished';
  room.resultsPersisted = true;
  clearRoomTimers(room);

  const ranked = rankPlayers(room.players);
  const totalPlayers = ranked.length;

  const finalResults = ranked.map((p, index) => {
    const isWin = index === 0 && (totalPlayers > 1 || p.finished);
    const elapsed = p.finished
      ? Math.max(1, p.completionTime || 1)
      : Math.max(1, room.gameSettings.duration || 60);

    const metrics = calculateTypingMetrics({
      correctChars: p.correctChars || 0,
      incorrectChars: p.incorrectChars || 0,
      elapsedSeconds: elapsed,
      difficulty: room.gameSettings.difficulty,
      isWin,
    });

    return {
      rank: index + 1,
      userId: p.userId,
      username: p.username,
      profilePicture: p.profilePicture,
      wpm: metrics.wpm,
      cpm: metrics.cpm,
      accuracy: metrics.accuracy,
      score: metrics.score,
      correctChars: p.correctChars || 0,
      incorrectChars: p.incorrectChars || 0,
      finished: Boolean(p.finished),
      completionTime: p.finished ? Number((p.completionTime || 0).toFixed(2)) : elapsed,
      isWin,
    };
  });

  room.results = finalResults;

  // Persist results to Supabase for every player
  await Promise.all(
    finalResults.map(async (r) => {
      try {
        await persistUserGameResult({
          userId: r.userId,
          gameMode: 'multiplayer',
          difficulty: room.gameSettings.difficulty,
          category: room.gameSettings.category,
          correctChars: r.correctChars,
          incorrectChars: r.incorrectChars,
          completionTime: r.completionTime,
          isWin: r.isWin,
          roomCode,
        });
      } catch (err) {
        console.error(`[Socket] Failed to persist multiplayer result for ${r.userId}:`, err.message);
      }
    })
  );

  try {
    await roomModel.updateRoom(roomCode, {
      status: 'finished',
      players: room.players,
    });
  } catch (err) {
    console.error('[Socket] Failed to update room status in Supabase:', err.message);
  }

  io.to(roomCode).emit('game:finished', {
    roomCode,
    results: finalResults,
    room: serializeRoom(room),
  });
}

function initMultiplayerSocket(io) {
  // Authenticate every socket connection via JWT
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error('Authentication required'));
      }
      const decoded = jwt.verify(token, config.jwtSecret);
      const user = await userModel.findById(decoded.userId);
      if (!user) {
        return next(new Error('User not found'));
      }
      socket.user = user;
      next();
    } catch {
      next(new Error('Invalid authentication token'));
    }
  });

  io.on('connection', (socket) => {
    const user = socket.user;
    // Personal channel for real-time friend invitations
    socket.join(`user:${user.id}`);

    socket.on('room:create', async (payload = {}, callback) => {
      try {
        const difficulty = ['easy', 'medium', 'hard'].includes(payload.difficulty)
          ? payload.difficulty
          : 'medium';
        const duration = [30, 60, 120].includes(Number(payload.duration))
          ? Number(payload.duration)
          : 60;
        const category = payload.category || 'Random';

        let roomCode = generateRoomCode();
        while (activeRooms.has(roomCode)) {
          roomCode = generateRoomCode();
        }

        const para = getRandomParagraph(category, difficulty);
        const hostPlayer = {
          userId: user.id,
          username: user.username,
          profilePicture: user.profile_picture,
          level: user.level || 1,
          socketId: socket.id,
          isReady: true,
          isOnline: true,
          progress: 0,
          wpm: 0,
          accuracy: 100,
          correctChars: 0,
          incorrectChars: 0,
          finished: false,
          completionTime: null,
          score: 0,
        };

        const room = {
          roomCode,
          hostId: user.id,
          status: 'waiting',
          gameSettings: { difficulty, duration, category },
          paragraph: para.text,
          players: [hostPlayer],
          startedAt: null,
          results: null,
          resultsPersisted: false,
          countdownInterval: null,
          matchTimeout: null,
        };

        activeRooms.set(roomCode, room);

        await roomModel.createRoom({
          roomCode,
          hostId: user.id,
          players: [hostPlayer],
          gameSettings: room.gameSettings,
          paragraph: room.paragraph,
        });

        socket.join(roomCode);
        const serialized = serializeRoom(room);
        if (callback) callback({ ok: true, room: serialized });
        io.to(roomCode).emit('room:updated', serialized);
      } catch (err) {
        if (callback) callback({ ok: false, message: err.message });
      }
    });

    socket.on('room:join', async ({ roomCode } = {}, callback) => {
      try {
        const code = String(roomCode || '').toUpperCase().trim();
        let room = activeRooms.get(code);

        // Restore from Supabase if server restarted
        if (!room) {
          const dbRoom = await roomModel.findByCode(code);
          if (!dbRoom) {
            return callback?.({ ok: false, message: 'Room not found. Please check the code.' });
          }
          room = {
            roomCode: dbRoom.room_code,
            hostId: dbRoom.host_id,
            status: dbRoom.status,
            gameSettings: dbRoom.game_settings,
            paragraph: dbRoom.paragraph,
            players: dbRoom.players || [],
            startedAt: null,
            results: null,
            resultsPersisted: false,
            countdownInterval: null,
            matchTimeout: null,
          };
          activeRooms.set(code, room);
        }

        const existingIndex = room.players.findIndex((p) => p.userId === user.id);

        if (existingIndex === -1) {
          if (room.status === 'playing' || room.status === 'countdown') {
            return callback?.({ ok: false, message: 'Match is already in progress.' });
          }
          if (room.players.length >= MAX_PLAYERS) {
            return callback?.({ ok: false, message: 'Room is full (max 8 players).' });
          }

          room.players.push({
            userId: user.id,
            username: user.username,
            profilePicture: user.profile_picture,
            level: user.level || 1,
            socketId: socket.id,
            isReady: false,
            isOnline: true,
            progress: 0,
            wpm: 0,
            accuracy: 100,
            correctChars: 0,
            incorrectChars: 0,
            finished: false,
            completionTime: null,
            score: 0,
          });
        } else {
          room.players[existingIndex].socketId = socket.id;
          room.players[existingIndex].isOnline = true;
        }

        socket.join(code);
        await roomModel.updateRoom(code, { players: room.players });

        const serialized = serializeRoom(room);
        callback?.({ ok: true, room: serialized });
        io.to(code).emit('room:updated', serialized);
      } catch (err) {
        callback?.({ ok: false, message: err.message });
      }
    });

    socket.on('room:toggle_ready', async ({ roomCode } = {}) => {
      const code = String(roomCode || '').toUpperCase().trim();
      const room = activeRooms.get(code);
      if (!room || room.status !== 'waiting') return;

      const player = room.players.find((p) => p.userId === user.id);
      if (!player) return;

      player.isReady = !player.isReady;
      io.to(code).emit('room:updated', serializeRoom(room));
    });

    socket.on('room:update_settings', async ({ roomCode, difficulty, duration, category } = {}) => {
      const code = String(roomCode || '').toUpperCase().trim();
      const room = activeRooms.get(code);
      if (!room || room.hostId !== user.id || room.status !== 'waiting') return;

      room.gameSettings = {
        difficulty: ['easy', 'medium', 'hard'].includes(difficulty)
          ? difficulty
          : room.gameSettings.difficulty,
        duration: [30, 60, 120].includes(Number(duration))
          ? Number(duration)
          : room.gameSettings.duration,
        category: category || room.gameSettings.category,
      };
      const para = getRandomParagraph(room.gameSettings.category, room.gameSettings.difficulty);
      room.paragraph = para.text;

      await roomModel.updateRoom(code, {
        game_settings: room.gameSettings,
        paragraph: room.paragraph,
      });

      io.to(code).emit('room:updated', serializeRoom(room));
    });

    socket.on('room:start_game', async ({ roomCode } = {}, callback) => {
      const code = String(roomCode || '').toUpperCase().trim();
      const room = activeRooms.get(code);
      if (!room) {
        return callback?.({ ok: false, message: 'Room not found.' });
      }
      if (room.hostId !== user.id) {
        return callback?.({ ok: false, message: 'Only the host can start the match.' });
      }
      if (room.status !== 'waiting') {
        return callback?.({ ok: false, message: 'Match has already started.' });
      }

      clearRoomTimers(room);
      room.status = 'countdown';
      room.results = null;
      room.resultsPersisted = false;

      // Reset all players' race stats
      room.players = room.players.map((p) => ({
        ...p,
        progress: 0,
        wpm: 0,
        accuracy: 100,
        correctChars: 0,
        incorrectChars: 0,
        finished: false,
        completionTime: null,
        score: 0,
      }));

      if (!room.paragraph) {
        room.paragraph = getRandomParagraph(
          room.gameSettings.category,
          room.gameSettings.difficulty
        ).text;
      }

      let count = 3;
      io.to(code).emit('game:countdown', { count, roomCode: code });

      room.countdownInterval = setInterval(async () => {
        count -= 1;
        if (count > 0) {
          io.to(code).emit('game:countdown', { count, roomCode: code });
        } else {
          clearInterval(room.countdownInterval);
          room.countdownInterval = null;

          room.status = 'playing';
          room.startedAt = Date.now();

          io.to(code).emit('game:countdown', { count: 0, label: 'GO!', roomCode: code });
          io.to(code).emit('game:started', {
            roomCode: code,
            paragraph: room.paragraph,
            duration: room.gameSettings.duration,
            startedAt: room.startedAt,
            room: serializeRoom(room),
          });

          // Server-controlled match timer
          room.matchTimeout = setTimeout(() => {
            finishMatch(io, code);
          }, room.gameSettings.duration * 1000 + 500);
        }
      }, 1000);

      callback?.({ ok: true });
    });

    socket.on('game:progress', ({ roomCode, typedText = '' } = {}) => {
      const code = String(roomCode || '').toUpperCase().trim();
      const room = activeRooms.get(code);
      if (!room || room.status !== 'playing') return;

      const player = room.players.find((p) => p.userId === user.id);
      if (!player || player.finished) return;

      const target = room.paragraph;
      const safeInput = String(typedText).slice(0, target.length);

      // Server-side validation of typed characters
      let correctChars = 0;
      let incorrectChars = 0;
      for (let i = 0; i < safeInput.length; i += 1) {
        if (safeInput[i] === target[i]) {
          correctChars += 1;
        } else {
          incorrectChars += 1;
        }
      }

      const elapsedSeconds = Math.max(1, (Date.now() - room.startedAt) / 1000);
      const metrics = calculateTypingMetrics({
        correctChars,
        incorrectChars,
        elapsedSeconds,
        difficulty: room.gameSettings.difficulty,
        isWin: false,
      });

      const progress = Math.min(100, Math.round((correctChars / target.length) * 100));
      const isCompleted = safeInput === target;

      player.correctChars = correctChars;
      player.incorrectChars = incorrectChars;
      player.wpm = metrics.wpm;
      player.accuracy = metrics.accuracy;
      player.score = metrics.score;
      player.progress = isCompleted ? 100 : progress;

      if (isCompleted) {
        player.finished = true;
        player.completionTime = Number(elapsedSeconds.toFixed(2));
      }

      const ranked = rankPlayers(room.players);
      io.to(code).emit('game:leaderboard_update', {
        roomCode: code,
        players: ranked.map((p, idx) => ({
          rank: idx + 1,
          userId: p.userId,
          username: p.username,
          profilePicture: p.profilePicture,
          progress: p.progress,
          wpm: p.wpm,
          accuracy: p.accuracy,
          finished: p.finished,
          completionTime: p.completionTime,
        })),
      });

      // Check if all online players have completed the paragraph
      const activePlayers = room.players.filter((p) => p.isOnline);
      if (activePlayers.length > 0 && activePlayers.every((p) => p.finished)) {
        finishMatch(io, code);
      }
    });

    socket.on('game:rematch', async ({ roomCode } = {}, callback) => {
      const code = String(roomCode || '').toUpperCase().trim();
      const room = activeRooms.get(code);
      if (!room) return callback?.({ ok: false, message: 'Room not found.' });
      if (room.hostId !== user.id) {
        return callback?.({ ok: false, message: 'Only the host can reset for a rematch.' });
      }

      clearRoomTimers(room);
      room.status = 'waiting';
      room.startedAt = null;
      room.results = null;
      room.resultsPersisted = false;
      room.paragraph = getRandomParagraph(
        room.gameSettings.category,
        room.gameSettings.difficulty
      ).text;

      room.players = room.players.map((p) => ({
        ...p,
        isReady: p.userId === room.hostId,
        progress: 0,
        wpm: 0,
        accuracy: 100,
        correctChars: 0,
        incorrectChars: 0,
        finished: false,
        completionTime: null,
        score: 0,
      }));

      await roomModel.updateRoom(code, {
        status: 'waiting',
        paragraph: room.paragraph,
        players: room.players,
      });

      const serialized = serializeRoom(room);
      io.to(code).emit('room:updated', serialized);
      io.to(code).emit('game:rematch_ready', serialized);
      callback?.({ ok: true, room: serialized });
    });

    async function handleLeave(code) {
      const room = activeRooms.get(code);
      if (!room) return;

      socket.leave(code);
      const idx = room.players.findIndex((p) => p.userId === user.id);
      if (idx === -1) return;

      if (room.status === 'waiting') {
        room.players.splice(idx, 1);
      } else {
        room.players[idx].isOnline = false;
      }

      // Transfer host if needed
      if (room.hostId === user.id && room.players.length > 0) {
        const nextHost = room.players.find((p) => p.isOnline) || room.players[0];
        room.hostId = nextHost.userId;
        nextHost.isReady = true;
      }

      if (room.players.length === 0 || room.players.every((p) => !p.isOnline)) {
        clearRoomTimers(room);
        activeRooms.delete(code);
      } else {
        await roomModel.updateRoom(code, {
          host_id: room.hostId,
          players: room.players,
        }).catch(() => {});
        io.to(code).emit('room:updated', serializeRoom(room));
      }
    }

    socket.on('room:leave', async ({ roomCode } = {}) => {
      if (roomCode) {
        await handleLeave(String(roomCode).toUpperCase().trim());
      }
    });

    socket.on('disconnect', async () => {
      for (const [code, room] of activeRooms.entries()) {
        if (room.players.some((p) => p.socketId === socket.id)) {
          await handleLeave(code);
        }
      }
    });
  });
}

module.exports = { initMultiplayerSocket };
