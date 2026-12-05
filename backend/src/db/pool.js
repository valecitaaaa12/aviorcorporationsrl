/* ============================================================
   AVIOR — Pool de conexiones PostgreSQL
   ============================================================ */

require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5433/avior',
  max: Number(process.env.PG_POOL_MAX || 10),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  console.error('Error inesperado en PostgreSQL:', err.message);
});

module.exports = pool;
