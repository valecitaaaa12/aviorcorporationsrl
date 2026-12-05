/* ============================================================
   AVIOR — Validaciones de dominio (API)
   Cada validador devuelve un arreglo de mensajes de error.
   ============================================================ */

const ROLES = ['admin', 'instructor', 'estudiante'];

function isEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

function isIsoDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime());
}

function isNumberInRange(value, min, max) {
  const n = Number(value);
  return Number.isFinite(n) && n >= min && n <= max;
}

function textoRequerido(value, min = 3) {
  return typeof value === 'string' && value.trim().length >= min;
}

function validateLogin({ email, password } = {}) {
  const errors = [];
  if (!isEmail(email)) errors.push('El correo electrónico no es válido.');
  if (typeof password !== 'string' || password.length < 6) {
    errors.push('La contraseña debe tener al menos 6 caracteres.');
  }
  return errors;
}

function validateUsuario(data = {}, mode = 'create') {
  const errors = [];
  if (mode === 'create' || data.nombre !== undefined) {
    if (!textoRequerido(data.nombre, 3)) errors.push('El nombre debe tener al menos 3 caracteres.');
  }
  if (mode === 'create' || data.email !== undefined) {
    if (!isEmail(data.email)) errors.push('El correo electrónico no es válido.');
  }
  if (mode === 'create') {
    if (typeof data.password !== 'string' || data.password.length < 6) {
      errors.push('La contraseña debe tener al menos 6 caracteres.');
    }
  } else if (data.password !== undefined && (typeof data.password !== 'string' || data.password.length < 6)) {
    errors.push('La nueva contraseña debe tener al menos 6 caracteres.');
  }
  if (mode === 'create' || data.rol !== undefined) {
    if (!ROLES.includes(data.rol)) errors.push('El rol debe ser admin, instructor o estudiante.');
  }
  if (data.estado !== undefined && !['activo', 'inactivo'].includes(data.estado)) {
    errors.push('El estado debe ser activo o inactivo.');
  }
  return errors;
}

function validateCurso(data = {}, mode = 'create') {
  const errors = [];
  if (mode === 'create' || data.nombre !== undefined) {
    if (!textoRequerido(data.nombre, 3)) errors.push('El nombre del curso debe tener al menos 3 caracteres.');
  }
  if (mode === 'create' || data.codigo !== undefined) {
    if (!textoRequerido(data.codigo, 3)) errors.push('El código del curso debe tener al menos 3 caracteres.');
  }
  if (data.creditos !== undefined && !isNumberInRange(data.creditos, 0, 30)) {
    errors.push('Los créditos deben estar entre 0 y 30.');
  }
  if (data.estado !== undefined && !['activo', 'inactivo'].includes(data.estado)) {
    errors.push('El estado del curso debe ser activo o inactivo.');
  }
  return errors;
}

function validateInscripcion(data = {}, mode = 'create') {
  const errors = [];
  if (mode === 'create') {
    if (!Number.isInteger(Number(data.estudiante_id))) errors.push('Selecciona un estudiante válido.');
    if (!Number.isInteger(Number(data.curso_id))) errors.push('Selecciona un curso válido.');
  }
  if (data.fecha !== undefined && data.fecha !== '' && !isIsoDate(data.fecha)) {
    errors.push('La fecha de inscripción no es válida (YYYY-MM-DD).');
  }
  if (data.estado !== undefined && !['activo', 'anulado'].includes(data.estado)) {
    errors.push('El estado de la inscripción debe ser activo o anulado.');
  }
  return errors;
}

function validateNota(data = {}, mode = 'create') {
  const errors = [];
  if (mode === 'create') {
    if (!Number.isInteger(Number(data.estudiante_id))) errors.push('Selecciona un estudiante válido.');
    if (!Number.isInteger(Number(data.curso_id))) errors.push('Selecciona un curso válido.');
  }
  ['parcial1', 'parcial2', 'final'].forEach((campo) => {
    if (data[campo] === undefined) {
      if (mode === 'create') errors.push(`La nota ${campo} es obligatoria.`);
      return;
    }
    if (!isNumberInRange(data[campo], 0, 100)) errors.push(`La nota ${campo} debe estar entre 0 y 100.`);
  });
  if (data.promedio !== undefined && data.promedio !== null && !isNumberInRange(data.promedio, 0, 100)) {
    errors.push('El promedio debe estar entre 0 y 100.');
  }
  if (data.estado !== undefined && data.estado !== '' && !['aprobado', 'reprobado'].includes(data.estado)) {
    errors.push('El estado de la nota debe ser aprobado o reprobado.');
  }
  return errors;
}

