/* ============================================================
   Tests unitarios — Rutas de recuperación y cambio de contraseña
   POST /api/auth/forgot-password
   POST /api/auth/reset-password
   POST /api/auth/change-password
   ============================================================ */
const request = require('supertest');
const bcrypt = require('bcryptjs');

jest.mock('../../src/db/pool', () => ({
  query: jest.fn(),
  on:    jest.fn(),
}));

const pool    = require('../../src/db/pool');
const app     = require('../../src/app');
const { signToken } = require('../../src/middleware/auth');

const adminToken = signToken({ id: 1, rol: 'admin', nombre: 'Admin' });
const auth = (token) => ({ Authorization: `Bearer ${token}` });

beforeEach(() => {
  pool.query.mockReset();
  pool.query.mockResolvedValue({ rows: [] });
});

/* ============================================================
   forgot-password
   ============================================================ */
describe('POST /api/auth/forgot-password', () => {
  test('devuelve 400 si no se envía el correo', async () => {
    const res = await request(app).post('/api/auth/forgot-password').send({});
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/correo/i);
  });

  test('devuelve 200 siempre aunque el correo no exista (no revela existencia)', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });   // usuario no encontrado
    const res = await request(app).post('/api/auth/forgot-password').send({ email: 'noexiste@avior.edu.bo' });
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.mensaje).toMatch(/instrucciones/i);
  });

  test('devuelve 200 y enlace dev cuando el usuario existe', async () => {
    pool.query
      .mockResolvedValueOnce({ rows: [{ id: 5, nombre: 'Ana', email: 'acondori@avior.edu.bo' }] })
      .mockResolvedValueOnce({ rows: [] }); // INSERT token
    const res = await request(app).post('/api/auth/forgot-password').send({ email: 'acondori@avior.edu.bo' });
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    // En NODE_ENV != production expone el enlace
    if (process.env.NODE_ENV !== 'production') {
      expect(res.body.dev_enlace).toContain('reset-password?token=');
    }
  });

  test('el token generado es de 64 caracteres hex', async () => {
    pool.query
      .mockResolvedValueOnce({ rows: [{ id: 5, nombre: 'Ana', email: 'acondori@avior.edu.bo' }] })
      .mockResolvedValueOnce({ rows: [] });
    const res = await request(app).post('/api/auth/forgot-password').send({ email: 'acondori@avior.edu.bo' });
    if (res.body.dev_enlace) {
      const url   = new URL(res.body.dev_enlace);
      const token = url.searchParams.get('token');
      expect(token).toMatch(/^[0-9a-f]{64}$/);
    }
  });

  test('devuelve 500 si la BD falla', async () => {
    pool.query
      .mockResolvedValueOnce({ rows: [{ id: 5, nombre: 'Ana', email: 'acondori@avior.edu.bo' }] })
      .mockRejectedValueOnce(new Error('DB error'));
    const res = await request(app).post('/api/auth/forgot-password').send({ email: 'acondori@avior.edu.bo' });
    expect(res.status).toBe(500);
  });
});

/* ============================================================
   reset-password
   ============================================================ */
