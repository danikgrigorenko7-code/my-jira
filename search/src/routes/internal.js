const express = require('express');
const { client } = require('../es');

const router = express.Router();

function statusCodeOf(error) {
  if (error && error.meta && typeof error.meta.statusCode === 'number') {
    return error.meta.statusCode;
  }

  if (error && typeof error.statusCode === 'number') {
    return error.statusCode;
  }

  return undefined;
}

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

router.delete('/index/:id', async (req, res) => {
  const { id } = req.params;

  if (typeof id !== 'string' || id.length === 0) {
    return res.status(422).json({ error: 'invalid id' });
  }

  try {
    await client.delete({
      index: 'issues',
      id,
    });

    return res.status(200).json({ ok: true });
  } catch (error) {
    if (statusCodeOf(error) === 404) {
      return res.status(404).json({ error: 'not found' });
    }

    console.error(error);
    return res.status(500).json({ error: 'index delete failed' });
  }
});

module.exports = router;
