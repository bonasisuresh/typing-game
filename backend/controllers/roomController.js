const roomModel = require('../models/roomModel');

async function validateRoom(req, res, next) {
  try {
    const { roomCode } = req.params;
    const room = await roomModel.findByCode(roomCode);
    if (!room) {
      return res.status(404).json({ message: 'Room not found. Please check the room code.' });
    }
    if (room.status === 'playing' || room.status === 'countdown') {
      return res.status(400).json({ message: 'Match has already started in this room.' });
    }
    if ((room.players || []).length >= 8) {
      return res.status(400).json({ message: 'Room is full (max 8 players).' });
    }
    res.json({ room });
  } catch (err) {
    next(err);
  }
}

module.exports = { validateRoom };