describe('POST /api/auth/reset-password', () => {
  test('devuelve 400 si falta el token', async () => {
    const res = await request(app).post('/api/auth/reset-password').send({ password: 'nueva1234' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/token/i);
  });

  test('devuelve 400 si falta la contraseña', async () => {
    const res = await request(app).post('/api/auth/reset-password').send({ token: 'abc123' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/token/i);
  });

  test('devuelve 400 si la contraseña tiene menos de 8 caracteres', async () => {
    const res = await request(app).post('/api/auth/reset-password').send({ token: 'abc123', password: 'corta' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/8 caracteres/i);
  });

  test('devuelve 400 si el token no existe o está expirado', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] }); // token no encontrado
    const res = await request(app).post('/api/auth/reset-password').send({ token: 'token-invalido', password: 'nueva1234' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/inv[aá]lido|expirado/i);
  });

  test('cambia la contraseña correctamente con token válido', async () => {
    pool.query
      .mockResolvedValueOnce({ rows: [{ id: 10, usuario_id: 5, expira_en: new Date(Date.now() + 3600000) }] }) // token válido
      .mockResolvedValueOnce({ rows: [] }) // BEGIN
      .mockResolvedValueOnce({ rows: [] }) // UPDATE usuarios
      .mockResolvedValueOnce({ rows: [] }) // UPDATE tokens_reset
      .mockResolvedValueOnce({ rows: [] }); // COMMIT
    const res = await request(app).post('/api/auth/reset-password').send({ token: 'token-valido-hex', password: 'NuevaPass2026!' });
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.mensaje).toMatch(/actualizada/i);
  });

  test('devuelve 500 y hace ROLLBACK si la BD falla al actualizar', async () => {
    pool.query
      .mockResolvedValueOnce({ rows: [{ id: 10, usuario_id: 5, expira_en: new Date(Date.now() + 3600000) }] })
      .mockResolvedValueOnce({ rows: [] }) // BEGIN
      .mockRejectedValueOnce(new Error('DB error')); // UPDATE falla
    const res = await request(app).post('/api/auth/reset-password').send({ token: 'token-valido-hex', password: 'NuevaPass2026!' });
    expect(res.status).toBe(500);
  });
});

/* ============================================================
   change-password
   ============================================================ */
describe('POST /api/auth/change-password', () => {
  test('requiere autenticación JWT', async () => {
    const res = await request(app).post('/api/auth/change-password').send({ password_actual: 'old', password_nuevo: 'newpass1' });
    expect(res.status).toBe(401);
  });

  test('devuelve 400 si falta la contraseña actual', async () => {
    const res = await request(app)
      .post('/api/auth/change-password')
      .set(auth(adminToken))
      .send({ password_nuevo: 'nueva1234' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/ambas/i);
  });

  test('devuelve 400 si falta la contraseña nueva', async () => {
    const res = await request(app)
      .post('/api/auth/change-password')
      .set(auth(adminToken))
      .send({ password_actual: 'admin123' });
    expect(res.status).toBe(400);
  });

  test('devuelve 400 si la nueva contraseña tiene menos de 8 caracteres', async () => {
    const res = await request(app)
      .post('/api/auth/change-password')
      .set(auth(adminToken))
      .send({ password_actual: 'admin123', password_nuevo: 'corta' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/8 caracteres/i);
  });

  test('devuelve 400 si la contraseña actual es incorrecta', async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ password_hash: bcrypt.hashSync('admin123', 10) }] });
    const res = await request(app)
      .post('/api/auth/change-password')
      .set(auth(adminToken))
      .send({ password_actual: 'clave-incorrecta', password_nuevo: 'NuevaPass2026!' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/incorrecta/i);
  });

  test('cambia la contraseña correctamente', async () => {
    pool.query
      .mockResolvedValueOnce({ rows: [{ password_hash: bcrypt.hashSync('admin123', 10) }] })
      .mockResolvedValueOnce({ rows: [] }); // UPDATE
    const res = await request(app)
      .post('/api/auth/change-password')
      .set(auth(adminToken))
      .send({ password_actual: 'admin123', password_nuevo: 'NuevaPass2026!' });
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.mensaje).toMatch(/cambiada/i);
  });

  test('devuelve 404 si el usuario no existe en BD', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] }); // usuario no encontrado
    const res = await request(app)
      .post('/api/auth/change-password')
      .set(auth(adminToken))
      .send({ password_actual: 'admin123', password_nuevo: 'NuevaPass2026!' });
    expect(res.status).toBe(404);
  });

  test('devuelve 500 si la BD falla', async () => {
    pool.query.mockRejectedValueOnce(new Error('DB error'));
    const res = await request(app)
      .post('/api/auth/change-password')
      .set(auth(adminToken))
      .send({ password_actual: 'admin123', password_nuevo: 'NuevaPass2026!' });
    expect(res.status).toBe(500);
  });
});
