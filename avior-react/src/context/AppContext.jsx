import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { AVIOR_DATA, DATA_VERSION } from '../data/initialData.js';
import { getNextId } from '../utils/helpers.js';
import * as api from '../api/client.js';

/* ============================================================
   AVIOR — Contexto global
   · Modo API: backend Express + PostgreSQL (fuente de verdad)
   · Modo local: localStorage (fallback si la API no responde)
   ============================================================ */

const DataContext = createContext(null);

const LS_DATA = 'avior_data';
const LS_VERSION = 'avior_data_version';
const SS_SESSION = 'avior_session';

/** Carga los datos frescos desde localStorage (o reinicia si cambió la versión) */
function loadDb() {
  try {
    const stored = localStorage.getItem(LS_DATA);
    const version = localStorage.getItem(LS_VERSION);
    if (!stored || version !== DATA_VERSION) {
      localStorage.setItem(LS_DATA, JSON.stringify(AVIOR_DATA));
      localStorage.setItem(LS_VERSION, DATA_VERSION);
      return structuredClone(AVIOR_DATA);
    }
    return JSON.parse(stored);
  } catch {
    return structuredClone(AVIOR_DATA);
  }
}

function loadSession() {
  try {
    const s = sessionStorage.getItem(SS_SESSION);
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
}

function guardarSession(s) {
  try {
    if (s) sessionStorage.setItem(SS_SESSION, JSON.stringify(s));
    else sessionStorage.removeItem(SS_SESSION);
  } catch {
    /* almacenamiento no disponible */
  }
}

/** Construye la sesión pública a partir del usuario de la API/local. */
function sesionDesdeUsuario(user) {
  return {
    id: user.id,
    nombre: user.nombre,
    email: user.email,
    rol: user.rol,
    carnet: user.carnet,
    carrera: user.carrera || null,
    sede: user.sede || null,
    especialidad: user.especialidad || null,
    loginAt: new Date().toISOString(),
  };
}

export function DataProvider({ children }) {
  const [db, setDb] = useState(loadDb);
  const [session, setSession] = useState(loadSession);
  const [modo, setModo] = useState(() => (api.getToken() && loadSession() ? 'api' : 'local'));

  /* ---- Persistencia local (solo en modo local y sin token) ---- */
  useEffect(() => {
    if (modo !== 'api' && !api.getToken()) {
      try {
        localStorage.setItem(LS_DATA, JSON.stringify(db));
      } catch {
        /* almacenamiento no disponible */
      }
    }
  }, [db, modo]);

  /* ---- Rehidratar desde la API al recargar con sesión válida ---- */
  useEffect(() => {
    if (!api.getToken() || !loadSession()) return undefined;
    let activo = true;
    api
      .bootstrap()
      .then((datos) => {
        if (!activo) return;
        setDb(api.normalizarDb(datos));
        setModo('api');
      })
      .catch(() => {
        if (!activo) return;
        api.clearToken();
        guardarSession(null);
        setSession(null);
        setModo('local');
      });
    return () => {
      activo = false;
    };
  }, []);

  /* ---- Recarga la base de datos desde la API ---- */
  const recargarDesdeApi = async () => {
    try {
      const datos = await api.bootstrap();
      setDb(api.normalizarDb(datos));
      return true;
    } catch (err) {
      console.error('No se pudo recargar la base de datos:', err.message);
      return false;
    }
  };

  /* ---- Mutaciones genéricas ---- */
  const mutate = (fn) =>
    setDb((prev) => {
      const clone = structuredClone(prev);
      fn(clone);
      return clone;
    });

  const enApi = modo === 'api';

  const apiContexto = useMemo(() => {
    /* ---------- Agregar ---------- */
    const add = (coleccion, item) => {
      const lista = db[coleccion] || [];
      const record = { ...item, id: getNextId(lista) };

      mutate((d) => {
        if (!d[coleccion]) d[coleccion] = [];
        d[coleccion].push(record);
      });

      if (enApi) {
        api
          .create(coleccion, item)
          .then((guardado) => {
            if (!guardado) return;
            mutate((d) => {
              const idx = d[coleccion].findIndex((r) => r.id === record.id);
              if (idx >= 0) d[coleccion][idx] = { ...d[coleccion][idx], ...guardado };
            });
          })
          .catch((err) => {
            console.error(`No se pudo crear en ${coleccion}:`, err.message);
            mutate((d) => {
              d[coleccion] = d[coleccion].filter((r) => r.id !== record.id);
            });
            recargarDesdeApi();
          });
      }

      return record;
    };

    /* ---------- Actualizar ---------- */
    const update = (coleccion, id, patch) => {
      mutate((d) => {
        const idx = (d[coleccion] || []).findIndex((r) => r.id === id);
        if (idx >= 0) d[coleccion][idx] = { ...d[coleccion][idx], ...patch };
      });

      if (enApi) {
        api
          .update(coleccion, id, patch)
          .then((guardado) => {
            if (!guardado) return;
            mutate((d) => {
              const idx = (d[coleccion] || []).findIndex((r) => r.id === id);
              if (idx >= 0) d[coleccion][idx] = { ...d[coleccion][idx], ...guardado };
            });
          })
          .catch((err) => {
            console.error(`No se pudo actualizar en ${coleccion}:`, err.message);
            recargarDesdeApi();
          });
      }
    };

    /* ---------- Eliminar ---------- */
    const remove = (coleccion, id) => {
      mutate((d) => {
        d[coleccion] = (d[coleccion] || []).filter((r) => r.id !== id);
      });

      if (enApi) {
        api.remove(coleccion, id).catch((err) => {
          console.error(`No se pudo eliminar en ${coleccion}:`, err.message);
          recargarDesdeApi();
        });
      }
    };

    /* ---------- Reset ---------- */
    const reset = async () => {
      if (enApi) {
        try {
          await api.resetDemo();
          await recargarDesdeApi();
        } catch (err) {
          console.error('No se pudo restaurar la demo:', err.message);
        }
        return;
      }
      try {
        localStorage.removeItem(LS_DATA);
        localStorage.removeItem(LS_VERSION);
      } catch {
        /* almacenamiento no disponible */
      }
      setDb(loadDb());
    };

    /* ---------- Login (API con fallback local) ---------- */
    const loginLocal = (email, password) => {
      const user = db.usuarios.find(
        (u) => u.email === email && u.password === password && u.estado === 'activo'
      );
      if (!user) return { ok: false, error: 'Credenciales incorrectas o cuenta inactiva.' };
      const s = sesionDesdeUsuario(user);
      guardarSession(s);
      setSession(s);
      setModo('local');
      return { ok: true, user: s, modo: 'local' };
    };

    const login = async (email, password) => {
      try {
        const { user } = await api.login(email, password);
        const datos = await api.bootstrap();
        const s = sesionDesdeUsuario(user);
        guardarSession(s);
        setSession(s);
        setDb(api.normalizarDb(datos));
        setModo('api');
        return { ok: true, user: s, modo: 'api' };
      } catch (err) {
        // El servidor respondió (credenciales malas, validación, etc.)
        if (err && err.status) return { ok: false, error: err.message };
        // No hubo conexión: se conserva la experiencia con datos locales
        api.clearToken();
        return loginLocal(email, password);
      }
    };

    const logout = () => {
      api.clearToken();
      guardarSession(null);
      setSession(null);
    };

    return {
      /* Colecciones */
      add,
      update,
      remove,
      reset,
      recargarDesdeApi,

      /* Ayudas */
      usuarioPorId: (id) => db.usuarios.find((u) => u.id === id),
      cursoPorId: (id) => db.cursos.find((c) => c.id === id),
      nombreUsuario: (id) => db.usuarios.find((u) => u.id === id)?.nombre || '—',
      nombreCurso: (id) => db.cursos.find((c) => c.id === id)?.nombre || '—',

      /* Sesión */
      login,
      logout,

      /* Estado */
      modo,
    };
  }, [db, enApi, modo]);

  const value = useMemo(() => ({ db, session, ...apiContexto }), [db, session, apiContexto]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  return useContext(DataContext);
}

export function useAuth() {
  const { session, login, logout } = useContext(DataContext);
  return { session, login, logout };
}
