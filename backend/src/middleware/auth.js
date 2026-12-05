/* ============================================================
   AVIOR — Autenticación JWT y control de roles
   ============================================================ */

const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'avior-dev-secret-change-me';
const EXPIRACION = process.env.JWT_EXPIRES_IN || '8h';

/** Firma un token con los datos mínimos del usuario. */
function signToken(usuario, expiresIn = EXPIRACION) {
  const payload = { id: usuario.id, rol: usuario.rol, nombre: usuario.nombre };
  return jwt.sign(payload, SECRET, { expiresIn });
}

/** Verifica el header Authorization: Bearer <token>. */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [tipo, token] = header.split(' ');
  if (tipo !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Token de sesión requerido.' });
  }
  try {
    req.user = jwt.verify(token, SECRET);
    return next();
  } catch {
    return res.status(401).json({ error: 'Token inválido o expirado.' });
  }
}

/** Restringe una ruta a uno o varios roles. */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.rol)) {
      return res.status(403).json({ error: 'No tienes permisos para esta acción.' });
    }
    return next();
  };
}

module.exports = { signToken, requireAuth, requireRole };
