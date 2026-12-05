/* ============================================================
   AVIOR — Bootstrap de datos para el frontend
   GET /api/db  → todas las colecciones del Sistema Académico
   POST /api/db/reset → restaura los datos demo (solo admin)
   ============================================================ */

const express = require('express');
const pool = require('../db/pool');
const { requireAuth, requireRole } = require('../middleware/auth');
const { seedDatabase } = require('../db/seed');

const router = express.Router();

const COLECCIONES = [
  'usuarios',
  'cursos',
  'inscripciones',
  'notas',
  'tareas',
  'entregas',
  'anuncios',
  'registros_asistencia',
  'solicitudes_licencia',
  'asistencia',
];

// Las contraseñas nunca salen del servidor
const SIN_PASSWORD = 'id, nombre, email, rol, estado, carnet, especialidad, carrera, sede';

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const resultado = {};
    for (const coleccion of COLECCIONES) {
      const columnas = coleccion === 'usuarios' ? SIN_PASSWORD : '*';
      const { rows } = await pool.query(`SELECT ${columnas} FROM ${coleccion} ORDER BY id`);
      resultado[coleccion] = rows;
    }
    return res.json(resultado);
  } catch (err) {
    return next(err);
  }
});

router.post('/reset', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    await seedDatabase(pool);
    return res.json({ ok: true, mensaje: 'Datos demo restaurados. Vuelve a iniciar sesión.' });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
