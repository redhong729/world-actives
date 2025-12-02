const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const config = require('./config');
const diveSitesRouter = require('./routes/diveSites');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(morgan(config.env === 'production' ? 'combined' : 'dev'));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', env: config.env });
});

app.use('/api/dive-sites', diveSitesRouter);

app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`Backend service listening on port ${config.port}`);
});

module.exports = app;

