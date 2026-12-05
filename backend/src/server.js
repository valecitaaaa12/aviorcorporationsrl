/* ============================================================
   AVIOR — Servidor HTTP
   ============================================================ */

require('dotenv').config();
const app = require('./app');
const { migrate, estaVacia } = require('./db/migrate');
const { seedDatabase } = require('./db/seed');

const PORT = Number(process.env.PORT || 5000);

async function prepararBaseDeDatos() {
  if (process.env.AUTO_MIGRATE === 'false') return;
  try {
    await migrate();
    if (process.env.SEED_DEMO !== 'false' && (await estaVacia())) {
      await seedDatabase();
      console.log('🌱 Datos demo cargados automáticamente.');
    }
  } catch (err) {
    console.error('⚠️  No se pudo preparar la base de datos:', err.message);
  }
}

async function iniciar() {
  await prepararBaseDeDatos();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🛫 AVIOR API escuchando en http://0.0.0.0:${PORT} (health: /api/health)`);
  });
}

iniciar();

module.exports = app;
