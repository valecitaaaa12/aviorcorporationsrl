/* ============================================================
   AVIOR — Rutas de recursos (CRUD) del Sistema Académico
   ============================================================ */

const bcrypt = require('bcryptjs');
const { crudRouter } = require('./crud');
const v = require('../utils/validations');

const SELECT_USUARIO = 'id, nombre, email, rol, estado, carnet, especialidad, carrera, sede';

async function hashPassword(data) {
  if (!data.password) return data;
  const { password, ...resto } = data;
  return { ...resto, password_hash: await bcrypt.hash(password, 10) };
}

const usuarios = crudRouter({
  table: 'usuarios',
  fields: ['nombre', 'email', 'password', 'rol', 'estado', 'carnet', 'especialidad', 'carrera', 'sede'],
  select: SELECT_USUARIO,
  validate: v.validateUsuario,
  roles: { create: ['admin'], update: ['admin'], delete: ['admin'] },
  hooks: { beforeCreate: hashPassword, beforeUpdate: hashPassword },
});

const cursos = crudRouter({
  table: 'cursos',
  fields: ['codigo', 'nombre', 'carrera', 'instructor_id', 'creditos', 'duracion', 'estado', 'descripcion'],
  validate: v.validateCurso,
  roles: { create: ['admin'], update: ['admin'], delete: ['admin'] },
});

const inscripciones = crudRouter({
  table: 'inscripciones',
  fields: ['estudiante_id', 'curso_id', 'fecha', 'periodo', 'estado'],
  validate: v.validateInscripcion,
  roles: { create: ['admin'], update: ['admin'], delete: ['admin'] },
});

const notas = crudRouter({
  table: 'notas',
  fields: ['estudiante_id', 'curso_id', 'parcial1', 'parcial2', 'final', 'promedio', 'estado'],
  validate: v.validateNota,
  roles: { create: ['admin', 'instructor'], update: ['admin', 'instructor'], delete: ['admin'] },
});

const tareas = crudRouter({
  table: 'tareas',
  fields: ['curso_id', 'titulo', 'tipo', 'descripcion', 'fecha_limite', 'puntos', 'creado_por', 'fecha_creacion'],
  validate: v.validateTarea,
  roles: { create: ['admin', 'instructor'], update: ['admin', 'instructor'], delete: ['admin', 'instructor'] },
});

const entregas = crudRouter({
  table: 'entregas',
  fields: ['tarea_id', 'estudiante_id', 'comentario', 'archivo', 'fecha_entrega', 'estado', 'nota', 'feedback'],
  validate: v.validateEntrega,
  roles: {
    create: ['admin', 'instructor', 'estudiante'],
    update: ['admin', 'instructor'],
    delete: ['admin', 'instructor'],
  },
});

const anuncios = crudRouter({
  table: 'anuncios',
  fields: ['titulo', 'tipo', 'contenido', 'autor', 'fecha'],
  validate: v.validateAnuncio,
  roles: { create: ['admin', 'instructor'], update: ['admin', 'instructor'], delete: ['admin'] },
});

const asistencia = crudRouter({
  table: 'asistencia',
  fields: ['estudiante_id', 'curso_id', 'total_clases', 'asistidas', 'porcentaje'],
  validate: v.validateAsistencia,
  roles: { create: ['admin', 'instructor'], update: ['admin', 'instructor'], delete: ['admin'] },
});

const registros = crudRouter({
  table: 'registros_asistencia',
  fields: ['curso_id', 'fecha', 'sesion', 'creado_por', 'detalle'],
  validate: v.validateRegistro,
  roles: { create: ['admin', 'instructor'], update: ['admin', 'instructor'], delete: ['admin', 'instructor'] },
});

const licencias = crudRouter({
  table: 'solicitudes_licencia',
  fields: ['estudiante_id', 'curso_id', 'fecha_inicio', 'fecha_fin', 'motivo', 'documento', 'estado', 'revisado_por', 'fecha_solicitud'],
  validate: v.validateLicencia,
  roles: {
    create: ['admin', 'instructor', 'estudiante'],
    update: ['admin', 'instructor'],
    delete: ['admin'],
  },
});

module.exports = {
  usuarios,
  cursos,
  inscripciones,
  notas,
  tareas,
  entregas,
  anuncios,
  asistencia,
  registros,
  licencias,
};
