/* ============================================================
   AVIOR — Recuperar / cambiar contraseña
   POST /api/auth/forgot-password  → genera token
   POST /api/auth/reset-password   → valida token y cambia hash
   POST /api/auth/change-password  → cambia contraseña (autenticado)
   ============================================================ */
const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const pool = require('../db/pool');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

/* Genera un token seguro y lo guarda con expiración de 1 hora */
router.post('/forgot-password', async (req, res, next) => {
  try {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ error: 'El correo es obligatorio.' });

    const { rows } = await pool.query(
      'SELECT id, nombre, email FROM usuarios WHERE lower(email) = lower($1) AND estado = $2',
      [email, 'activo']
    );
    /* Siempre devuelve 200 para no revelar si existe el correo */
    if (!rows[0]) {
      return res.json({ ok: true, mensaje: 'Si ese correo existe, recibirás instrucciones.' });
    }
    const usuario = rows[0];
    const token = crypto.randomBytes(32).toString('hex');
    const expira = new Date(Date.now() + 60 * 60 * 1000); // 1 hora

    await pool.query(
      `INSERT INTO tokens_reset (usuario_id, token, expira_en)
       VALUES ($1, $2, $3)
       ON CONFLICT DO NOTHING`,
      [usuario.id, token, expira]
    );

    /* En producción aquí iría nodemailer. Por ahora devolvemos el token en desarrollo */
    const enlace = `${process.env.FRONTEND_URL || 'http://localhost:4173'}/reset-password?token=${token}`;
    console.log(`[RESET PASSWORD] ${usuario.email} → ${enlace}`);

    return res.json({
      ok: true,
      mensaje: 'Si ese correo existe, recibirás instrucciones.',
      /* Solo en dev exponemos el enlace */
      ...(process.env.NODE_ENV !== 'production' && { dev_enlace: enlace }),
    });
  } catch (err) {
    return next(err);
  }
});

/* Valida el token y cambia el hash */
router.post('/reset-password', async (req, res, next) => {
  try {
    const { token, password } = req.body || {};
    if (!token || !password) return res.status(400).json({ error: 'Token y contraseña son obligatorios.' });
    if (password.length < 8) return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres.' });

    const { rows } = await pool.query(
      `SELECT t.id, t.usuario_id, t.expira_en
       FROM tokens_reset t
       WHERE t.token = $1 AND t.usado = FALSE AND t.expira_en > NOW()`,
      [token]
    );
    if (!rows[0]) return res.status(400).json({ error: 'Token inválido o expirado.' });

    const { id: tokenId, usuario_id } = rows[0];
    const hash = await bcrypt.hash(password, 12);

    await pool.query('BEGIN');
    await pool.query('UPDATE usuarios SET password_hash = $1 WHERE id = $2', [hash, usuario_id]);
    await pool.query('UPDATE tokens_reset SET usado = TRUE WHERE id = $1', [tokenId]);
    await pool.query('COMMIT');

    return res.json({ ok: true, mensaje: 'Contraseña actualizada correctamente.' });
  } catch (err) {
    await pool.query('ROLLBACK').catch(() => {});
    return next(err);
  }
});

/* Cambia la contraseña estando autenticado */
router.post('/change-password', requireAuth, async (req, res, next) => {
  try {
    const { password_actual, password_nuevo } = req.body || {};
    if (!password_actual || !password_nuevo)
      return res.status(400).json({ error: 'Se requieren ambas contraseñas.' });
    if (password_nuevo.length < 8)
      return res.status(400).json({ error: 'La nueva contraseña debe tener al menos 8 caracteres.' });

    const { rows } = await pool.query('SELECT password_hash FROM usuarios WHERE id = $1', [req.user.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Usuario no encontrado.' });

    const coincide = await bcrypt.compare(password_actual, rows[0].password_hash);
    if (!coincide) return res.status(400).json({ error: 'La contraseña actual es incorrecta.' });

    const hash = await bcrypt.hash(password_nuevo, 12);
    await pool.query('UPDATE usuarios SET password_hash = $1 WHERE id = $2', [hash, req.user.id]);

    return res.json({ ok: true, mensaje: 'Contraseña cambiada correctamente.' });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
