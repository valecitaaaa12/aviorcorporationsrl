/* ============================================================
   AVIOR — Fábrica de routers CRUD protegidos por JWT
   ============================================================ */

const express = require('express');
const pool = require('../db/pool');
const { requireAuth, requireRole } = require('../middleware/auth');

/** Toma solo los campos permitidos del cuerpo de la petición. */
function pick(obj, fields) {
  const out = {};
  fields.forEach((campo) => {
    if (obj[campo] !== undefined) out[campo] = obj[campo];
  });
  return out;
}

/**
 * @param {object} opciones
 * @param {string} opciones.table     Tabla de PostgreSQL (valor fijo del código, nunca del usuario)
 * @param {string[]} opciones.fields  Campos editables
 * @param {string} [opciones.select]  Columnas devueltas (por defecto *)
 * @param {Function} [opciones.validate] (data, mode) => string[]
 * @param {Object} [opciones.roles]   { create: [], update: [], delete: [] }
 * @param {Object} [opciones.hooks]   { beforeCreate, beforeUpdate }
 */
function crudRouter({ table, fields, select = '*', validate, roles = {}, hooks = {} }) {
  const router = express.Router();
  router.use(requireAuth);

  const columnas = select;
  const roleFor = (operacion) =>
    roles[operacion] && roles[operacion].length
      ? requireRole(...roles[operacion])
      : (req, res, next) => next();

  // Listar
  router.get('/', async (req, res, next) => {
    try {
      const { rows } = await pool.query(`SELECT ${columnas} FROM ${table} ORDER BY id`);
      res.json(rows);
    } catch (err) {
      next(err);
    }
  });

  // Obtener uno
  router.get('/:id', async (req, res, next) => {
    try {
      const { rows } = await pool.query(`SELECT ${columnas} FROM ${table} WHERE id = $1`, [req.params.id]);
      if (!rows[0]) return res.status(404).json({ error: 'Registro no encontrado.' });
      return res.json(rows[0]);
    } catch (err) {
      return next(err);
    }
  });

  // Crear
  router.post('/', roleFor('create'), async (req, res, next) => {
    try {
      let data = pick(req.body || {}, fields);
      const errors = validate ? validate(data, 'create') : [];
      if (errors.length) return res.status(400).json({ error: errors[0], errors });
      if (hooks.beforeCreate) data = await hooks.beforeCreate(data, req);
      const keys = Object.keys(data);
      if (!keys.length) return res.status(400).json({ error: 'No se enviaron datos.' });
      const values = keys.map((k) => data[k]);
      const placeholders = keys.map((_, i) => `$${i + 1}`);
      const { rows } = await pool.query(
        `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING ${columnas}`,
        values
      );
      return res.status(201).json(rows[0]);
    } catch (err) {
      return next(err);
    }
  });

  // Actualizar
  router.put('/:id', roleFor('update'), async (req, res, next) => {
    try {
      let data = pick(req.body || {}, fields);
      const errors = validate ? validate(data, 'update') : [];
      if (errors.length) return res.status(400).json({ error: errors[0], errors });
      if (hooks.beforeUpdate) data = await hooks.beforeUpdate(data, req);
      const keys = Object.keys(data);
      if (!keys.length) return res.status(400).json({ error: 'No hay campos para actualizar.' });
      const values = keys.map((k) => data[k]);
      const sets = keys.map((k, i) => `${k} = $${i + 1}`);
      values.push(req.params.id);
      const { rows } = await pool.query(
        `UPDATE ${table} SET ${sets.join(', ')} WHERE id = $${values.length} RETURNING ${columnas}`,
        values
      );
      if (!rows[0]) return res.status(404).json({ error: 'Registro no encontrado.' });
      return res.json(rows[0]);
    } catch (err) {
      return next(err);
    }
  });

  // Eliminar
  router.delete('/:id', roleFor('delete'), async (req, res, next) => {
    try {
      const { rows } = await pool.query(`DELETE FROM ${table} WHERE id = $1 RETURNING id`, [req.params.id]);
      if (!rows[0]) return res.status(404).json({ error: 'Registro no encontrado.' });
      return res.status(204).end();
    } catch (err) {
      return next(err);
    }
  });

  return router;
}

module.exports = { crudRouter, pick };
