/* ============================================================
   Tests de integración — API Express (PostgreSQL simulado)
   Cubre autenticación JWT, permisos por rol, CRUD y errores.
   ============================================================ */

const request = require('supertest');
const bcrypt = require('bcryptjs');

jest.mock('../../src/db/pool', () => ({
  query: jest.fn(),
  on: jest.fn(),
}));

jest.mock('../../src/db/seed', () => ({
  seedDatabase: jest.fn().mockResolvedValue(true),
}));

const pool = require('../../src/db/pool');
const { seedDatabase } = require('../../src/db/seed');
const app = require('../../src/app');
const { signToken } = require('../../src/middleware/auth');

const adminToken = signToken({ id: 1, rol: 'admin', nombre: 'Admin Principal' });
const instructorToken = signToken({ id: 2, rol: 'instructor', nombre: 'Carlos Mamani' });
const studentToken = signToken({ id: 5, rol: 'estudiante', nombre: 'Ana Condori' });

const usuarioDemo = {
  id: 1,
  nombre: 'Admin Principal',
  email: 'admin@avior.edu.bo',
  password_hash: bcrypt.hashSync('admin123', 10),
  rol: 'admin',
  estado: 'activo',
  carnet: 'ADM-001',
  especialidad: null,
  carrera: null,
  sede: null,
};

const auth = (token) => ({ Authorization: `Bearer ${token}` });

beforeEach(() => {
  pool.query.mockReset();
  seedDatabase.mockClear();
  pool.query.mockResolvedValue({ rows: [] });
});

/* ------------------------------------------------------------ */
describe('Salud del servicio', () => {
  test('GET /api/health responde ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('avior-academico-api');
  });

  test('una ruta inexistente responde 404', async () => {
    const res = await request(app).get('/api/no-existe');
    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/no encontrada/i);
  });
});

/* ------------------------------------------------------------ */
describe('POST /api/auth/login', () => {
  test('rechaza un correo inválido con 400', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'nope', password: '123456' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/correo/i);
  });

  test('rechaza contraseña corta con 400', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'admin@avior.edu.bo', password: '1' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/contraseña/i);
  });

  test('responde 401 si el usuario no existe', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });
    const res = await request(app).post('/api/auth/login').send({ email: 'x@avior.edu.bo', password: 'secreto1' });
    expect(res.status).toBe(401);
  });

  test('responde 401 si la cuenta está inactiva', async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ ...usuarioDemo, estado: 'inactivo' }] });
    const res = await request(app).post('/api/auth/login').send({ email: 'admin@avior.edu.bo', password: 'admin123' });
    expect(res.status).toBe(401);
  });

  test('responde 401 con contraseña incorrecta', async () => {
    pool.query.mockResolvedValueOnce({ rows: [usuarioDemo] });
    const res = await request(app).post('/api/auth/login').send({ email: 'admin@avior.edu.bo', password: 'incorrecta' });
    expect(res.status).toBe(401);
  });

  test('devuelve token y datos públicos al iniciar sesión', async () => {
    pool.query.mockResolvedValueOnce({ rows: [usuarioDemo] });
    const res = await request(app).post('/api/auth/login').send({ email: 'admin@avior.edu.bo', password: 'admin123' });
    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');
    expect(res.body.user.email).toBe('admin@avior.edu.bo');
    expect(res.body.user.password_hash).toBeUndefined();
  });
});

/* ------------------------------------------------------------ */
describe('GET /api/auth/me', () => {
  test('rechaza sin token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('devuelve el perfil con token válido', async () => {
    pool.query.mockResolvedValueOnce({ rows: [usuarioDemo] });
    const res = await request(app).get('/api/auth/me').set(auth(adminToken));
    expect(res.status).toBe(200);
    expect(res.body.rol).toBe('admin');
  });

  test('responde 404 si el usuario ya no existe', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });
    const res = await request(app).get('/api/auth/me').set(auth(adminToken));
    expect(res.status).toBe(404);
  });
});

