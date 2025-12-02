const path = require('node:path');
const dotenv = require('dotenv');

const envPath = path.resolve(__dirname, '../.env');
dotenv.config({ path: envPath });

const number = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const config = {
  env: process.env.NODE_ENV || 'development',
  port: number(process.env.PORT, 4000),
  datasetDir: process.env.DATASET_DIR
    ? path.resolve(__dirname, process.env.DATASET_DIR)
    : null,
  db: {
    host: process.env.MYSQL_HOST || '127.0.0.1',
    port: number(process.env.MYSQL_PORT, 3306),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'hellodive',
    connectionLimit: number(process.env.MYSQL_POOL_SIZE, 10),
  },
};

module.exports = config;

