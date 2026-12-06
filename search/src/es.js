const { Client } = require('@elastic/elasticsearch');
const config = require('./config');

const client = new Client({ node: config.elasticsearchUrl });

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function ensureIndex() {
  const index = 'issues';
  const maxAttempts = 20;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      const exists = await client.indices.exists({ index });

      if (!exists) {
        await client.indices.create({
          index,
          mappings: {
            properties: {
              id: { type: 'keyword' },
              project_id: { type: 'keyword' },
              title: { type: 'text' },
              description: { type: 'text' },
              status: { type: 'keyword' },
              priority: { type: 'keyword' },
              assignee: { type: 'keyword' },
              created_at: { type: 'date' },
              updated_at: { type: 'date' },
            },
          },
        });
      }

      return;
    } catch (error) {
      if (attempt === maxAttempts - 1) {
        throw error;
      }

      await delay(2000);
    }
  }
}

module.exports = { client, ensureIndex };
