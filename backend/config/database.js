const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'feedback_db',
  password: 'Userword',
  port: 5432,
});

module.exports = pool;