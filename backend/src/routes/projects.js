const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const { query } = require('../db');

const router = express.Router();

router.use(requireAuth);

function isValidKey(key) {
  return typeof key === 'string' && /^[A-Z0-9]{2,10}$/.test(key);
}

function isValidName(name) {
  return typeof name === 'string' && name.trim().length > 0 && name.length <= 255;
}

function isValidDescription(description) {
  return (
    description === undefined ||
    description === null ||
    (typeof description === 'string' && description.length <= 2000)
  );
}

function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { key, name, description } = req.body || {};

    if (!isValidKey(key)) {
      return res.status(422).json({ error: 'invalid project key' });
    }

    if (!isValidName(name)) {
      return res.status(422).json({ error: 'invalid project name' });
    }

    if (!isValidDescription(description)) {
      return res.status(422).json({ error: 'invalid description' });
    }

    const existing = await query('SELECT id FROM projects WHERE key = $1', [key]);

    if (existing.rowCount > 0) {
      return res.status(409).json({ error: 'project key already exists' });
    }

    try {
      const inserted = await query(
        'INSERT INTO projects (key, name, description, owner_id) VALUES ($1, $2, $3, $4) RETURNING id, key, name, description, owner_id, created_at',
        [key, name, description ?? null, req.user.id]
      );

      return res.status(201).json(inserted.rows[0]);
    } catch (error) {
      if (error.code === '23505') {
        return res.status(409).json({ error: 'project key already exists' });
      }
      throw error;
    }
  })
);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const result = await query(
      'SELECT id, key, name, description, owner_id, created_at FROM projects ORDER BY created_at ASC'
    );

    return res.status(200).json(result.rows);
  })
);

module.exports = router;
