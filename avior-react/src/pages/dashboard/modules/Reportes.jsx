import { useRef, useState } from 'react';
import { useData } from '../../../context/AppContext.jsx';
import { Section } from '../shared.jsx';
import { Icon } from '../../../components/ui.jsx';

/* ── Fecha formateada ── */
const hoy = () => new Date().toLocaleDateString('es-BO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

/* ── Tabla genérica para impresión ── */
function TablaImpresion({ cols, rows }) {
  return (
    <table className="print-table">
      <thead><tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
    </table>
  );
}

/* ── Cabecera del informe ── */
function CabeceraInforme({ titulo, subtitulo }) {
  return (
    <div className="print-header">
      <div className="print-header-logo">
        <img src="/imagenes/logo.png" alt="AVIOR Corporation S.R.L." />
      </div>
      <div className="print-header-info">
        <h1>AVIOR Corporation S.R.L.</h1>
        <p>Centro de Instrucción de Aeronáutica Civil · RAB 141 / 142</p>
        <p>La Paz · Cochabamba · Tarija · Sucre · Bolivia</p>
      </div>
    </div>
  );
}

export default function Reportes() {
  const { db, nombreUsuario, nombreCurso } = useData();
  const printRef = useRef(null);
  const [tipoInforme, setTipoInforme] = useState('general');

  /* ── Cálculos ── */
  const totalEst   = db.usuarios.filter((u) => u.rol === 'estudiante').length;
  const estActivos = db.usuarios.filter((u) => u.rol === 'estudiante' && u.estado === 'activo').length;
  const aprobadas  = db.notas.filter((n) => n.estado === 'aprobado').length;
  const promGeneral = db.notas.length
    ? (db.notas.reduce((a, n) => a + n.promedio, 0) / db.notas.length).toFixed(1) : '—';
  const asisProm = db.asistencia.length
    ? Math.round(db.asistencia.reduce((a, x) => a + x.porcentaje, 0) / db.asistencia.length) : 0;

  const porCarrera = ['TCP', 'Piloto Civil', 'EOV'].map((c) => ({
    label: c,
    value: db.usuarios.filter((u) => u.rol === 'estudiante' && u.carrera === c).length,
  }));
  const maxCarrera = Math.max(...porCarrera.map((c) => c.value), 1);

  const porCurso = db.cursos.map((c) => {
    const notas = db.notas.filter((n) => n.curso_id === c.id);
    const prom  = notas.length ? notas.reduce((a, n) => a + n.promedio, 0) / notas.length : 0;
    return { nombre: c.nombre, codigo: c.codigo, prom: Number(prom.toFixed(1)), n: notas.length, estado: c.estado };
  });

  const estudiantesDetalle = db.usuarios.filter((u) => u.rol === 'estudiante').map((u) => {
    const notas    = db.notas.filter((n) => n.estudiante_id === u.id);
    const prom     = notas.length ? (notas.reduce((a, n) => a + n.promedio, 0) / notas.length).toFixed(1) : '—';
    const asis     = db.asistencia.filter((a) => a.estudiante_id === u.id);
    const asisPct  = asis.length ? Math.round(asis.reduce((a, x) => a + x.porcentaje, 0) / asis.length) : '—';
    return { ...u, prom, asisPct };
  });

  const TIPOS = [
    { key: 'general',      label: 'Informe General',           icon: 'chart' },
    { key: 'estudiantes',  label: 'Nómina de Estudiantes',     icon: 'graduation' },
    { key: 'calificaciones', label: 'Calificaciones',          icon: 'file' },
    { key: 'asistencia',   label: 'Asistencia',                icon: 'check' },
    { key: 'cursos',       label: 'Estado de Cursos',          icon: 'book' },
  ];

  /* ── Función de impresión ── */
  const imprimir = () => {
    const contenido = printRef.current?.innerHTML;
    if (!contenido) return;
    const ventana = window.open('', '_blank', 'width=900,height=700');
    ventana.document.write(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8"/>
  <title>Informe AVIOR — ${TIPOS.find(t => t.key === tipoInforme)?.label || ''}</title>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #111; background: #fff; padding: 32px 40px; font-size: 12px; }
    
    .print-header { display:flex; align-items:center; gap:20px; padding-bottom:16px; border-bottom:3px solid #8B0000; margin-bottom:20px; }
    .print-header img { height:60px; width:auto; object-fit:contain; }
    .print-header-info h1 { font-size:18px; font-weight:900; color:#8B0000; letter-spacing:1px; }
    .print-header-info p { font-size:10px; color:#555; margin-top:2px; }
    
    .print-title { font-size:15px; font-weight:900; color:#111; margin:18px 0 4px; text-transform:uppercase; letter-spacing:1px; border-left:4px solid #8B0000; padding-left:10px; }
    .print-subtitle { font-size:10px; color:#666; margin-bottom:14px; padding-left:14px; }
    .print-fecha { font-size:10px; color:#888; text-align:right; margin-bottom:12px; }
    
    .print-kpis { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:20px; }
    .print-kpi { border:1px solid #ddd; border-radius:8px; padding:12px 10px; text-align:center; }
    .print-kpi-val { font-size:22px; font-weight:900; color:#8B0000; }
    .print-kpi-lbl { font-size:9px; color:#666; text-transform:uppercase; letter-spacing:0.5px; margin-top:3px; }
    
    .print-table { width:100%; border-collapse:collapse; margin-bottom:20px; font-size:11px; }
    .print-table th { background:#8B0000; color:#fff; padding:7px 10px; text-align:left; font-weight:700; font-size:10px; text-transform:uppercase; letter-spacing:0.5px; }
    .print-table td { padding:6px 10px; border-bottom:1px solid #eee; }
    .print-table tr:nth-child(even) td { background:#f9f9f9; }
    .print-table tr:hover td { background:#fff3f3; }
    
    .badge-ok  { background:#d4edda; color:#155724; padding:2px 7px; border-radius:10px; font-size:9px; font-weight:700; }
    .badge-no  { background:#f8d7da; color:#721c24; padding:2px 7px; border-radius:10px; font-size:9px; font-weight:700; }
    .badge-info{ background:#d1ecf1; color:#0c5460; padding:2px 7px; border-radius:10px; font-size:9px; font-weight:700; }
    
    .chart-print { display:flex; align-items:center; gap:10px; margin:5px 0; }
    .chart-print-label { width:120px; font-size:11px; }
    .chart-print-bar-wrap { flex:1; background:#f0f0f0; border-radius:4px; height:12px; overflow:hidden; }
    .chart-print-bar { height:100%; background:#8B0000; border-radius:4px; }
    .chart-print-val { width:40px; text-align:right; font-weight:700; font-size:11px; color:#8B0000; }
    
    .print-footer { margin-top:30px; padding-top:12px; border-top:1px solid #ddd; display:flex; justify-content:space-between; font-size:9px; color:#999; }
    .firma-block { margin-top:40px; display:grid; grid-template-columns:1fr 1fr; gap:40px; }
    .firma-line { border-top:1px solid #333; padding-top:6px; font-size:10px; color:#333; text-align:center; }
    
    @media print {
      body { padding: 20px 24px; }
      @page { margin: 1.5cm; size: A4; }
    }
  </style>
</head>
<body>
  ${contenido}
  <div class="print-footer">
    <span>AVIOR Corporation S.R.L. — Sistema Académico v2.0</span>
    <span>Documento generado el ${hoy()}</span>
    <span>Confidencial — Uso interno</span>
  </div>
</body>
</html>`);
    ventana.document.close();
    ventana.focus();
    setTimeout(() => { ventana.print(); }, 400);
  };

  /* ── Contenido por tipo ── */
  const renderContenido = () => {
    const titulo = TIPOS.find(t => t.key === tipoInforme)?.label || '';

    if (tipoInforme === 'general') return (
      <>
        <div className="print-title">{titulo}</div>
        <div className="print-fecha">Generado: {hoy()}</div>
        <div className="print-kpis">
          <div className="print-kpi"><div className="print-kpi-val">{estActivos}/{totalEst}</div><div className="print-kpi-lbl">Estudiantes activos</div></div>
          <div className="print-kpi"><div className="print-kpi-val">{promGeneral}</div><div className="print-kpi-lbl">Promedio general</div></div>
          <div className="print-kpi"><div className="print-kpi-val">{aprobadas}/{db.notas.length}</div><div className="print-kpi-lbl">Notas aprobatorias</div></div>
          <div className="print-kpi"><div className="print-kpi-val">{asisProm}%</div><div className="print-kpi-lbl">Asistencia promedio</div></div>
        </div>
        <div className="print-title" style={{marginTop:16}}>Distribución por carrera</div>
        <div style={{margin:'10px 0 16px'}}>
          {porCarrera.map(c => (
            <div key={c.label} className="chart-print">
              <span className="chart-print-label">{c.label}</span>
              <div className="chart-print-bar-wrap"><div className="chart-print-bar" style={{width:`${(c.value/maxCarrera)*100}%`}}/></div>
              <span className="chart-print-val">{c.value}</span>
            </div>
          ))}
        </div>
        <div className="print-title">Rendimiento por curso</div>
        <TablaImpresion
          cols={['Código','Curso','Nº Notas','Promedio','Estado']}
          rows={porCurso.map(c => [c.codigo, c.nombre, c.n, c.n ? c.prom : '—', c.estado === 'activo' ? '✓ Activo' : '○ Inactivo'])}
        />
        <div className="firma-block">
          <div className="firma-line">Firma Responsable Académico</div>
          <div className="firma-line">Firma Director/a General</div>
        </div>
      </>
    );

    if (tipoInforme === 'estudiantes') return (
      <>
        <div className="print-title">{titulo}</div>
        <div className="print-fecha">Generado: {hoy()} · Total: {estudiantesDetalle.length} estudiantes</div>
        <TablaImpresion
          cols={['N°','Carnet','Nombre completo','Carrera','Sede','Estado','Prom.','Asist.']}
          rows={estudiantesDetalle.map((u, i) => [
            i + 1, u.carnet, u.nombre, u.carrera || '—', u.sede || '—',
            u.estado === 'activo' ? '✓ Activo' : '○ Inactivo',
            u.prom, u.asisPct !== '—' ? `${u.asisPct}%` : '—',
          ])}
        />
        <div className="firma-block">
          <div className="firma-line">Firma Secretaría Académica</div>
          <div className="firma-line">Sello Institucional</div>
        </div>
      </>
    );

    if (tipoInforme === 'calificaciones') return (
      <>
        <div className="print-title">{titulo}</div>
        <div className="print-fecha">Generado: {hoy()}</div>
        <TablaImpresion
          cols={['N°','Estudiante','Curso','Parcial 1','Parcial 2','Final','Promedio','Estado']}
          rows={db.notas.map((n, i) => [
            i + 1,
            nombreUsuario(n.estudiante_id),
            nombreCurso(n.curso_id),
            n.parcial1, n.parcial2, n.final,
            Number(n.promedio).toFixed(1),
            n.estado === 'aprobado' ? '✓ Aprobado' : '✗ Reprobado',
          ])}
        />
        <div className="firma-block">
          <div className="firma-line">Firma Instructor Responsable</div>
          <div className="firma-line">Firma Coordinador Académico</div>
        </div>
      </>
    );

    if (tipoInforme === 'asistencia') return (
      <>
        <div className="print-title">{titulo}</div>
        <div className="print-fecha">Generado: {hoy()}</div>
        <TablaImpresion
          cols={['N°','Estudiante','Curso','Clases Totales','Asistidas','% Asistencia','Estado']}
          rows={db.asistencia.map((a, i) => [
            i + 1,
            nombreUsuario(a.estudiante_id),
            nombreCurso(a.curso_id),
            a.total_clases, a.asistidas,
            `${a.porcentaje}%`,
            a.porcentaje >= 75 ? '✓ Regular' : '⚠ En riesgo',
          ])}
        />
        <div className="firma-block">
          <div className="firma-line">Firma Instructor</div>
          <div className="firma-line">Firma Coordinador</div>
        </div>
      </>
    );

    if (tipoInforme === 'cursos') return (
      <>
        <div className="print-title">{titulo}</div>
        <div className="print-fecha">Generado: {hoy()}</div>
        <TablaImpresion
          cols={['Código','Curso','Carrera','Instructor','Créditos','Duración','Estado','Nº Inscritos']}
          rows={db.cursos.map((c) => {
            const ins = db.inscripciones.filter(i => i.curso_id === c.id).length;
            const inst = db.usuarios.find(u => u.id === c.instructor_id);
            return [c.codigo, c.nombre, c.carrera, inst?.nombre || '—', c.creditos, c.duracion, c.estado === 'activo' ? '✓ Activo' : '○ Inactivo', ins];
          })}
        />
        <div className="firma-block">
          <div className="firma-line">Firma Coordinador Curricular</div>
          <div className="firma-line">Sello Institucional</div>
        </div>
      </>
    );
  };

  return (
    <>
      {/* ── KPIs en pantalla ── */}
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-card-icon"><Icon name="graduation" size={20}/></div><div className="stat-card-body"><div className="stat-card-value">{estActivos}/{totalEst}</div><div className="stat-card-label">Estudiantes activos</div></div></div>
        <div className="stat-card"><div className="stat-card-icon"><Icon name="chart" size={20}/></div><div className="stat-card-body"><div className="stat-card-value">{promGeneral}</div><div className="stat-card-label">Promedio general</div></div></div>
        <div className="stat-card"><div className="stat-card-icon"><Icon name="check" size={20}/></div><div className="stat-card-body"><div className="stat-card-value">{aprobadas}/{db.notas.length}</div><div className="stat-card-label">Notas aprobatorias</div></div></div>
        <div className="stat-card"><div className="stat-card-icon"><Icon name="clipboard" size={20}/></div><div className="stat-card-body"><div className="stat-card-value">{asisProm}%</div><div className="stat-card-label">Asistencia promedio</div></div></div>
      </div>

      {/* ── Panel de impresión ── */}
      <div className="reportes-print-panel">
        <div className="reportes-print-header">
          <div className="reportes-print-title">
            <Icon name="file" size={18} />
            <span>Generar informe imprimible</span>
          </div>
          <div className="reportes-tipo-selector">
            {TIPOS.map(t => (
              <button
                key={t.key}
                className={`tipo-btn ${tipoInforme === t.key ? 'active' : ''}`}
                onClick={() => setTipoInforme(t.key)}
              >
                <Icon name={t.icon} size={14} />
                <span>{t.label}</span>
              </button>
            ))}
          </div>
          <button className="btn btn-primary btn-print" onClick={imprimir}>
            <Icon name="file" size={16} /> Imprimir / Guardar PDF
          </button>
        </div>

        {/* Vista previa del informe */}
        <div className="reporte-preview">
          <div ref={printRef} className="reporte-preview-content">
            <CabeceraInforme />
            {renderContenido()}
          </div>
        </div>
      </div>

      {/* ── Gráficos en pantalla ── */}
      <div className="reportes-grid mt-24">
        <Section title="Estudiantes por carrera">
          <div className="panel-pad chart-bars">
            {porCarrera.map((c) => (
              <div key={c.label} className="chart-row">
                <span className="chart-label">{c.label}</span>
                <div className="chart-track"><div className="chart-fill" style={{ width: `${(c.value/maxCarrera)*100}%` }}/></div>
                <strong className="chart-value">{c.value}</strong>
              </div>
            ))}
          </div>
        </Section>
        <Section title="Rendimiento por curso (promedio)">
          <div className="panel-pad chart-bars">
            {porCurso.map((c) => (
              <div key={c.codigo} className="chart-row">
                <span className="chart-label">{c.codigo}</span>
                <div className="chart-track">
                  <div className="chart-fill" style={{ width:`${c.prom}%`, background: c.prom >= 70 ? 'var(--guindo-light)' : 'var(--ambar)' }}/>
                </div>
                <strong className="chart-value">{c.n ? c.prom : '—'}</strong>
              </div>
            ))}
          </div>
        </Section>
      </div>

      <div className="reportes-grid mt-24">
        <Section title="Inscripciones por período">
          <div className="panel-pad chart-bars">
            {['2025-I','2025-II','2026-I'].map((p) => {
              const n   = db.inscripciones.filter((i) => i.periodo === p).length;
              const max = Math.max(...['2025-I','2025-II','2026-I'].map((x) => db.inscripciones.filter((i) => i.periodo === x).length), 1);
              return (
                <div key={p} className="chart-row">
                  <span className="chart-label">{p}</span>
                  <div className="chart-track"><div className="chart-fill" style={{ width:`${(n/max)*100}%` }}/></div>
                  <strong className="chart-value">{n}</strong>
                </div>
              );
            })}
          </div>
        </Section>
        <Section title="Top calificaciones">
          <div className="panel-pad rank-list">
            {[...db.notas].sort((a,b) => b.promedio - a.promedio).slice(0,5).map((n,i) => (
              <div key={n.id} className="rank-row">
                <span className={`rank-num ${i === 0 ? 'gold' : ''}`}>{i+1}</span>
                <div>
                  <strong>{nombreUsuario(n.estudiante_id)}</strong>
                  <small className="muted">{nombreCurso(n.curso_id)}</small>
                </div>
                <strong style={{ color:'var(--guindo-light)' }}>{Number(n.promedio).toFixed(1)}</strong>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </>
  );
}
