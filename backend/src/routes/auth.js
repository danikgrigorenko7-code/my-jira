const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { query } = require('../db');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();

function isValidEmail(email) {
  if (typeof email !== 'string' || email.length > 255) {
    return false;
  }

  const at = email.indexOf('@');

  if (at <= 0 || at !== email.lastIndexOf('@')) {
    return false;
  }

  const dot = email.indexOf('.', at + 1);
  return dot > at + 1 && dot < email.length - 1;
}

function isValidPassword(password) {
  return typeof password === 'string' && password.length >= 6 && /^[\x21-\x7E]+$/.test(password);
}

function issueToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, config.jwtSecret, { expiresIn: '24h' });
}

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    maxAge: config.cookieMaxAgeMs,
  };
}

function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};

    if (!isValidEmail(email)) {
      return res.status(422).json({ error: 'invalid email' });
    }

    if (!isValidPassword(password)) {
      return res.status(422).json({ error: 'invalid password' });
    }

    const existing = await query('SELECT id FROM users WHERE email = $1', [email]);

    if (existing.rowCount > 0) {
      return res.status(409).json({ error: 'email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    let user;

    try {
      const inserted = await query(
        'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
        [email, passwordHash]
      );
      user = inserted.rows[0];
    } catch (error) {
      if (error.code === '23505') {
        return res.status(409).json({ error: 'email already registered' });
      }
      throw error;
    }

    const token = issueToken(user);
    res.cookie(config.cookieName, token, cookieOptions());
    return res.status(201).json({ id: user.id, email: user.email });
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};

    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(401).json({ error: 'invalid credentials' });
    }

    const result = await query('SELECT id, email, password_hash FROM users WHERE email = $1', [email]);

    if (result.rowCount === 0) {
      return res.status(401).json({ error: 'invalid credentials' });
    }

    const user = result.rows[0];
    const matches = await bcrypt.compare(password, user.password_hash);

    if (!matches) {
      return res.status(401).json({ error: 'invalid credentials' });
    }

    const token = issueToken(user);
    res.cookie(config.cookieName, token, cookieOptions());
    return res.status(200).json({ id: user.id, email: user.email });
  })
);

router.post('/logout', (req, res) => {
  res.clearCookie(config.cookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
  });
  return res.status(204).end();
});

router.get('/me', requireAuth, (req, res) => {
  return res.status(200).json({ id: req.user.id, email: req.user.email });
});

const usersRouter = express.Router();

usersRouter.get(
  '/users',
  requireAuth,
  asyncHandler(async (req, res) => {
    const result = await query('SELECT id, email FROM users ORDER BY email ASC');
    return res.status(200).json(result.rows);
  })
);

module.exports = { authRouter: router, usersRouter };
