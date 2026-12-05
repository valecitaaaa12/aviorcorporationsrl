/* ============================================================
   AVIOR — Autenticación (login JWT + perfil)
   ============================================================ */

const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../db/pool');
const { validateLogin } = require('../utils/validations');
const { signToken, requireAuth } = require('../middleware/auth');

const router = express.Router();

function usuarioPublico(u) {
  return {
    id: u.id,
    nombre: u.nombre,
    email: u.email,
    rol: u.rol,
    estado: u.estado,
    carnet: u.carnet,
    especialidad: u.especialidad,
    carrera: u.carrera,
    sede: u.sede,
  };
}

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    const errors = validateLogin({ email, password });
    if (errors.length) return res.status(400).json({ error: errors[0], errors });

    const { rows } = await pool.query('SELECT * FROM usuarios WHERE lower(email) = lower($1)', [email]);
    const usuario = rows[0];
    const credencialesInvalidas = { error: 'Credenciales incorrectas o cuenta inactiva.' };

    if (!usuario || usuario.estado !== 'activo') return res.status(401).json(credencialesInvalidas);

    const coincide = await bcrypt.compare(password, usuario.password_hash);
    if (!coincide) return res.status(401).json(credencialesInvalidas);

    const token = signToken(usuario);
    return res.json({ token, user: usuarioPublico(usuario) });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT * FROM usuarios WHERE id = $1', [req.user.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Usuario no encontrado.' });
    return res.json(usuarioPublico(rows[0]));
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
module.exports.usuarioPublico = usuarioPublico;