function validateTarea(data = {}, mode = 'create') {
  const errors = [];
  if (mode === 'create' || data.titulo !== undefined) {
    if (!textoRequerido(data.titulo, 4)) errors.push('El título de la tarea debe tener al menos 4 caracteres.');
  }
  if (mode === 'create' && !Number.isInteger(Number(data.curso_id))) {
    errors.push('Selecciona un curso válido.');
  }
  if (data.puntos !== undefined && !isNumberInRange(data.puntos, 1, 1000)) {
    errors.push('Los puntos deben estar entre 1 y 1000.');
  }
  if (data.fecha_limite !== undefined && data.fecha_limite !== '' && !isIsoDate(data.fecha_limite)) {
    errors.push('La fecha límite no es válida (YYYY-MM-DD).');
  }
  if (data.tipo !== undefined && !['tarea', 'examen', 'practica', 'proyecto'].includes(data.tipo)) {
    errors.push('El tipo debe ser tarea, examen, practica o proyecto.');
  }
  return errors;
}

function validateEntrega(data = {}, mode = 'create') {
  const errors = [];
  if (mode === 'create') {
    if (!Number.isInteger(Number(data.tarea_id))) errors.push('Selecciona una tarea válida.');
    if (!Number.isInteger(Number(data.estudiante_id))) errors.push('Selecciona un estudiante válido.');
  }
  if (data.nota !== undefined && data.nota !== null && !isNumberInRange(data.nota, 0, 100)) {
    errors.push('La nota debe estar entre 0 y 100.');
  }
  if (data.estado !== undefined && !['pendiente', 'revisado', 'rechazado'].includes(data.estado)) {
    errors.push('El estado de la entrega debe ser pendiente, revisado o rechazado.');
  }
  return errors;
}

function validateAnuncio(data = {}, mode = 'create') {
  const errors = [];
  if (mode === 'create' || data.titulo !== undefined) {
    if (!textoRequerido(data.titulo, 4)) errors.push('El título debe tener al menos 4 caracteres.');
  }
  if (mode === 'create' || data.contenido !== undefined) {
    if (!textoRequerido(data.contenido, 10)) errors.push('El contenido debe tener al menos 10 caracteres.');
  }
  if (data.tipo !== undefined && !['academico', 'info', 'urgente'].includes(data.tipo)) {
    errors.push('El tipo de anuncio debe ser academico, info o urgente.');
  }
  return errors;
}

function validateAsistencia(data = {}, mode = 'create') {
  const errors = [];
  if (mode === 'create') {
    if (!Number.isInteger(Number(data.estudiante_id))) errors.push('Selecciona un estudiante válido.');
    if (!Number.isInteger(Number(data.curso_id))) errors.push('Selecciona un curso válido.');
  }
  if (data.total_clases !== undefined && !isNumberInRange(data.total_clases, 0, 500)) {
    errors.push('El total de clases debe estar entre 0 y 500.');
  }
  if (data.asistidas !== undefined && !isNumberInRange(data.asistidas, 0, 500)) {
    errors.push('Las clases asistidas deben estar entre 0 y 500.');
  }
  if (data.porcentaje !== undefined && !isNumberInRange(data.porcentaje, 0, 100)) {
    errors.push('El porcentaje debe estar entre 0 y 100.');
  }
  return errors;
}

function validateRegistro(data = {}, mode = 'create') {
  const errors = [];
  if (mode === 'create') {
    if (!Number.isInteger(Number(data.curso_id))) errors.push('Selecciona un curso válido.');
    if (!isIsoDate(data.fecha)) errors.push('La fecha del registro no es válida (YYYY-MM-DD).');
  }
  if (data.sesion !== undefined && data.sesion !== null && !textoRequerido(data.sesion, 3)) {
    errors.push('El nombre de la sesión debe tener al menos 3 caracteres.');
  }
  if (data.detalle !== undefined && !Array.isArray(data.detalle)) {
    errors.push('El detalle de asistencia debe ser una lista.');
  }
  return errors;
}

function validateLicencia(data = {}, mode = 'create') {
  const errors = [];
  if (mode === 'create') {
    if (!Number.isInteger(Number(data.estudiante_id))) errors.push('Selecciona un estudiante válido.');
    if (!Number.isInteger(Number(data.curso_id))) errors.push('Selecciona un curso válido.');
    if (!isIsoDate(data.fecha_inicio)) errors.push('La fecha de inicio no es válida.');
    if (!isIsoDate(data.fecha_fin)) errors.push('La fecha de fin no es válida.');
    if (isIsoDate(data.fecha_inicio) && isIsoDate(data.fecha_fin) && data.fecha_fin < data.fecha_inicio) {
      errors.push('La fecha de fin no puede ser anterior a la de inicio.');
    }
    if (!textoRequerido(data.motivo, 5)) errors.push('El motivo debe tener al menos 5 caracteres.');
  }
  if (data.estado !== undefined && !['pendiente', 'aprobado', 'rechazado'].includes(data.estado)) {
    errors.push('El estado de la licencia debe ser pendiente, aprobado o rechazado.');
  }
  return errors;
}

module.exports = {
  ROLES,
  isEmail,
  isIsoDate,
  isNumberInRange,
  validateLogin,
  validateUsuario,
  validateCurso,
  validateInscripcion,
  validateNota,
  validateTarea,
  validateEntrega,
  validateAnuncio,
  validateAsistencia,
  validateRegistro,
  validateLicencia,
};
