require('dotenv').config();

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  console.error('JWT_SECRET is required');
  process.exit(1);
}

module.exports = {
  port: Number(process.env.PORT) || 3001,
  elasticsearchUrl: process.env.ELASTICSEARCH_URL || 'http://elasticsearch:9200',
  jwtSecret,
  cookieName: process.env.COOKIE_NAME || 'token',
};
