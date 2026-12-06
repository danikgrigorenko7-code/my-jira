const express = require('express');
const cookieParser = require('cookie-parser');
const config = require('./config');
const { ensureIndex } = require('./es');
const healthRouter = require('./routes/health');
const internalRouter = require('./routes/internal');
const searchRouter = require('./routes/search');

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use('/health', healthRouter);
app.use('/internal', internalRouter);
app.use('/search', searchRouter);
app.use((req, res) => res.status(404).json({ error: 'not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'internal error' });
});

async function start() {
  try {
    await ensureIndex();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }

  app.listen(config.port, '::', () => {
    console.log(`search listening on port ${config.port}`);
  });
}

start();
