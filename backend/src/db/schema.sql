-- ============================================================
--  AVIOR Corporation SRL — Esquema PostgreSQL del Sistema Académico
-- ============================================================

CREATE TABLE IF NOT EXISTS usuarios (
  id             SERIAL PRIMARY KEY,
  nombre         TEXT NOT NULL,
  email          TEXT NOT NULL UNIQUE,
  password_hash  TEXT NOT NULL,
  rol            TEXT NOT NULL CHECK (rol IN ('admin', 'instructor', 'estudiante')),
  estado         TEXT NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo', 'inactivo')),
  carnet         TEXT,
  especialidad   TEXT,
  carrera        TEXT,
  sede           TEXT,
  creado_en      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cursos (
  id             SERIAL PRIMARY KEY,
  codigo         TEXT NOT NULL UNIQUE,
  nombre         TEXT NOT NULL,
  carrera        TEXT,
  instructor_id  INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  creditos       INTEGER NOT NULL DEFAULT 0,
  duracion       TEXT,
  estado         TEXT NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo', 'inactivo')),
  descripcion    TEXT
);

CREATE TABLE IF NOT EXISTS inscripciones (
  id             SERIAL PRIMARY KEY,
  estudiante_id  INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  curso_id       INTEGER NOT NULL REFERENCES cursos(id) ON DELETE CASCADE,
  fecha          DATE NOT NULL DEFAULT CURRENT_DATE,
  periodo        TEXT,
  estado         TEXT NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo', 'anulado'))
);

CREATE TABLE IF NOT EXISTS notas (
  id             SERIAL PRIMARY KEY,
  estudiante_id  INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  curso_id       INTEGER NOT NULL REFERENCES cursos(id) ON DELETE CASCADE,
  parcial1       NUMERIC(5, 2) NOT NULL DEFAULT 0,
  parcial2       NUMERIC(5, 2) NOT NULL DEFAULT 0,
  final          NUMERIC(5, 2) NOT NULL DEFAULT 0,
  promedio       NUMERIC(5, 2),
  estado         TEXT NOT NULL DEFAULT 'reprobado' CHECK (estado IN ('aprobado', 'reprobado'))
);

CREATE TABLE IF NOT EXISTS tareas (
  id              SERIAL PRIMARY KEY,
  curso_id        INTEGER NOT NULL REFERENCES cursos(id) ON DELETE CASCADE,
  titulo          TEXT NOT NULL,
  tipo            TEXT NOT NULL DEFAULT 'tarea' CHECK (tipo IN ('tarea', 'examen', 'practica', 'proyecto')),
  descripcion     TEXT,
  fecha_limite    DATE,
  puntos          INTEGER NOT NULL DEFAULT 100,
  creado_por      INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  fecha_creacion  DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS entregas (
  id              SERIAL PRIMARY KEY,
  tarea_id        INTEGER NOT NULL REFERENCES tareas(id) ON DELETE CASCADE,
  estudiante_id   INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  comentario      TEXT,
  archivo         TEXT,
  fecha_entrega   DATE NOT NULL DEFAULT CURRENT_DATE,
  estado          TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'revisado', 'rechazado')),
  nota            NUMERIC(5, 2),
  feedback        TEXT
);

CREATE TABLE IF NOT EXISTS anuncios (
  id         SERIAL PRIMARY KEY,
  titulo     TEXT NOT NULL,
  tipo       TEXT NOT NULL DEFAULT 'info' CHECK (tipo IN ('academico', 'info', 'urgente')),
  contenido  TEXT NOT NULL,
  autor      TEXT,
  fecha      TEXT
);

CREATE TABLE IF NOT EXISTS registros_asistencia (
  id          SERIAL PRIMARY KEY,
  curso_id    INTEGER NOT NULL REFERENCES cursos(id) ON DELETE CASCADE,
  fecha       DATE NOT NULL,
  sesion      TEXT,
  creado_por  INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  detalle     JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS solicitudes_licencia (
  id               SERIAL PRIMARY KEY,
  estudiante_id    INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  curso_id         INTEGER NOT NULL REFERENCES cursos(id) ON DELETE CASCADE,
  fecha_inicio     DATE NOT NULL,
  fecha_fin        DATE NOT NULL,
  motivo           TEXT NOT NULL,
  documento        TEXT,
  estado           TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'aprobado', 'rechazado')),
  revisado_por     INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  fecha_solicitud  DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS asistencia (
  id             SERIAL PRIMARY KEY,
  estudiante_id  INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  curso_id       INTEGER NOT NULL REFERENCES cursos(id) ON DELETE CASCADE,
  total_clases   INTEGER NOT NULL DEFAULT 0,
  asistidas      INTEGER NOT NULL DEFAULT 0,
  porcentaje     NUMERIC(5, 2) NOT NULL DEFAULT 0,
  UNIQUE (estudiante_id, curso_id)
);

CREATE INDEX IF NOT EXISTS idx_usuarios_rol ON usuarios (rol);
CREATE INDEX IF NOT EXISTS idx_inscripciones_estudiante ON inscripciones (estudiante_id);
CREATE INDEX IF NOT EXISTS idx_notas_estudiante ON notas (estudiante_id);
CREATE INDEX IF NOT EXISTS idx_entregas_estudiante ON entregas (estudiante_id);

CREATE TABLE IF NOT EXISTS preinscripciones (
  id          SERIAL PRIMARY KEY,
  nombre      TEXT NOT NULL,
  telefono    TEXT,
  email       TEXT NOT NULL,
  carrera     TEXT,
  sede        TEXT,
  mensaje     TEXT,
  estado      TEXT NOT NULL DEFAULT 'nuevo' CHECK (estado IN ('nuevo','contactado','inscrito','descartado')),
  creado_en   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_preinscripciones_estado ON preinscripciones (estado);

CREATE TABLE IF NOT EXISTS tokens_reset (
  id          SERIAL PRIMARY KEY,
  usuario_id  INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  token       TEXT NOT NULL UNIQUE,
  expira_en   TIMESTAMPTZ NOT NULL,
  usado       BOOLEAN NOT NULL DEFAULT FALSE,
  creado_en   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);