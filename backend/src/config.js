require('dotenv').config();

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  console.error('JWT_SECRET is required');
  process.exit(1);
}

module.exports = {
  port: Number(process.env.PORT) || 3000,
  db: {
    host: process.env.POSTGRES_HOST || 'postgres',
    port: Number(process.env.POSTGRES_PORT) || 5432,
    user: process.env.POSTGRES_USER || 'myjira',
    password: process.env.POSTGRES_PASSWORD || 'change_me',
    database: process.env.POSTGRES_DB || 'myjira',
  },
  jwtSecret,
  cookieName: process.env.COOKIE_NAME || 'token',
  cookieMaxAgeMs: 24 * 60 * 60 * 1000,
};
