const SEARCH_URL = process.env.SEARCH_URL || 'http://search:3001';

async function indexIssue(issue) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2000);

  try {
    const response = await fetch(`${SEARCH_URL}/internal/index`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(issue),
      signal: controller.signal,
    });

    if (!response.ok) {
      console.warn('search index failed', issue.id);
    }
  } catch (error) {
    console.warn('search index failed', issue.id);
  } finally {
    clearTimeout(timer);
  }
}

async function deleteIssueIndex(id) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2000);

  try {
    const response = await fetch(`${SEARCH_URL}/internal/index/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      signal: controller.signal,
    });

    if (!response.ok && response.status !== 404) {
      console.warn('search delete failed', id);
    }
  } catch (error) {
    console.warn('search delete failed', id);
  } finally {
    clearTimeout(timer);
  }
}

module.exports = { indexIssue, deleteIssueIndex };
