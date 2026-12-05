/* ============================================================
   AVIOR — Migración: crea las tablas si no existen
   ============================================================ */

const fs = require('fs');
const path = require('path');
const pool = require('./pool');

async function migrate(db = pool) {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await db.query(sql);
  return true;
}

async function estaVacia(db = pool) {
  const { rows } = await db.query('SELECT COUNT(*)::int AS total FROM usuarios');
  return rows[0].total === 0;
}

module.exports = { migrate, estaVacia };
