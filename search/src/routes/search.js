const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const { client } = require('../es');

const router = express.Router();

const STATUSES = ['todo', 'in_progress', 'review', 'done'];

function parsePositiveInteger(value, fallback) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function parseOffset(value) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    return 0;
  }

  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : 0;
}

router.get('/', requireAuth, async (req, res) => {
  const { q, status } = req.query;

  if (typeof q !== 'string' || q.trim().length === 0) {
    return res.status(422).json({ error: 'missing query' });
  }

  if (q.length > 200) {
    return res.status(422).json({ error: 'query too long' });
  }

  if (status !== undefined && (typeof status !== 'string' || !STATUSES.includes(status))) {
    return res.status(422).json({ error: 'invalid status' });
  }

  const limit = Math.min(parsePositiveInteger(req.query.limit, 20), 100);
  const offset = parseOffset(req.query.offset);
  const filter = status === undefined ? [] : [{ term: { status } }];

  try {
    const result = await client.search({
      index: 'issues',
      from: offset,
      size: limit,
      query: {
        bool: {
          must: [
            {
              multi_match: {
                query: q.trim(),
                fields: ['title^2', 'description', 'assignee'],
              },
            },
          ],
          filter,
          must_not: [
            {
              exists: {
                field: 'deleted_at',
              },
            },
          ],
        },
      },
    });

    const items = result.hits.hits.map((hit) => ({
      id: hit._source.id,
      project_id: hit._source.project_id,
      title: hit._source.title,
      status: hit._source.status,
      assignee: hit._source.assignee,
      result_url: hit._source.result_url,
      result_comment: hit._source.result_comment,
      score: hit._score,
    }));

    return res.status(200).json({
      items,
      total: result.hits.total.value,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'search failed' });
  }
});

module.exports = router;
