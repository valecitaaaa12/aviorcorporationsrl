/* ============================================================
   AVIOR — Galería con carrusel (vanilla, sin dependencias)
   Imágenes: imagenes/galeria/avior1..avior34.jpeg
   ============================================================ */
(function () {
  var CAPTIONS = [
    'Formación aeronáutica en AVIOR Corporation', 'Nuestras aulas y laboratorios',
    'Instructores certificados DGAC', 'Simuladores de vuelo avanzados',
    'Prácticas reales de cabina', 'Egresados de Tripulante de Cabina',
    'Entrenamiento de emergencias', 'Flota de entrenamiento AVIOR',
    'Ceremonia de graduación', 'Nuestra comunidad estudiantil',
    'Operaciones en aeródromo', 'Sede Central La Paz', 'Sede Cochabamba',
    'Sede Tarija', 'Sede Sucre', 'Convenios con líneas aéreas',
    'Práctica de ditching en piscina', 'Combate al fuego en cabina',
    'Despachadores de vuelo en práctica', 'Planificación de vuelo',
    'Meteorología aeronáutica', 'Navegación aérea', 'Biblioteca y materiales',
    'Vida estudiantil AVIOR', 'Certificación RAB 141 / 142',
    'Sistema de Gestión de Calidad', 'Alianzas estratégicas',
    'Nuestros pilotos en formación', 'Vuelos de instrucción',
    'La aviación como estilo de vida', 'Visión: líderes en aviación civil',
    'Valores institucionales', 'AVIOR Corporation S.R.L.',
    'Formando los profesionales del aire',
  ];
  var TOTAL = 34;
  var DESTACADAS = [1, 4, 5, 7, 9, 18, 23, 29];

  var track = document.getElementById('vTrack');
  var grid = document.getElementById('vGrid');
  var dots = document.getElementById('vDots');
  if (!track) return;

  var slides = DESTACADAS.map(function (n) {
    return { src: 'imagenes/galeria/avior' + n + '.jpeg', cap: CAPTIONS[n - 1] };
  });
  var idx = 0, timer = null;

  slides.forEach(function (s, i) {
    var fig = document.createElement('figure');
    fig.className = 'v-carousel-slide';
    fig.innerHTML = '<img src="' + s.src + '" alt="' + s.cap + '" loading="' + (i === 0 ? 'eager' : 'lazy') + '">' +
      '<figcaption><span>' + s.cap + '</span><small>AVIOR Corporation S.R.L.</small></figcaption>';
    track.appendChild(fig);
    var d = document.createElement('button');
    d.className = 'v-carousel-dot' + (i === 0 ? ' active' : '');
    d.setAttribute('aria-label', 'Ir a imagen ' + (i + 1));
    d.addEventListener('click', function () { go(i); });
    dots.appendChild(d);
  });

  for (var n = 1; n <= TOTAL; n++) {
    var b = document.createElement('button');
    b.className = 'v-galeria-item';
    b.title = CAPTIONS[n - 1];
    b.innerHTML = '<img src="imagenes/galeria/avior' + n + '.jpeg" alt="' + CAPTIONS[n - 1] + '" loading="lazy">';
    grid.appendChild(b);
  }

  function go(i) {
    idx = (i + slides.length) % slides.length;
    track.style.transform = 'translateX(-' + idx * 100 + '%)';
    Array.prototype.forEach.call(dots.children, function (d, j) {
      d.classList.toggle('active', j === idx);
    });
    restart();
  }
  function restart() {
    if (timer) clearInterval(timer);
    timer = setInterval(function () { go(idx + 1); }, 4500);
  }

  document.getElementById('vPrev').addEventListener('click', function () { go(idx - 1); });
  document.getElementById('vNext').addEventListener('click', function () { go(idx + 1); });

  var box = document.getElementById('vCarousel');
  box.addEventListener('mouseenter', function () { if (timer) clearInterval(timer); timer = null; });
  box.addEventListener('mouseleave', restart);

  var tx = null;
  box.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; if (timer) clearInterval(timer); }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (tx !== null) {
      var dx = e.changedTouches[0].clientX - tx;
      if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1));
    }
    tx = null;
  }, { passive: true });

  restart();
})();
