/* ============================================================
   AVIOR — Seed: carga los datos demo del Sistema Académico
   Uso: npm run seed
   ============================================================ */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('./pool');
const { migrate } = require('./migrate');
const data = require('./seed-data');

async function seedDatabase(db = pool) {
  await migrate(db);

  await db.query(`
    TRUNCATE TABLE entregas, notas, inscripciones, tareas, registros_asistencia,
      solicitudes_licencia, asistencia, cursos, usuarios RESTART IDENTITY CASCADE
  `);

  for (const u of data.USUARIOS) {
    const hash = await bcrypt.hash(u.password, 10);
    await db.query(
      `INSERT INTO usuarios (id, nombre, email, password_hash, rol, estado, carnet, especialidad, carrera, sede)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [u.id, u.nombre, u.email, hash, u.rol, u.estado, u.carnet || null, u.especialidad || null, u.carrera || null, u.sede || null]
    );
  }

  for (const c of data.CURSOS) {
    await db.query(
      `INSERT INTO cursos (id, codigo, nombre, carrera, instructor_id, creditos, duracion, estado, descripcion)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [c.id, c.codigo, c.nombre, c.carrera, c.instructor_id, c.creditos, c.duracion, c.estado, c.descripcion]
    );
  }

  for (const i of data.INSCRIPCIONES) {
    await db.query(
      `INSERT INTO inscripciones (id, estudiante_id, curso_id, fecha, periodo, estado)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [i.id, i.estudiante_id, i.curso_id, i.fecha, i.periodo, i.estado]
    );
  }

  for (const n of data.NOTAS) {
    await db.query(
      `INSERT INTO notas (id, estudiante_id, curso_id, parcial1, parcial2, final, promedio, estado)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [n.id, n.estudiante_id, n.curso_id, n.parcial1, n.parcial2, n.final, n.promedio, n.estado]
    );
  }

  for (const t of data.TAREAS) {
    await db.query(
      `INSERT INTO tareas (id, curso_id, titulo, tipo, descripcion, fecha_limite, puntos, creado_por, fecha_creacion)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [t.id, t.curso_id, t.titulo, t.tipo, t.descripcion, t.fecha_limite, t.puntos, t.creado_por, t.fecha_creacion]
    );
  }

  for (const e of data.ENTREGAS) {
    await db.query(
      `INSERT INTO entregas (id, tarea_id, estudiante_id, comentario, archivo, fecha_entrega, estado, nota, feedback)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [e.id, e.tarea_id, e.estudiante_id, e.comentario, e.archivo, e.fecha_entrega, e.estado, e.nota, e.feedback]
    );
  }

  for (const a of data.ANUNCIOS) {
    await db.query(
      `INSERT INTO anuncios (id, titulo, tipo, contenido, autor, fecha)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [a.id, a.titulo, a.tipo, a.contenido, a.autor, a.fecha]
    );
  }

  for (const r of data.REGISTROS_ASISTENCIA) {
    await db.query(
      `INSERT INTO registros_asistencia (id, curso_id, fecha, sesion, creado_por, detalle)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
      [r.id, r.curso_id, r.fecha, r.sesion, r.creado_por, JSON.stringify(r.detalle)]
    );
  }

  for (const l of data.SOLICITUDES_LICENCIA) {
    await db.query(
      `INSERT INTO solicitudes_licencia (id, estudiante_id, curso_id, fecha_inicio, fecha_fin, motivo, documento, estado, revisado_por, fecha_solicitud)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [l.id, l.estudiante_id, l.curso_id, l.fecha_inicio, l.fecha_fin, l.motivo, l.documento, l.estado, l.revisado_por, l.fecha_solicitud]
    );
  }

  for (const a of data.ASISTENCIA) {
    await db.query(
      `INSERT INTO asistencia (id, estudiante_id, curso_id, total_clases, asistidas, porcentaje)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [a.id, a.estudiante_id, a.curso_id, a.total_clases, a.asistidas, a.porcentaje]
    );
  }

  // Sincroniza las secuencias tras insertar ids explícitos
  for (const tabla of ['usuarios', 'cursos', 'inscripciones', 'notas', 'tareas', 'entregas', 'anuncios', 'registros_asistencia', 'solicitudes_licencia', 'asistencia']) {
    await db.query(
      `SELECT setval(pg_get_serial_sequence('${tabla}', 'id'), COALESCE((SELECT MAX(id) FROM ${tabla}), 1))`
    );
  }
}

if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('✅ Datos demo del Sistema Académico AVIOR cargados correctamente.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('❌ Error al cargar los datos demo:', err.message);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