/* ------------------------------------------------------------ */
describe('Protección y CRUD de usuarios', () => {
  test('GET /api/usuarios exige autenticación', async () => {
    const res = await request(app).get('/api/usuarios');
    expect(res.status).toBe(401);
  });

  test('GET /api/usuarios lista con token de admin', async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ id: 1, nombre: 'Admin Principal', rol: 'admin' }] });
    const res = await request(app).get('/api/usuarios').set(auth(adminToken));
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body).toHaveLength(1);
  });

  test('GET /api/usuarios/:id responde 404 si no existe', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });
    const res = await request(app).get('/api/usuarios/999').set(auth(adminToken));
    expect(res.status).toBe(404);
  });

  test('un instructor no puede crear usuarios (403)', async () => {
    const res = await request(app)
      .post('/api/usuarios')
      .set(auth(instructorToken))
      .send({ nombre: 'Nuevo Usuario', email: 'nuevo@avior.edu.bo', password: 'secreto1', rol: 'estudiante' });
    expect(res.status).toBe(403);
  });

  test('rechaza datos inválidos al crear un usuario (400)', async () => {
    const res = await request(app)
      .post('/api/usuarios')
      .set(auth(adminToken))
      .send({ nombre: 'Al', email: 'mal', password: '1', rol: 'otro' });
    expect(res.status).toBe(400);
    expect(Array.isArray(res.body.errors)).toBe(true);
  });

  test('crea un usuario válido con 201 y oculta la contraseña', async () => {
    pool.query.mockResolvedValueOnce({
      rows: [{ id: 10, nombre: 'Nuevo Usuario', email: 'nuevo@avior.edu.bo', rol: 'estudiante', estado: 'activo' }],
    });
    const res = await request(app)
      .post('/api/usuarios')
      .set(auth(adminToken))
      .send({ nombre: 'Nuevo Usuario', email: 'nuevo@avior.edu.bo', password: 'secreto1', rol: 'estudiante' });
    expect(res.status).toBe(201);
    expect(res.body.id).toBe(10);
    expect(res.body.password).toBeUndefined();
    expect(res.body.password_hash).toBeUndefined();
  });

  test('actualiza un usuario existente', async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ id: 1, nombre: 'Admin General', email: 'admin@avior.edu.bo' }] });
    const res = await request(app)
      .put('/api/usuarios/1')
      .set(auth(adminToken))
      .send({ nombre: 'Admin General' });
    expect(res.status).toBe(200);
    expect(res.body.nombre).toBe('Admin General');
  });

  test('elimina un usuario con 204', async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ id: 7 }] });
    const res = await request(app).delete('/api/usuarios/7').set(auth(adminToken));
    expect(res.status).toBe(204);
  });
});

/* ------------------------------------------------------------ */
describe('Bootstrap de datos', () => {
  test('GET /api/db devuelve todas las colecciones', async () => {
    pool.query.mockResolvedValue({ rows: [{ id: 1 }] });
    const res = await request(app).get('/api/db').set(auth(adminToken));
    expect(res.status).toBe(200);
    ['usuarios', 'cursos', 'inscripciones', 'notas', 'tareas', 'entregas', 'anuncios',
      'registros_asistencia', 'solicitudes_licencia', 'asistencia'].forEach((coleccion) => {
      expect(Array.isArray(res.body[coleccion])).toBe(true);
    });
    expect(pool.query).toHaveBeenCalledTimes(10);
  });

  test('POST /api/db/reset lo bloquea a un instructor', async () => {
    const res = await request(app).post('/api/db/reset').set(auth(instructorToken));
    expect(res.status).toBe(403);
    expect(seedDatabase).not.toHaveBeenCalled();
  });

  test('POST /api/db/reset restaura datos como admin', async () => {
    const res = await request(app).post('/api/db/reset').set(auth(adminToken));
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(seedDatabase).toHaveBeenCalled();
  });
});

/* ------------------------------------------------------------ */
describe('Recursos y manejo de errores', () => {
  test('un estudiante puede listar cursos', async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ id: 1, nombre: 'Servicio a Bordo' }] });
    const res = await request(app).get('/api/cursos').set(auth(studentToken));
    expect(res.status).toBe(200);
    expect(res.body[0].nombre).toBe('Servicio a Bordo');
  });

  test('valida notas fuera de rango antes de tocar la base de datos', async () => {
    const res = await request(app)
      .post('/api/notas')
      .set(auth(instructorToken))
      .send({ estudiante_id: 5, curso_id: 1, parcial1: 120, parcial2: 80, final: 90 });
    expect(res.status).toBe(400);
    expect(pool.query).not.toHaveBeenCalled();
  });

  test('traduce errores de unicidad de PostgreSQL a un mensaje claro', async () => {
    pool.query.mockRejectedValueOnce(Object.assign(new Error('duplicate'), { code: '23505' }));
    const res = await request(app).get('/api/cursos').set(auth(adminToken));
    expect(res.status).toBe(500);
    expect(res.body.error).toMatch(/único/i);
  });

  test('permite a un estudiante registrar una entrega', async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ id: 9, tarea_id: 1, estudiante_id: 5, estado: 'pendiente' }] });
    const res = await request(app)
      .post('/api/entregas')
      .set(auth(studentToken))
      .send({ tarea_id: 1, estudiante_id: 5, comentario: 'Mi entrega' });
    expect(res.status).toBe(201);
    expect(res.body.id).toBe(9);
  });
});
