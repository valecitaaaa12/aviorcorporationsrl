/* ============================================================
   Tests unitarios — Middleware de autenticación JWT
   ============================================================ */

const jwt = require('jsonwebtoken');
const { signToken, requireAuth, requireRole } = require('../../src/middleware/auth');

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe('signToken', () => {
  test('genera un token verificable', () => {
    const token = signToken({ id: 1, rol: 'admin', nombre: 'Admin' });
    const payload = jwt.decode(token);
    expect(payload.id).toBe(1);
    expect(payload.rol).toBe('admin');
  });
});

describe('requireAuth', () => {
  test('rechaza peticiones sin encabezado Authorization', () => {
    const req = { headers: {} };
    const res = mockRes();
    const next = jest.fn();
    requireAuth(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('rechaza tokens inválidos', () => {
    const req = { headers: { authorization: 'Bearer token-falso' } };
    const res = mockRes();
    const next = jest.fn();
    requireAuth(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('acepta tokens válidos y expone req.user', () => {
    const token = signToken({ id: 2, rol: 'instructor', nombre: 'Carlos' });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = mockRes();
    const next = jest.fn();
    requireAuth(req, res, next);
    expect(next).toHaveBeenCalled();
    expect(req.user.rol).toBe('instructor');
  });
});

describe('requireRole', () => {
  test('permite el rol autorizado', () => {
    const req = { user: { rol: 'admin' } };
    const res = mockRes();
    const next = jest.fn();
    requireRole('admin')(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  test('bloquea roles no autorizados', () => {
    const req = { user: { rol: 'estudiante' } };
    const res = mockRes();
    const next = jest.fn();
    requireRole('admin')(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
  });
});
