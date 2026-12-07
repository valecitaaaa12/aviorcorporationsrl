/* ============================================================
   AVIOR — Preinscripción pública (sin autenticación)
   POST /api/preinscripcion  → guarda en BD y notifica por WhatsApp
   ============================================================ */
const express = require('express');
const pool = require('../db/pool');
const router = express.Router();

/* Teléfonos de cada sede para notificación WhatsApp */
const WHATSAPP_SEDES = {
  'La Paz':      '59177218002',
  'Cochabamba':  '59177218909',
  'Tarija':      '59175145330',
  'Sucre':       '59169322199',
};

/* Validación simple */
function validar({ nombre, email, carrera, sede, hp }) {
  const errores = [];
  if (!nombre || nombre.trim().length < 2)  errores.push('El nombre es obligatorio.');
  if (!email  || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errores.push('Correo electrónico inválido.');
  if (!carrera || carrera.trim() === '')     errores.push('Selecciona una carrera.');
  if (!sede    || sede.trim() === '')        errores.push('Selecciona una sede.');
  if (hp && hp.trim() !== '')               errores.push('Solicitud rechazada (spam).');
  return errores;
}

router.post('/', async (req, res, next) => {
  try {
    const { nombre, telefono, email, carrera, sede, mensaje, hp, consentimiento } = req.body || {};

    /* Honeypot anti-spam */
    if (hp && hp.trim() !== '') {
      return res.status(400).json({ error: 'Solicitud rechazada.' });
    }
    /* Consentimiento obligatorio */
    if (!consentimiento) {
      return res.status(400).json({ error: 'Debes aceptar el tratamiento de datos.' });
    }

    const errores = validar({ nombre, email, carrera, sede, hp });
    if (errores.length) return res.status(400).json({ error: errores[0], errores });

    /* Guardar en PostgreSQL */
    const { rows } = await pool.query(
      `INSERT INTO preinscripciones (nombre, telefono, email, carrera, sede, mensaje)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, nombre, email, sede, creado_en`,
      [nombre.trim(), telefono?.trim() || null, email.trim().toLowerCase(),
       carrera.trim(), sede.trim(), mensaje?.trim() || null]
    );
    const registro = rows[0];

    /* Enlace WhatsApp al encargado de la sede */
    const tel = WHATSAPP_SEDES[sede] || WHATSAPP_SEDES['La Paz'];
    const msgWA = encodeURIComponent(
      `✈ Nueva preinscripción AVIOR\n` +
      `Nombre: ${nombre}\n` +
      `Carrera: ${carrera}\n` +
      `Sede: ${sede}\n` +
      `Tel: ${telefono || '—'}\n` +
      `Email: ${email}`
    );
    const whatsappUrl = `https://wa.me/${tel}?text=${msgWA}`;

    return res.status(201).json({
      ok: true,
      id: registro.id,
      mensaje: '¡Preinscripción recibida! Un asesor de AVIOR te contactará pronto.',
      whatsappUrl,
    });
  } catch (err) {
    return next(err);
  }
});

/* GET — Solo admin puede ver preinscripciones */
const { requireAuth, requireRole } = require('../middleware/auth');
router.get('/', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM preinscripciones ORDER BY creado_en DESC'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

/* PATCH — Cambiar estado */
router.patch('/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const { estado } = req.body || {};
    const estados = ['nuevo', 'contactado', 'inscrito', 'descartado'];
    if (!estados.includes(estado)) return res.status(400).json({ error: 'Estado inválido.' });
    const { rows } = await pool.query(
      'UPDATE preinscripciones SET estado = $1 WHERE id = $2 RETURNING *',
      [estado, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'No encontrado.' });
    return res.json(rows[0]);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
