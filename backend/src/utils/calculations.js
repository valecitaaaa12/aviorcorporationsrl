/* ============================================================
   AVIOR — Cálculos académicos (API)
   ============================================================ */

/** Redondea a N decimales evitando errores de punto flotante. */
function redondear(valor, decimales = 2) {
  const factor = 10 ** decimales;
  const num = Number(valor);
  const signo = num < 0 ? -1 : 1;
  return (signo * Math.round((Math.abs(num) + Number.EPSILON) * factor)) / factor;
}

/** Promedio de parcial 1, parcial 2 y examen final (1 decimal). */
function calcPromedio(parcial1, parcial2, final) {
  const notas = [parcial1, parcial2, final].map(Number);
  if (notas.some((n) => !Number.isFinite(n))) return null;
  return redondear((notas[0] + notas[1] + notas[2]) / 3, 1);
}

/** Estado según la nota mínima de aprobación (51/100). */
function estadoNota(promedio) {
  if (promedio === null || promedio === undefined || !Number.isFinite(Number(promedio))) return '';
  return Number(promedio) >= 51 ? 'aprobado' : 'reprobado';
}

/** Porcentaje de asistencia acotado entre 0 y 100. */
function porcentajeAsistencia(asistidas, totalClases) {
  const asistidasNum = Number(asistidas);
  const totalNum = Number(totalClases);
  if (!Number.isFinite(asistidasNum) || !Number.isFinite(totalNum) || totalNum <= 0) return 0;
  const pct = (asistidasNum / totalNum) * 100;
  return redondear(Math.min(100, Math.max(0, pct)), 1);
}

/** Nivel de riesgo según el porcentaje de asistencia. */
function nivelAsistencia(porcentaje) {
  const pct = Number(porcentaje);
  if (!Number.isFinite(pct)) return 'sin-datos';
  if (pct >= 75) return 'ok';
  if (pct >= 60) return 'alerta';
  return 'critico';
}

/** Promedio de un conjunto de notas ya calculadas. */
function promedioCurso(notas = []) {
  if (!Array.isArray(notas) || notas.length === 0) return null;
  const validas = notas.map((n) => Number(n && n.promedio !== undefined ? n.promedio : n)).filter(Number.isFinite);
  if (!validas.length) return null;
  return redondear(validas.reduce((acc, n) => acc + n, 0) / validas.length, 1);
}

/** Fecha ISO (YYYY-MM-DD) a formato corto DD/MM/YYYY. */
function fechaCorta(iso = '') {
  if (!iso) return '—';
  const [anio, mes, dia] = String(iso).split('-');
  return dia && mes && anio ? `${dia}/${mes}/${anio}` : String(iso);
}

module.exports = {
  redondear,
  calcPromedio,
  estadoNota,
  porcentajeAsistencia,
  nivelAsistencia,
  promedioCurso,
  fechaCorta,
};
