const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const { pool, query } = require('../db');
const { indexIssue } = require('../searchClient');

const router = express.Router();

const ISSUE_COLUMNS =
  'id, project_id, title, description, status, priority, assignee, author_id, created_at, updated_at';
const ISSUE_SELECT = `
  SELECT issues.id,
         issues.project_id,
         issues.title,
         issues.description,
         issues.status,
         issues.priority,
         issues.assignee,
         issues.author_id,
         users.email AS author_email,
         issues.created_at,
         issues.updated_at
  FROM issues
  JOIN users ON issues.author_id = users.id
`;
const HISTORY_COLUMNS =
  'id, issue_id, field, old_value, new_value, changed_by, changed_at';
const PRIORITIES = ['low', 'medium', 'high', 'critical'];
const PATCHABLE_FIELDS = ['title', 'description', 'priority', 'assignee', 'status'];

router.use(requireAuth);

function isUuid(value) {
  return (
    typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
  );
}

function isValidTitle(title) {
  return typeof title === 'string' && title.trim().length > 0 && title.length <= 255;
}

function isValidDescription(description) {
  return (
    description === undefined ||
    description === null ||
    (typeof description === 'string' && description.length <= 5000)
  );
}

function isValidPriority(priority) {
  return PRIORITIES.includes(priority);
}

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

function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

