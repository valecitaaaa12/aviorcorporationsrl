import { describe, test, expect, vi, beforeEach } from 'vitest';
import {
  ApiError,
  getToken,
  setToken,
  clearToken,
  login,
  bootstrap,
  create,
  update,
  remove,
  resetDemo,
  normalizarDb,
} from '../../src/api/client.js';

function respuesta(body, { status = 200 } = {}) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  });
}

beforeEach(() => {
  sessionStorage.clear();
  global.fetch = vi.fn();
});

describe('gestión del token', () => {
  test('inicia sin token', () => {
    expect(getToken()).toBeNull();
  });

  test('guarda y recupera el token', () => {
    setToken('abc123');
    expect(getToken()).toBe('abc123');
  });

  test('limpia el token', () => {
    setToken('abc123');
    clearToken();
    expect(getToken()).toBeNull();
  });
});

describe('login', () => {
  test('envía credenciales y guarda el token', async () => {
    global.fetch.mockReturnValueOnce(respuesta({ token: 'jwt-1', user: { id: 1 } }));
    const data = await login('admin@avior.edu.bo', 'admin123');
    expect(data.token).toBe('jwt-1');
    expect(getToken()).toBe('jwt-1');
    const [url, opciones] = global.fetch.mock.calls[0];
    expect(url).toContain('/api/auth/login');
    expect(opciones.method).toBe('POST');
  });

  test('lanza ApiError con el mensaje del servidor', async () => {
    global.fetch.mockReturnValueOnce(respuesta({ error: 'Credenciales incorrectas.' }, { status: 401 }));
    await expect(login('x@avior.edu.bo', 'mala')).rejects.toMatchObject({
      name: 'ApiError',
      status: 401,
      message: 'Credenciales incorrectas.',
    });
  });
});

describe('peticiones autenticadas', () => {
  test('bootstrap consulta /api/db con el token', async () => {
    setToken('jwt-2');
    global.fetch.mockReturnValueOnce(respuesta({ usuarios: [] }));
    await bootstrap();
    const [url, opciones] = global.fetch.mock.calls[0];
    expect(url).toContain('/api/db');
    expect(opciones.headers.Authorization).toBe('Bearer jwt-2');
  });

  test('un error de red se convierte en ApiError status 0', async () => {
    global.fetch.mockRejectedValueOnce(new Error('offline'));
    await expect(bootstrap()).rejects.toMatchObject({ name: 'ApiError', status: 0 });
  });

  test('create envía POST al endpoint de la colección', async () => {
    global.fetch.mockReturnValueOnce(respuesta({ id: 5, nombre: 'Curso' }, { status: 201 }));
    const creado = await create('cursos', { nombre: 'Curso', codigo: 'TST-1' });
    expect(creado.id).toBe(5);
    const [url, opciones] = global.fetch.mock.calls[0];
    expect(url).toContain('/api/cursos');
    expect(opciones.method).toBe('POST');
  });

  test('create serializa el detalle de asistencia como JSONB', async () => {
    global.fetch.mockReturnValueOnce(respuesta({ id: 1 }, { status: 201 }));
    const detalle = [{ estudiante_id: 5, estado: 'presente' }];
    await create('registros_asistencia', { curso_id: 1, detalle });
    const [, opciones] = global.fetch.mock.calls[0];
    expect(JSON.parse(opciones.body).detalle).toBe(JSON.stringify(detalle));
  });

  test('update envía PUT con el id', async () => {
    global.fetch.mockReturnValueOnce(respuesta({ id: 2, nombre: 'Editado' }));
    await update('usuarios', 2, { nombre: 'Editado' });
    const [url, opciones] = global.fetch.mock.calls[0];
    expect(url).toContain('/api/usuarios/2');
    expect(opciones.method).toBe('PUT');
  });

  test('remove envía DELETE y acepta 204', async () => {
    global.fetch.mockReturnValueOnce(Promise.resolve({ ok: true, status: 204, json: () => Promise.reject() }));
    const resultado = await remove('cursos', 9);
    expect(resultado).toBeNull();
    const [url, opciones] = global.fetch.mock.calls[0];
    expect(url).toContain('/api/cursos/9');
    expect(opciones.method).toBe('DELETE');
  });

  test('resetDemo llama a /api/db/reset', async () => {
    global.fetch.mockReturnValueOnce(respuesta({ ok: true }));
    await resetDemo();
    const [url, opciones] = global.fetch.mock.calls[0];
    expect(url).toContain('/api/db/reset');
    expect(opciones.method).toBe('POST');
  });
});

describe('normalizarDb', () => {
  test('convierte campos NUMERIC de texto a número', () => {
    const db = normalizarDb({ notas: [{ id: 1, parcial1: '75.00', promedio: '78.30' }] });
    expect(db.notas[0].parcial1).toBe(75);
    expect(db.notas[0].promedio).toBe(78.3);
  });

  test('parsea el detalle JSONB de asistencia', () => {
    const db = normalizarDb({
      registros_asistencia: [{ id: 1, detalle: '[{"estudiante_id":5,"estado":"presente"}]' }],
    });
    expect(db.registros_asistencia[0].detalle[0].estado).toBe('presente');
  });

  test('conserva nulos y colecciones ausentes', () => {
    const db = normalizarDb({ entregas: [{ id: 1, nota: null }] });
    expect(db.entregas[0].nota).toBeNull();
    expect(db.usuarios).toBeUndefined();
  });

  test('usa un arreglo vacío si el detalle está corrupto', () => {
    const db = normalizarDb({ registros_asistencia: [{ id: 1, detalle: 'no-json' }] });
    expect(db.registros_asistencia[0].detalle).toEqual([]);
  });
});
