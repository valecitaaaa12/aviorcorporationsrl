import { useState } from 'react';
import PageHero from '../components/PageHero.jsx';
import { Reveal, Icon } from '../components/ui.jsx';
import { SEDES } from '../data/initialData.js';
import * as api from '../api/client.js';

const CARRERAS_SELECT = [
  'Tripulante de Cabina (TCP)',
  'Piloto Civil Comercial',
  'Especialista en Operaciones de Vuelo (EOV)',
  'Técnicas de Enseñanza (TDE)',
  'Sistema de Gestión de la Seguridad Operacional (SMS)',
];

const WHATSAPP_SEDES = {
  'La Paz':     '59177218002',
  'Cochabamba': '59177218909',
  'Tarija':     '59175145330',
  'Sucre':      '59169322199',
};

const INIT = { nombre: '', telefono: '', email: '', carrera: '', sede: '', mensaje: '', consentimiento: false };

export default function Contacto() {
  const [form, setForm]       = useState(INIT);
  const [errores, setErrores] = useState({});
  const [enviado, setEnviado] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError]     = useState('');
  const [waUrl, setWaUrl]     = useState('');

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
    setErrores((er) => ({ ...er, [name]: '' }));
  };

  const validar = () => {
    const e = {};
    if (!form.nombre.trim() || form.nombre.trim().length < 2) e.nombre = 'Ingresa tu nombre completo.';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Correo electrónico inválido.';
    if (form.telefono && !/^[+\d\s()-]{6,20}$/.test(form.telefono)) e.telefono = 'Teléfono inválido.';
    if (!form.carrera) e.carrera = 'Selecciona una carrera.';
    if (!form.sede) e.sede = 'Selecciona una sede.';
    if (!form.consentimiento) e.consentimiento = 'Debes aceptar el tratamiento de datos.';
    return e;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const ev = validar();
    if (Object.keys(ev).length) { setErrores(ev); return; }

    setCargando(true);
    try {
      /* Intentar enviar a la API real */
      const res = await api.preinscribir({ ...form, hp: '' });
      setWaUrl(res.whatsappUrl || '');
      setEnviado(true);
      setForm(INIT);
    } catch {
      /* Fallback: guardar en localStorage si no hay backend */
      const msgs = JSON.parse(localStorage.getItem('avior_mensajes') || '[]');
      msgs.push({ ...form, fecha: new Date().toISOString() });
      localStorage.setItem('avior_mensajes', JSON.stringify(msgs));
      /* Generar enlace de WhatsApp local */
      const tel = WHATSAPP_SEDES[form.sede] || WHATSAPP_SEDES['La Paz'];
      const msg = encodeURIComponent(`✈ Preinscripción AVIOR\nNombre: ${form.nombre}\nCarrera: ${form.carrera}\nSede: ${form.sede}\nTel: ${form.telefono || '—'}\nEmail: ${form.email}`);
      setWaUrl(`https://wa.me/${tel}?text=${msg}`);
      setEnviado(true);
      setForm(INIT);
    } finally {
      setCargando(false);
    }
    setTimeout(() => { setEnviado(false); setWaUrl(''); }, 10000);
  };

  return (
    <main>
      <PageHero
        breadcrumb="Contacto"
        title="¿Listo para"
        span="volar?"
        subtitle="Contáctanos y un asesor te orientará en la carrera que deseas. Sin compromiso."
      />

      <section className="section">
        <div className="container contacto-page-grid">

          {/* ── Información de sedes ── */}
          <Reveal className="contacto-info-col">
            <h3 className="col-title">Información de contacto</h3>
            <div className="contacto-items">
              {SEDES.map((s) => (
                <div key={s.id} className="contacto-item">
                  <div className="contacto-icon"><Icon name={s.icono} size={20} /></div>
                  <div className="contacto-item-body">
                    <h4>{s.ciudad} {s.tipo === 'Base Central' && <span className="chip chip-guindo">Central</span>}</h4>
                    <p>
                      {s.direccion}<br />
                      <small>{s.ref}</small><br />
                      <a href={`tel:${s.tel.replace(/\s/g, '')}`} className="link-guindo">{s.tel}</a><br />
                      {s.horario}
                    </p>
                    <div className="sede-contacto-links">
                      <a
                        href={`https://wa.me/${WHATSAPP_SEDES[s.ciudad]}?text=${encodeURIComponent(`Hola AVIOR ${s.ciudad}, deseo información sobre las carreras.`)}`}
                        target="_blank" rel="noreferrer"
                        className="btn btn-outline btn-sm"
                        style={{ background: 'rgba(37,211,102,0.12)', borderColor: '#25d366', color: '#25d366' }}
                      >
                        <Icon name="phone" size={13} /> WhatsApp {s.ciudad}
                      </a>
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.direccion + ', ' + s.ciudad + ', Bolivia')}`}
                        target="_blank" rel="noreferrer"
                        className="link-guindo mapa-link"
                      >
                        <Icon name="pin" size={13} /> Ver en Google Maps
                      </a>
                    </div>
                    <div className="mapa-sede">
                      <iframe
                        src={s.mapa}
                        title={`Mapa de la sede ${s.ciudad}`}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        allowFullScreen
                      />
                    </div>
                  </div>
                </div>
              ))}

              <div className="contacto-item">
                <div className="contacto-icon"><Icon name="mail" size={20} /></div>
                <div>
                  <h4>Correo</h4>
                  <p>info@aviorcorporation.com.bo<br />admisiones@aviorcorporation.com.bo</p>
                </div>
              </div>
              <div className="contacto-item">
                <div className="contacto-icon"><Icon name="globe" size={20} /></div>
                <div>
                  <h4>Sitio Web</h4>
                  <p><a href="https://www.aviorcorporation.com.bo" target="_blank" rel="noreferrer" className="link-guindo">www.aviorcorporation.com.bo</a></p>
                </div>
              </div>
            </div>
          </Reveal>

          {/* ── Formulario de preinscripción ── */}
          <Reveal delay={90} className="contact-form">
            <h3>Solicitar información / Preinscripción</h3>
            <p className="form-desc">Completa el formulario y un asesor de AVIOR te contactará en menos de 24 horas.</p>

            {enviado && (
              <div className="alert alert-ok">
                <Icon name="check" size={16} />
                <span>¡Solicitud enviada! Un asesor te contactará pronto.</span>
                {waUrl && (
                  <a href={waUrl} target="_blank" rel="noreferrer" className="btn btn-sm" style={{ marginLeft: 10, background: '#25d366', color: '#fff', border: 'none' }}>
                    Contactar ahora por WhatsApp
                  </a>
                )}
              </div>
            )}
            {error && <div className="alert alert-bad"><Icon name="close" size={15} /> {error}</div>}

            <form onSubmit={onSubmit} noValidate>
              {/* Honeypot anti-spam (oculto) */}
              <input name="hp" type="text" defaultValue="" autoComplete="off" aria-hidden="true" tabIndex="-1" style={{ display: 'none' }} />

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="c-nombre">Nombre completo *</label>
                  <input id="c-nombre" name="nombre" type="text" placeholder="Tu nombre" value={form.nombre} onChange={onChange} required aria-describedby="err-nombre" />
                  {errores.nombre && <span id="err-nombre" className="form-error">{errores.nombre}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="c-telefono">Teléfono</label>
                  <input id="c-telefono" name="telefono" type="tel" placeholder="+591 XXXXXXXX" value={form.telefono} onChange={onChange} aria-describedby="err-telefono" />
                  {errores.telefono && <span id="err-telefono" className="form-error">{errores.telefono}</span>}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="c-email">Correo electrónico *</label>
                <input id="c-email" name="email" type="email" placeholder="tu@email.com" value={form.email} onChange={onChange} required aria-describedby="err-email" />
                {errores.email && <span id="err-email" className="form-error">{errores.email}</span>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="c-carrera">Carrera de interés *</label>
                  <select id="c-carrera" name="carrera" value={form.carrera} onChange={onChange} aria-describedby="err-carrera">
                    <option value="">Seleccionar carrera...</option>
                    {CARRERAS_SELECT.map((c) => <option key={c}>{c}</option>)}
                  </select>
                  {errores.carrera && <span id="err-carrera" className="form-error">{errores.carrera}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="c-sede">Sede *</label>
                  <select id="c-sede" name="sede" value={form.sede} onChange={onChange} aria-describedby="err-sede">
                    <option value="">Seleccionar sede...</option>
                    {SEDES.map((s) => <option key={s.id}>{s.ciudad}</option>)}
                  </select>
                  {errores.sede && <span id="err-sede" className="form-error">{errores.sede}</span>}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="c-mensaje">Mensaje (opcional)</label>
                <textarea id="c-mensaje" name="mensaje" rows={3} placeholder="¿Tienes alguna pregunta específica?" value={form.mensaje} onChange={onChange} />
              </div>

              {/* Consentimiento LOPD */}
              <div className="form-group form-check">
                <label className="check-label">
                  <input name="consentimiento" type="checkbox" checked={form.consentimiento} onChange={onChange} aria-describedby="err-consentimiento" />
                  <span>Acepto que AVIOR Corporation S.R.L. use mis datos para contactarme sobre sus programas académicos. No se compartirán con terceros.</span>
                </label>
                {errores.consentimiento && <span id="err-consentimiento" className="form-error">{errores.consentimiento}</span>}
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={cargando}>
                {cargando
                  ? <><Icon name="clock" size={16} /> Enviando...</>
                  : <><Icon name="send" size={16} /> Enviar solicitud</>
                }
              </button>
            </form>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
