/* ============================================================
   AVIOR — Cliente HTTP del backend (API Express + PostgreSQL)
   Modo API: usa /api (proxy de Vite/Nginx).
   Si el backend no responde, el contexto cae a modo local.
   ============================================================ */

const API_BASE = import.meta.env?.VITE_API_URL || '/api';
const TOKEN_KEY = 'avior_token';

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/* ---- Token de sesión ---- */
export function getToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    sessionStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* almacenamiento no disponible */
  }
}

export function clearToken() {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* almacenamiento no disponible */
  }
}

/* ---- Petición genérica ---- */
async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('No se pudo conectar con el servidor.', 0);
  }

  if (response.status === 204) return null;

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new ApiError(data?.error || `Error del servidor (${response.status}).`, response.status);
  }
  return data;
}

/* ---- Autenticación ---- */
export async function login(email, password) {
  const data = await request('/auth/login', {
    method: 'POST',
    body: { email, password },
    auth: false,
  });
  if (data?.token) setToken(data.token);
  return data;
}

export function me() {
  return request('/auth/me');
}

export function logout() {
  clearToken();
}

/* ---- Carga inicial y reset ---- */
export function bootstrap() {
  return request('/db');
}

export function resetDemo() {
  return request('/db/reset', { method: 'POST' });
}

/* ---- Mapa colección → endpoint ---- */
export const ENDPOINTS = {
  usuarios: '/usuarios',
  cursos: '/cursos',
  inscripciones: '/inscripciones',
  notas: '/notas',
  tareas: '/tareas',
  entregas: '/entregas',
  anuncios: '/anuncios',
  asistencia: '/asistencia',
  registros_asistencia: '/registros-asistencia',
  solicitudes_licencia: '/licencias',
};

function endpointDe(coleccion) {
  const path = ENDPOINTS[coleccion];
  if (!path) throw new ApiError(`Colección desconocida: ${coleccion}`, 400);
  return path;
}

/** Prepara el cuerpo para PostgreSQL (JSONB en el detalle de asistencia). */
function prepararCuerpo(coleccion, data = {}) {
  const cuerpo = { ...data };
  delete cuerpo.id;
  if (coleccion === 'registros_asistencia' && Array.isArray(cuerpo.detalle)) {
    cuerpo.detalle = JSON.stringify(cuerpo.detalle);
  }
  return cuerpo;
}

export function create(coleccion, data) {
  return request(endpointDe(coleccion), {
    method: 'POST',
    body: prepararCuerpo(coleccion, data),
  });
}

export function update(coleccion, id, patch) {
  return request(`${endpointDe(coleccion)}/${id}`, {
    method: 'PUT',
    body: prepararCuerpo(coleccion, patch),
  });
}

export function remove(coleccion, id) {
  return request(`${endpointDe(coleccion)}/${id}`, { method: 'DELETE' });
}

/* ---- Normalización de tipos (NUMERIC llega como texto de PostgreSQL) ---- */
const CAMPOS_NUMERICOS = {
  notas: ['parcial1', 'parcial2', 'final', 'promedio'],
  asistencia: ['porcentaje'],
  entregas: ['nota'],
  cursos: ['creditos'],
  tareas: ['puntos'],
};

export function normalizarDb(db = {}) {
  const salida = {};
  Object.keys(db).forEach((coleccion) => {
    const campos = CAMPOS_NUMERICOS[coleccion] || [];
    const filas = Array.isArray(db[coleccion]) ? db[coleccion] : [];
    salida[coleccion] = filas.map((fila) => {
      const copia = { ...fila };
      campos.forEach((campo) => {
        if (copia[campo] !== null && copia[campo] !== undefined && copia[campo] !== '') {
          const n = Number(copia[campo]);
          copia[campo] = Number.isFinite(n) ? n : copia[campo];
        }
      });
      if (typeof copia.detalle === 'string') {
        try {
          copia.detalle = JSON.parse(copia.detalle);
        } catch {
          copia.detalle = [];
        }
      }
      return copia;
    });
  });
  return salida;
}

/* ---- Preinscripción pública (sin token) ---- */
export function preinscribir(data) {
  return request('/preinscripcion', { method: 'POST', body: data, auth: false });
}

/* ---- Recuperar contraseña (sin token) ---- */
export function forgotPassword(email) {
  return request('/auth/forgot-password', { method: 'POST', body: { email }, auth: false });
}
export function resetPassword(token, password) {
  return request('/auth/reset-password', { method: 'POST', body: { token, password }, auth: false });
}
export function changePassword(password_actual, password_nuevo) {
  return request('/auth/change-password', { method: 'POST', body: { password_actual, password_nuevo } });
}

export { request };