async function userExists(email) {
  const result = await query('SELECT id FROM users WHERE email = $1', [email]);
  return result.rowCount > 0;
}

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { project_id, title, description, priority = 'medium', assignee } = req.body || {};

    if (!isUuid(project_id)) {
      return res.status(422).json({ error: 'invalid project_id' });
    }

    const project = await query('SELECT id FROM projects WHERE id = $1', [project_id]);

    if (project.rowCount === 0) {
      return res.status(422).json({ error: 'invalid project_id' });
    }

    if (!isValidTitle(title)) {
      return res.status(422).json({ error: 'invalid title' });
    }

    if (!isValidDescription(description)) {
      return res.status(422).json({ error: 'invalid description' });
    }

    if (!isValidPriority(priority)) {
      return res.status(422).json({ error: 'invalid priority' });
    }

    let assigneeValue = null;

    if (assignee !== undefined && assignee !== null) {
      if (typeof assignee !== 'string' || !(await userExists(assignee))) {
        return res.status(422).json({ error: 'assignee must be an existing user email' });
      }

      assigneeValue = assignee;
    }

    const client = await pool.connect();
    let issue;

    try {
      await client.query('BEGIN');

      const inserted = await client.query(
        `INSERT INTO issues (project_id, title, description, status, priority, assignee, author_id)
         VALUES ($1, $2, $3, 'todo', $4, $5, $6)
         RETURNING id`,
        [project_id, title, description ?? null, priority, assigneeValue, req.user.id]
      );

      const createdResult = await client.query(
        `${ISSUE_SELECT} WHERE issues.id = $1`,
        [inserted.rows[0].id]
      );

      issue = createdResult.rows[0];

      await client.query(
        'INSERT INTO issue_history (issue_id, field, old_value, new_value, changed_by) VALUES ($1, $2, $3, $4, $5)',
        [issue.id, 'created', null, null, req.user.id]
      );

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

    await indexIssue(issue);

    return res.status(201).json(issue);
  })
);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const conditions = [];
    const params = [];

    if (req.query.project_id !== undefined) {
      if (!isUuid(req.query.project_id)) {
        return res.status(422).json({ error: 'invalid project_id' });
      }

      params.push(req.query.project_id);
      conditions.push(`issues.project_id = $${params.length}`);
    }

    if (req.query.status !== undefined) {
      if (typeof req.query.status !== 'string') {
        return res.status(422).json({ error: 'invalid status' });
      }

      params.push(req.query.status);
      conditions.push(`issues.status = $${params.length}`);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const limit = Math.min(parsePositiveInteger(req.query.limit, 20), 100);
    const offset = parseOffset(req.query.offset);

    const totalResult = await query(`SELECT count(*)::int AS total FROM issues ${where}`, params);
    const itemsResult = await query(
      `${ISSUE_SELECT} ${where} ORDER BY issues.updated_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset]
    );

    return res.status(200).json({
      items: itemsResult.rows,
      total: totalResult.rows[0].total,
    });
  })
);

router.get(
  '/:id/history',
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!isUuid(id)) {
      return res.status(404).json({ error: 'issue not found' });
    }

    const issue = await query('SELECT id FROM issues WHERE id = $1', [id]);

    if (issue.rowCount === 0) {
      return res.status(404).json({ error: 'issue not found' });
    }

    const limit = Math.min(parsePositiveInteger(req.query.limit, 20), 100);
    const offset = parseOffset(req.query.offset);

    const totalResult = await query(
      'SELECT count(*)::int AS total FROM issue_history WHERE issue_id = $1',
      [id]
    );
    const itemsResult = await query(
      `SELECT ${HISTORY_COLUMNS} FROM issue_history WHERE issue_id = $1 ORDER BY changed_at DESC LIMIT $2 OFFSET $3`,
      [id, limit, offset]
    );

    return res.status(200).json({
      items: itemsResult.rows,
      total: totalResult.rows[0].total,
    });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!isUuid(id)) {
      return res.status(404).json({ error: 'issue not found' });
    }

    const issueResult = await query(`${ISSUE_SELECT} WHERE issues.id = $1`, [id]);

    if (issueResult.rowCount === 0) {
      return res.status(404).json({ error: 'issue not found' });
    }

    const historyResult = await query(
      `SELECT ${HISTORY_COLUMNS} FROM issue_history WHERE issue_id = $1 ORDER BY changed_at DESC LIMIT 20`,
      [id]
    );

    return res.status(200).json({
      ...issueResult.rows[0],
      history: historyResult.rows,
    });
  })
);

router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!isUuid(id)) {
      return res.status(404).json({ error: 'issue not found' });
    }

    const body = req.body || {};
    const fields = PATCHABLE_FIELDS.filter((field) =>
      Object.prototype.hasOwnProperty.call(body, field)
    );

    if (fields.length === 0) {
      return res.status(422).json({ error: 'no fields to update' });
    }

    if (fields.includes('title') && !isValidTitle(body.title)) {
      return res.status(422).json({ error: 'invalid title' });
    }

    if (fields.includes('description') && !isValidDescription(body.description)) {
      return res.status(422).json({ error: 'invalid description' });
    }

    if (fields.includes('priority') && !isValidPriority(body.priority)) {
      return res.status(422).json({ error: 'invalid priority' });
    }

    if (fields.includes('status') && typeof body.status !== 'string') {
      return res.status(422).json({ error: 'invalid status' });
    }

    let assigneeValue = null;

    if (fields.includes('assignee') && body.assignee !== null) {
      if (typeof body.assignee !== 'string' || !(await userExists(body.assignee))) {
        return res.status(422).json({ error: 'assignee must be an existing user email' });
      }

      assigneeValue = body.assignee;
    }

    const client = await pool.connect();
    let issue;

    try {
      await client.query('BEGIN');

      const currentResult = await client.query(
        `SELECT ${ISSUE_COLUMNS} FROM issues WHERE id = $1 FOR UPDATE`,
        [id]
      );

      if (currentResult.rowCount === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ error: 'issue not found' });
      }

      const current = currentResult.rows[0];

      if (fields.includes('status')) {
        if (body.status === current.status) {
          await client.query('ROLLBACK');
          return res.status(422).json({ error: 'status is unchanged' });
        }

        const transition = await client.query(
          'SELECT 1 FROM workflow_transitions WHERE from_status = $1 AND to_status = $2',
          [current.status, body.status]
        );

        if (transition.rowCount === 0) {
          await client.query('ROLLBACK');
          return res.status(409).json({ error: 'invalid status transition' });
        }
      }

      const setClauses = [];
      const values = [];
      const historyEntries = [];

      for (const field of fields) {
        const newValue = field === 'assignee' ? assigneeValue : body[field];
        values.push(newValue);
        setClauses.push(`${field} = $${values.length}`);
        historyEntries.push({ field, oldValue: current[field], newValue });
      }

      setClauses.push('updated_at = now()');
      values.push(id);

      const updated = await client.query(
        `UPDATE issues SET ${setClauses.join(', ')} WHERE id = $${values.length} RETURNING ${ISSUE_COLUMNS}`,
        values
      );

      for (const entry of historyEntries) {
        await client.query(
          'INSERT INTO issue_history (issue_id, field, old_value, new_value, changed_by) VALUES ($1, $2, $3, $4, $5)',
          [
            id,
            entry.field,
            entry.oldValue === null ? null : String(entry.oldValue),
            entry.newValue === null ? null : String(entry.newValue),
            req.user.id,
          ]
        );
      }

      issue = updated.rows[0];

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

    const issueResult = await query(`${ISSUE_SELECT} WHERE issues.id = $1`, [id]);
    issue = issueResult.rows[0];

    await indexIssue(issue);

    return res.status(200).json(issue);
  })
);

module.exports = router;
