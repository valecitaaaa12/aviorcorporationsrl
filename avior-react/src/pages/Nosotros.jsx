import PageHero from '../components/PageHero.jsx';
import Carousel from '../components/Carousel.jsx';
import SEO from '../components/SEO.jsx';
import { Reveal, SectionTitle, Icon } from '../components/ui.jsx';
import { GALERIA_NOSOTROS } from '../data/galeria.js';

const VALORES = [
  { icon: 'award', titulo: 'Responsabilidad', desc: 'Cumplimos nuestros compromisos con determinación y acción planificada.' },
  { icon: 'users', titulo: 'Respeto', desc: 'Trabajamos en equipo con aprecio por la diversidad de las personas.' },
  { icon: 'shield', titulo: 'Ética', desc: 'Comportamiento reflexivo hacia un fin positivo para las personas y el medioambiente.' },
  { icon: 'check', titulo: 'Profesionalismo', desc: 'Equipo asertivo y competente que brinda servicios educativos de excelencia.' },
];

const HITOS = [
  { ano: '2010', texto: 'Fundación de AVIOR Corporation S.R.L. en La Paz con la primera cohorte de Tripulantes de Cabina.' },
  { ano: '2014', texto: 'Habilitación RAB 141 como Centro de Instrucción de Aeronáutica Civil por la DGAC.' },
  { ano: '2018', texto: 'Apertura de sedes satélite en Cochabamba, Tarija y Sucre. Doble habilitación BOEING 737 / AVRO RJ.' },
  { ano: '2026', texto: 'Más de 1,200 egresados operando en las principales líneas aéreas del continente.' },
];

const NORMAS = [
  { icon: 'file',     code: 'RAB 141',     desc: 'Centros de Instrucción de Aeronáutica Civil aprobados por la autoridad.' },
  { icon: 'landmark', code: 'DGAC',        desc: 'Certificados y supervisados por la Dirección General de Aeronáutica Civil.' },
  { icon: 'globe',    code: 'OACI',        desc: 'Manuales y procedimientos alineados a estándares internacionales.' },
  { icon: 'chart',    code: 'Sistema SGC', desc: 'Gestión de Calidad con auditorías internas y mejora continua.' },
  { icon: 'shield',   code: 'Ley 2902',    desc: 'Ley de Aeronáutica Civil de Bolivia del 29 de octubre de 2004.' },
  { icon: 'check',    code: 'RAB 142',     desc: 'Instructores calificados con evaluaciones periódicas de desempeño.' },
];

