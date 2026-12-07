const express = require('express');
const cookieParser = require('cookie-parser');
const config = require('./config');
const healthRouter = require('./routes/health');
const { authRouter, usersRouter } = require('./routes/auth');
const projectsRouter = require('./routes/projects');
const issuesRouter = require('./routes/issues');

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use('/health', healthRouter);
app.use('/auth', authRouter);
app.use('/', usersRouter);
app.use('/projects', projectsRouter);
app.use('/issues', issuesRouter);
app.use((req, res) => res.status(404).json({ error: 'not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'internal error' });
});

app.listen(config.port, '0.0.0.0', () => {
  console.log(`backend listening on port ${config.port}`);
});
