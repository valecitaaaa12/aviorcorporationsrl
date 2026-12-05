/* ============================================================
   Tests de integración — PostgreSQL real
   Se ejecutan solo si DATABASE_URL apunta a una base disponible.
   En CI: docker compose levanta PostgreSQL en localhost:5433.
   ============================================================ */

const request = require('supertest');
const bcrypt = require('bcryptjs');

const HAY_BASE = Boolean(process.env.DATABASE_URL);
const describeSiHayBase = HAY_BASE ? describe : describe.skip;

describeSiHayBase('API contra PostgreSQL real', () => {
  let app;
  let pool;
  let seedDatabase;
  let adminToken;

  beforeAll(async () => {
    app = require('../../src/app');
    pool = require('../../src/db/pool');
    ({ seedDatabase } = require('../../src/db/seed'));
    await seedDatabase(pool);

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@avior.edu.bo', password: 'admin123' });
    adminToken = res.body.token;
  }, 60000);

  afterAll(async () => {
    await pool.end();
  });

  test('salud del servicio', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
  });

  test('inicia sesión con credenciales demo', async () => {
    expect(typeof adminToken).toBe('string');
  });

  test('devuelve el bootstrap completo con datos semilla', async () => {
    const res = await request(app).get('/api/db').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.usuarios.length).toBeGreaterThanOrEqual(9);
    expect(res.body.cursos.length).toBeGreaterThanOrEqual(6);
    expect(res.body.usuarios[0].password_hash).toBeUndefined();
  });

  test('crea, actualiza y elimina un curso', async () => {
    const creado = await request(app)
      .post('/api/cursos')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ codigo: `TST-${Date.now()}`, nombre: 'Curso de Prueba', creditos: 3, estado: 'activo' });
    expect(creado.status).toBe(201);

    const actualizado = await request(app)
      .put(`/api/cursos/${creado.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ nombre: 'Curso de Prueba Editado' });
    expect(actualizado.status).toBe(200);
    expect(actualizado.body.nombre).toBe('Curso de Prueba Editado');

    const eliminado = await request(app)
      .delete(`/api/cursos/${creado.body.id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(eliminado.status).toBe(204);
  });

  test('rechaza credenciales incorrectas', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@avior.edu.bo', password: 'incorrecta' });
    expect(res.status).toBe(401);
  });
});