export default function Nosotros() {
  return (
    <main>
      <SEO title="Conócenos" description="Conoce la historia, misión, visión y valores de AVIOR Corporation S.R.L., la escuela de aviación más grande de Bolivia con más de 15 años formando pilotos y tripulantes." url="/nosotros" />
      <PageHero
        breadcrumb="Conócenos"
        title="Sobre"
        span="AVIOR"
        subtitle="Una entidad educativa legalmente establecida, avalada por la DGAC Bolivia, líder en formación aeronáutica."
      />

      <section className="section">
        <div className="container">

          {/* ── Intro con imagen lateral ── */}
          <Reveal className="nosotros-intro-grid">
            <div className="nosotros-intro-text">
              <h3>Líderes en Formación Aeronáutica Boliviana</h3>
              <p>
                AVIOR Corporation S.R.L. es una entidad educativa privada, legalmente establecida y
                reconocida por el Estado Plurinacional de Bolivia, avalada por la Dirección General de
                Aeronáutica Civil (DGAC) bajo la normativa RAB 141 y 142. Con más de 15 años de
                trayectoria, nuestros programas de alta calidad académica forman profesionales de la
                aviación comercial capaces de responder a las exigencias del mercado aeronáutico
                nacional e internacional.
              </p>
              <p>
                Somos la única escuela de Bolivia con doble habilitación aeronáutica (BOEING 737 CL/NG
                y AVRO RJ 70/85/100) y la de mayor cobertura nacional con sedes en La Paz,
                Cochabamba, Tarija y Sucre.
              </p>
            </div>
            <div className="nosotros-intro-img">
              <img
                src="/imagenes/avior29.jpeg"
                alt="Egresados AVIOR Corporation en aeropuerto"
                loading="lazy"
              />
            </div>
          </Reveal>

          {/* ── Misión / Visión ── */}
          <div className="mission-grid">
            <Reveal className="mission-card accent">
              <div className="about-card-icon"><Icon name="award" size={22} /></div>
              <h4>Misión</h4>
              <p>Comprometidos con la formación y desarrollo profesional de Pilotos y Personal Técnico Aeronáutico altamente calificados, trabajando de manera permanente para formar los mejores profesionales de la Aviación boliviana.</p>
            </Reveal>
            <Reveal delay={90} className="mission-card">
              <div className="about-card-icon"><Icon name="radar" size={22} /></div>
              <h4>Visión</h4>
              <p>Ser líderes en el programa de formación de Pilotos y Personal Aeronáutico, buscando el primer lugar en aceptación en el medio de la Aviación por la calidad y practicidad de los programas.</p>
            </Reveal>
          </div>

          {/* ── Carrusel institucional ── */}
          <div className="sub-block">
            <SectionTitle pre="AVIOR en" span="Imágenes" />
            <Reveal>
              <Carousel slides={GALERIA_NOSOTROS} interval={4000} />
            </Reveal>
          </div>

          {/* ── Valores ── */}
          <div className="sub-block">
            <SectionTitle pre="Nuestros" span="Valores" />
            <div className="values-grid wide">
              {VALORES.map((v, i) => (
                <Reveal key={v.titulo} delay={i * 70} className="value-item">
                  <div className="value-icon"><Icon name={v.icon} size={20} /></div>
                  <div><h4>{v.titulo}</h4><p>{v.desc}</p></div>
                </Reveal>
              ))}
            </div>
          </div>

          {/* ── Trayectoria con foto ── */}
          <div className="sub-block">
            <SectionTitle pre="Nuestra" span="Trayectoria" />
            <div className="trayectoria-grid">
              <div className="timeline">
                {HITOS.map((h, i) => (
                  <Reveal key={h.ano} delay={i * 80} className="timeline-item">
                    <div className="timeline-dot" />
                    <div className="timeline-card">
                      <span className="timeline-ano">{h.ano}</span>
                      <p>{h.texto}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
              <Reveal delay={120} className="trayectoria-img">
                <img
                  src="/imagenes/avior30.jpeg"
                  alt="Egresados AVIOR en línea aérea BoA"
                  loading="lazy"
                />
                <div className="img-caption">Egresados AVIOR operando en líneas aéreas bolivianas</div>
              </Reveal>
            </div>
          </div>

          {/* ── Galería de fotos institucionales ── */}
          <div className="sub-block">
            <SectionTitle pre="Vida" span="Estudiantil" />
            <div className="nosotros-fotos-grid">
              {[33, 7, 8, 18, 19, 23].map((n) => (
                <Reveal key={n} className="nosotros-foto">
                  <img
                    src={`/imagenes/avior${n}.jpeg`}
                    alt={`AVIOR Corporation actividad ${n}`}
                    loading="lazy"
                  />
                </Reveal>
              ))}
            </div>
          </div>

          {/* ── Certificaciones ── */}
          <div className="sub-block">
            <SectionTitle pre="Política de" span="Calidad" />
            <div className="norms-grid">
              {NORMAS.map((n, i) => (
                <Reveal key={n.code} delay={i * 60} className="norm-card">
                  <div className="norm-icon"><Icon name={n.icon} size={20} /></div>
                  <h4>{n.code}</h4>
                  <p>{n.desc}</p>
                </Reveal>
              ))}
            </div>
          </div>

        </div>
      </section>
    </main>
  );
}
