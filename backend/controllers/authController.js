const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const userModel = require('../models/userModel');

function signToken(userId) {
  return jwt.sign({ userId }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

function buildAvatarUrl(username) {
  return `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${encodeURIComponent(username)}`;
}

async function register(req, res, next) {
  try {
    const { username, password, email, profilePicture } = req.body;

    const cleanUsername = typeof username === 'string' ? username.trim() : '';
    if (cleanUsername.length < 2 || cleanUsername.length > 24) {
      return res.status(400).json({
        message: 'Username must be between 2 and 24 characters.',
      });
    }
    if (typeof password !== 'string' || password.length < 4) {
      return res.status(400).json({ message: 'Password must be at least 4 characters long.' });
    }

    const existingUsername = await userModel.findByUsername(cleanUsername);
    if (existingUsername) {
      return res.status(409).json({ message: 'This username is already taken.' });
    }

    const resolvedEmail =
      typeof email === 'string' && email.trim()
        ? email.trim().toLowerCase()
        : `${cleanUsername.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Date.now()}@arena.local`;

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await userModel.createUser({
      username: cleanUsername,
      email: resolvedEmail,
      passwordHash,
      profilePicture: profilePicture || buildAvatarUrl(cleanUsername),
    });

    const token = signToken(user.id);
    res.status(201).json({ token, user });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { identifier, email, username, password } = req.body;
    const loginKey = (identifier || username || email || '').trim();

    if (!loginKey || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }

    let userRecord = await userModel.findByUsername(loginKey);
    if (!userRecord && loginKey.includes('@')) {
      userRecord = await userModel.findByEmail(loginKey);
    }

    if (!userRecord) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    const isMatch = await bcrypt.compare(password, userRecord.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    const token = signToken(userRecord.id);
    const { password_hash, ...safeUser } = userRecord;
    res.json({ token, user: safeUser });
  } catch (err) {
    next(err);
  }
}

async function getMe(req, res) {
  res.json({ user: req.user });
}

module.exports = { register, login, getMe };
