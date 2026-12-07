/* ============================================================
   Tests unitarios — Ruta de preinscripción pública
   Cubre validación, honeypot, consentimiento y respuesta
   ============================================================ */
const request = require('supertest');

jest.mock('../../src/db/pool', () => ({
  query: jest.fn(),
  on: jest.fn(),
}));

const pool = require('../../src/db/pool');
const app = require('../../src/app');

const BASE = { nombre: 'María Torres', email: 'maria@test.com', carrera: 'TCP', sede: 'La Paz', consentimiento: true, hp: '' };

beforeEach(() => {
  pool.query.mockReset();
  pool.query.mockResolvedValue({
    rows: [{ id: 1, nombre: 'María Torres', email: 'maria@test.com', sede: 'La Paz', creado_en: new Date().toISOString() }],
  });
});

describe('POST /api/preinscripcion', () => {
  test('crea una preinscripción válida y devuelve 201', async () => {
    const res = await request(app).post('/api/preinscripcion').send(BASE);
    expect(res.status).toBe(201);
    expect(res.body.ok).toBe(true);
    expect(res.body.id).toBeDefined();
    expect(res.body.mensaje).toMatch(/asesor/i);
  });

  test('devuelve URL de WhatsApp para la sede elegida', async () => {
    const res = await request(app).post('/api/preinscripcion').send(BASE);
    expect(res.status).toBe(201);
    expect(res.body.whatsappUrl).toMatch(/wa\.me\/59177218002/);
  });

  test('devuelve URL de WhatsApp de Cochabamba si la sede es Cochabamba', async () => {
    const res = await request(app).post('/api/preinscripcion').send({ ...BASE, sede: 'Cochabamba' });
    expect(res.body.whatsappUrl).toMatch(/wa\.me\/59177218909/);
  });

  test('rechaza cuando el honeypot está relleno', async () => {
    const res = await request(app).post('/api/preinscripcion').send({ ...BASE, hp: 'bot' });
    expect(res.status).toBe(400);
  });

  test('rechaza cuando falta el consentimiento', async () => {
    const res = await request(app).post('/api/preinscripcion').send({ ...BASE, consentimiento: false });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/datos/i);
  });

  test('rechaza nombre demasiado corto', async () => {
    const res = await request(app).post('/api/preinscripcion').send({ ...BASE, nombre: 'A' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/nombre/i);
  });

  test('rechaza correo inválido', async () => {
    const res = await request(app).post('/api/preinscripcion').send({ ...BASE, email: 'no-es-correo' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/correo/i);
  });

  test('rechaza cuando falta la carrera', async () => {
    const res = await request(app).post('/api/preinscripcion').send({ ...BASE, carrera: '' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/carrera/i);
  });

  test('rechaza cuando falta la sede', async () => {
    const res = await request(app).post('/api/preinscripcion').send({ ...BASE, sede: '' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/sede/i);
  });

  test('incluye el teléfono si se proporciona', async () => {
    const res = await request(app).post('/api/preinscripcion').send({ ...BASE, telefono: '+59177000000' });
    expect(res.status).toBe(201);
    // El campo se pasa a la query
    const llamada = pool.query.mock.calls[0];
    expect(llamada[1]).toContain('+59177000000');
  });

  test('acepta mensaje opcional', async () => {
    const res = await request(app).post('/api/preinscripcion').send({ ...BASE, mensaje: '¿Qué requisitos tiene el TCP?' });
    expect(res.status).toBe(201);
  });

  test('usa sede La Paz por defecto si la sede no está en el mapa de WhatsApp', async () => {
    const res = await request(app).post('/api/preinscripcion').send({ ...BASE, sede: 'Oruro' });
    // Debería igual guardar y devolver URL del fallback
    expect(res.status).toBe(201);
    expect(res.body.whatsappUrl).toMatch(/wa\.me\//);
  });

  test('responde error 500 si la BD falla', async () => {
    pool.query.mockRejectedValueOnce(new Error('DB down'));
    const res = await request(app).post('/api/preinscripcion').send(BASE);
    expect(res.status).toBe(500);
  });

  test('GET /api/preinscripcion requiere autenticación', async () => {
    const res = await request(app).get('/api/preinscripcion');
    expect(res.status).toBe(401);
  });

  test('GET sin token admin devuelve 401', async () => {
    const { signToken } = require('../../src/middleware/auth');
    const instructorToken = signToken({ id: 2, rol: 'instructor' });
    const res = await request(app).get('/api/preinscripcion').set('Authorization', `Bearer ${instructorToken}`);
    expect(res.status).toBe(403);
  });

  test('PATCH /api/preinscripcion/:id requiere autenticación admin', async () => {
    const res = await request(app).patch('/api/preinscripcion/1').send({ estado: 'contactado' });
    expect(res.status).toBe(401);
  });

  test('PATCH con estado inválido devuelve 400', async () => {
    const { signToken } = require('../../src/middleware/auth');
    const adminToken = signToken({ id: 1, rol: 'admin' });
    pool.query.mockResolvedValueOnce({ rows: [{ id: 1, estado: 'invalido' }] });
    const res = await request(app)
      .patch('/api/preinscripcion/1')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ estado: 'en-revision' });
    expect(res.status).toBe(400);
  });
});
