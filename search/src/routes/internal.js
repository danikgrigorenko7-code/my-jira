const express = require('express');
const { client } = require('../es');

const router = express.Router();

router.post('/index', async (req, res) => {
  const body = req.body;

  if (!body || typeof body !== 'object' || Array.isArray(body) || typeof body.id !== 'string' || body.id.length === 0) {
    return res.status(422).json({ error: 'invalid id' });
  }

  console.log('POST /internal/index', body.id);

  try {
    await client.index({
      index: 'issues',
      id: body.id,
      document: body,
      refresh: 'wait_for',
    });

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'index failed' });
  }
});

module.exports = router;
