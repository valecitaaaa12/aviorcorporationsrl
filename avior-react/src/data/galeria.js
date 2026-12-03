/* ============================================================
   AVIOR Corporation SRL — Galería institucional
   Imágenes renombradas desde aviorimagenes (whatsapp) a avior1..34
   ============================================================ */

const CAPTIONS = [
  'Formación aeronáutica en AVIOR Corporation',
  'Nuestras aulas y laboratorios',
  'Instructores certificados DGAC',
  'Simuladores de vuelo avanzados',
  'Prácticas reales de cabina',
  'Egresados de Tripulante de Cabina',
  'Entrenamiento de emergencias',
  'Flota de entrenamiento AVIOR',
  'Ceremonia de graduación',
  'Nuestra comunidad estudiantil',
  'Operaciones en aeródromo',
  'Sede Central La Paz',
  'Sede Cochabamba',
  'Sede Tarija',
  'Sede Sucre',
  'Convenios con líneas aéreas',
  'Práctica de ditching en piscina',
  'Combate al fuego en cabina',
  'Despachadores de vuelo en práctica',
  'Planificación de vuelo',
  'Meteorología aeronáutica',
  'Navegación aérea',
  'Biblioteca y materiales',
  'Vida estudiantil AVIOR',
  'Certificación RAB 141 / 142',
  'Sistema de Gestión de Calidad',
  'Alianzas estratégicas',
  'Nuestros pilotos en formación',
  'Vuelos de instrucción',
  'La aviación como estilo de vida',
  'Visión: líderes en aviación civil',
  'Valores institucionales',
  'AVIOR Corporation S.R.L.',
  'Formando los profesionales del aire',
];

export const GALERIA = Array.from({ length: CAPTIONS.length }, (_, i) => ({
  src: `/imagenes/avior${i + 1}.jpeg`,
  alt: `AVIOR Corporation — ${CAPTIONS[i]}`,
  caption: CAPTIONS[i],
  sub: 'AVIOR Corporation S.R.L. · Centro de Instrucción Aeronáutica Civil',
}));

export const GALERIA_DESTACADA = [
  GALERIA[0], GALERIA[3], GALERIA[4], GALERIA[6], GALERIA[8], GALERIA[17], GALERIA[22], GALERIA[28],
];
