# Sprint 1 — AVIOR Proyecto Integrador

## Marco de fechas

- Inicio del proyecto: marzo de 2026 (según indicación de la responsable).
- Borrador: 30 de noviembre de 2026.
- Revisión preliminar: 3 de diciembre de 2026.
- Presentación final: 7 de diciembre de 2026.

## Estado registrado en Jira — 7 de diciembre de 2026

Jira confirmó el inicio de **AVIOR Sprint 1** el 7 de diciembre de 2026. El sprint incluye estas historias, todas asignadas a Iamvalentinavalda (Natalia Valentina Valda Ibáñez):

| Jira | Historia | Estimación del plan | Estado al iniciar |
|---|---|---:|---|
| AVIOR-2 | HU-01 Acceso institucional por rol | 5 puntos | Por hacer |
| AVIOR-3 | HU-02 Catálogo de carreras y sedes | 5 puntos | Por hacer |
| AVIOR-11 | HU-10 Panel personalizado por rol | 5 puntos | Por hacer |
| **Total** | **3 historias** | **15 puntos** | **0 completados** |

Las 10 historias restantes (AVIOR-4 a AVIOR-10 y AVIOR-12 a AVIOR-14) siguen en backlog. Jira muestra 15 puntos pendientes y 0 completados. Las tres historias continúan Por hacer.

### Objetivo

Entregar y validar acceso por rol, catálogo de carreras y sedes, y panel personalizado por rol, manteniendo criterios de aceptación y pruebas asociados a cada HU.

### Fechas y burndown

El sprint se inició y cierra el 7 de diciembre de 2026, fecha de presentación final. El burndown del informe es una **proyección**: Jira no registra historias completadas ni puntos quemados. El valor inicial previsto y registrado es 15 puntos.

El cronograma original de sprints incluido en el informe es una propuesta académica; no debe interpretarse como actividad histórica de Jira. Sprint 2 y Sprint 3 permanecen como propuestas no iniciadas.

## Verificación relacionada

- Pruebas unitarias backend: 64 aprobadas.
- Pruebas de integración backend: 26 aprobadas y 5 omitidas por ausencia de PostgreSQL local.
- Pruebas frontend: 35 aprobadas; compilación de producción aprobada.
- E2E: no ejecutadas localmente, ya que Docker Engine no permite acceso desde este entorno.
- OCI: VNC 5900–5901 retirado de la Security List pública y verificado; SSH 22, HTTP 80 y HTTPS 443 siguen permitidos.
- Dominio: avior.com.bo no está registrado en NIC Bolivia. El registro, pago y aceptación contractual corresponden al titular legal; Cloudflare no puede activar el dominio antes de la delegación.
- GitHub: commit `a16197d572ccf1a947904e1ef31523ae33ee4094` publicado en `codex/avior-entregables-2026-12`; no se verificó una ejecución de Actions para ese push.
