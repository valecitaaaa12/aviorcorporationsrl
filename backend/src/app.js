/* ============================================================
   AVIOR — Aplicación Express
   ============================================================ */

const express = require('express');
const cors = require('cors');
const authRouter = require('./routes/auth');
const passwordRouter = require('./routes/password');
const preinscripcionRouter = require('./routes/preinscripcion');
const dbRouter = require('./routes/db');
const r = require('./routes/recursos');

const app = express();

app.disable('x-powered-by');
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'avior-academico-api',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRouter);
app.use('/api/auth', passwordRouter);
app.use('/api/preinscripcion', preinscripcionRouter);
app.use('/api/db', dbRouter);
app.use('/api/usuarios', r.usuarios);
app.use('/api/cursos', r.cursos);
app.use('/api/inscripciones', r.inscripciones);
app.use('/api/notas', r.notas);
app.use('/api/tareas', r.tareas);
app.use('/api/entregas', r.entregas);
app.use('/api/anuncios', r.anuncios);
app.use('/api/asistencia', r.asistencia);
app.use('/api/registros-asistencia', r.registros);
app.use('/api/licencias', r.licencias);

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  let mensaje = 'Error interno del servidor';
  if (err.code === '23505') mensaje = 'Ya existe un registro con ese valor único (correo o código).';
  if (err.code === '23503') mensaje = 'El registro referencia datos que no existen.';
  if (err.code === '22P02') mensaje = 'Formato de dato inválido.';
  res.status(500).json({ error: mensaje });
});

module.exports = app;
