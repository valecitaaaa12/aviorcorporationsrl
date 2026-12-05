import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const OUT = 'C:/Users/HP/Downloads/capturas-proyectointegradorvalda';
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: 'es-BO' });

async function shot(name, opts = {}) {
  await page.screenshot({ path: path.join(OUT, name), ...opts });
  console.log('📸', name);
}

async function login(email, password) {
  await page.goto('http://localhost:8080/login', { waitUntil: 'networkidle' });
  await page.locator('.login-form input[type="email"]').fill(email);
  await page.locator('.login-form input[type="password"]').fill(password);
  await page.getByRole('button', { name: /Ingresar al Sistema/i }).click();
  await page.waitForURL('**/dashboard');
  await page.waitForLoadState('networkidle');
}

async function diagram(name, title, subtitle, blocks) {
  const cards = blocks
    .map(
      (b, i) => `
      <div class="card ${b.kind || ''}">
        <div class="num">${String(i + 1).padStart(2, '0')}</div>
        <div class="body">
          <h3>${b.title}</h3>
          <p>${b.text}</p>
        </div>
      </div>
      ${i < blocks.length - 1 ? '<div class="arrow">▼</div>' : ''}`
    )
    .join('');
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; }
    body { margin:0; width:1200px; background:#f5f5f5; font-family: 'Segoe UI', Arial, sans-serif; color:#141414; }
    header { background:#8B0000; color:#fff; padding:34px 48px 30px; }
    header h1 { margin:0 0 8px; font-size:34px; letter-spacing:.4px; }
    header p { margin:0; opacity:.9; font-size:16px; }
    main { padding:34px 90px 46px; }
    .card { display:flex; gap:18px; align-items:flex-start; background:#fff; border:1px solid #ddd;
            border-left:6px solid #8B0000; border-radius:10px; padding:16px 20px; box-shadow:0 2px 8px rgba(0,0,0,.06); }
    .card.dark { background:#0A0A0A; color:#fff; border-left-color:#C41E1E; }
    .card.dark p { color:#ccc; }
    .num { min-width:42px; height:42px; border-radius:50%; background:#8B0000; color:#fff;
           display:flex; align-items:center; justify-content:center; font-weight:700; font-size:15px; }
    h3 { margin:0 0 4px; font-size:17px; }
    p { margin:0; font-size:14px; line-height:1.45; color:#444; }
    .arrow { text-align:center; color:#8B0000; font-size:20px; line-height:26px; }
  </style></head><body>
    <header><h1>${title}</h1><p>${subtitle}</p></header>
    <main>${cards}</main>
  </body></html>`;
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(OUT, name), fullPage: true });
  console.log('📊', name);
}

/* ---------------- Sitio y Sistema ---------------- */
await page.goto('http://localhost:8080/', { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
await shot('01-sitio-institucional.png');

await page.goto('http://localhost:8080/login', { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await shot('02-login.png');

await login('admin@avior.edu.bo', 'admin123');
await page.waitForTimeout(600);
await shot('03-dashboard-admin.png');

await page.getByRole('link', { name: 'Estudiantes' }).click();
await page.waitForTimeout(600);
await shot('04-estudiantes.png');

await page.getByRole('link', { name: 'Cursos' }).click();
await page.waitForTimeout(600);
await shot('05-cursos.png');

await page.getByRole('link', { name: 'Calificaciones' }).click();
await page.waitForTimeout(600);
await shot('06-calificaciones.png');

await page.getByRole('link', { name: 'Reportes' }).click();
await page.waitForTimeout(700);
await shot('07-reportes.png');

await page.getByRole('button', { name: /Cerrar sesión/i }).click();
await page.waitForURL('**/login');
await login('acondori@avior.edu.bo', 'est123');
await page.getByRole('link', { name: 'Mis Cursos' }).click();
await page.waitForTimeout(700);
await shot('08-dashboard-estudiante.png');

/* ---------------- Diagramas ---------------- */
await page.setViewportSize({ width: 1200, height: 900 });

await diagram(
  '09-arquitectura.png',
  'Arquitectura de la solución',
  'AVIOR Corporation S.R.L. — React + Express + PostgreSQL sobre Docker',
  [
    { title: 'Frontend · React 18 + Vite', text: 'SPA del sitio institucional y del Sistema Académico. Nginx sirve el build y enruta /api al backend.' },
    { title: 'Backend · Node.js + Express', text: 'API REST con autenticación JWT, bcrypt y control de acceso por roles (admin, instructor, estudiante).' },
    { title: 'Base de datos · PostgreSQL 16', text: '10 tablas: usuarios, cursos, inscripciones, notas, tareas, entregas, anuncios, asistencia, registros y licencias.' },
    { title: 'Docker Compose', text: 'Tres contenedores (web, api, db) en una red privada, con healthchecks y volumen persistente para PostgreSQL.', kind: 'dark' },
  ]
);

await diagram(
  '10-pipeline-dev.png',
  'Pipeline DEV · Pruebas automatizadas',
  'Se ejecuta en cada push o pull request a la rama dev',
  [
    { title: 'Checkout + Node.js 20', text: 'GitHub Actions descarga el repositorio y configura la caché de npm.' },
    { title: 'Backend · 95 pruebas', text: '64 unitarias + 31 de integración con PostgreSQL como servicio del runner.' },
    { title: 'Frontend · 35 pruebas + build', text: 'Vitest valida helpers y cliente API; Vite compila el bundle de producción.' },
    { title: 'E2E · 29 pruebas Playwright', text: 'El runner levanta backend y frontend, inicia sesión con los 3 roles y recorre el sistema.' },
  ]
);

await diagram(
  '11-pipeline-main.png',
  'Pipeline MAIN · Pruebas y despliegue',
  'Push a main o ejecución manual (workflow_dispatch)',
  [
    { title: 'Pruebas completas', text: 'Backend, frontend y E2E deben pasar antes de publicar cualquier imagen.' },
    { title: 'Docker Hub', text: 'Build multi-stage y push de tinivalda/avior-api y tinivalda/avior-web (latest + SHA).' },
    { title: 'Terraform · OCI', text: 'Crea VCN, subredes pública/privada, IP pública y VM Ubuntu 24.04; guarda el tfstate como artefacto.' },
    { title: 'Ansible', text: 'Instala Docker, Git, UFW, iptables y VNC; despliega el stack desde Docker Hub en /opt/avior.' },
    { title: 'Cloudflare', text: 'Crea o actualiza el registro DNS tipo A del dominio hacia la IP pública de la VM.', kind: 'dark' },
  ]
);

await diagram(
  '12-infra-oci.png',
  'Infraestructura en Oracle Cloud (Terraform)',
  'Región configurable · VM.Standard.E2.1.Micro (Always Free) · Ubuntu 24.04',
  [
    { title: 'VCN 10.0.0.0/16', text: 'Red virtual dedicada con DNS label "avior".' },
    { title: 'Subred pública 10.0.1.0/24', text: 'Internet Gateway, route table 0.0.0.0/0 y asignación de IP pública.' },
    { title: 'Subred privada 10.0.2.0/24', text: 'Sin IP pública; SSH permitido solo desde el rango de la VCN.' },
    { title: 'Security List', text: 'Ingress TCP 22 (SSH), 80 (HTTP), 443 (HTTPS) y 5900-5901 (VNC), más ICMP.' },
    { title: 'Instancia Ubuntu 24.04', text: 'Imagen Canonical Ubuntu 24.04, clave SSH inyectada por metadata y etiquetas de proyecto.' },
  ]
);

await diagram(
  '13-ansible.png',
  'Configuración de la VM con Ansible',
  'ansible/playbook.yml — aprovisionamiento idempotente',
  [
    { title: 'Paquetes base', text: 'git, curl, ufw, iptables y jq actualizados desde apt.' },
    { title: 'Docker Engine + Compose', text: 'Instalación con el script oficial, servicio habilitado y usuario ubuntu en el grupo docker.' },
    { title: 'Firewall', text: 'UFW con política deny y puertos 22, 80, 443, 5900 y 5901 permitidos; reglas explícitas en iptables.' },
    { title: 'VNC', text: 'TigerVNC con contraseña, servicio systemd y acceso remoto por el puerto 5900.' },
    { title: 'Despliegue', text: 'Copia docker-compose.prod.yml, genera .env, hace login en Docker Hub y ejecuta docker compose up -d.' },
  ]
);

await diagram(
  '14-cloudflare.png',
  'Cloudflare · dominio a la IP pública',
  'scripts/cloudflare-dns.sh — API v4',
  [
    { title: 'Buscar registro', text: 'GET /zones/{zone}/dns_records?type=A&name={dominio} para detectar si ya existe.' },
    { title: 'Crear o actualizar', text: 'POST o PATCH con content = IP pública, proxied = true y TTL automático.' },
    { title: 'Resultado', text: 'El dominio queda apuntando a la VM y Cloudflare aporta CDN, HTTPS y protección.' },
    { title: 'Al destruir', text: 'El pipeline elimina el registro A para no dejar DNS huérfano.', kind: 'dark' },
  ]
);

await diagram(
  '15-destroy.png',
  'Opción de destrucción de infraestructura',
  'Actions → Run workflow → acción "destruir"',
  [
    { title: 'Seleccionar acción', text: 'El input workflow_dispatch "accion" acepta desplegar o destruir.' },
    { title: 'Recuperar estado', text: 'Descarga el artefacto terraform-state del último run exitoso mediante gh api.' },
    { title: 'terraform destroy', text: 'Elimina VM, IP pública, subredes, security lists, route tables y VCN.' },
    { title: 'Limpiar Cloudflare', text: 'Borra el registro DNS A asociado al dominio.' },
    { title: 'Guardar estado vacío', text: 'El tfstate resultante se publica como artefacto para futuras ejecuciones.', kind: 'dark' },
  ]
);

await diagram(
  '16-tests.png',
  'Cobertura de pruebas del proyecto',
  'Total: 159 pruebas automatizadas',
  [
    { title: '64 unitarias backend', text: 'Validaciones de dominio, cálculos académicos y middleware JWT.' },
    { title: '31 integración backend', text: '26 con pool simulado + 5 contra PostgreSQL real (CRUD y autenticación).' },
    { title: '35 unitarias frontend', text: 'Helpers de la interfaz y cliente HTTP (token, errores, normalización).' },
    { title: '29 E2E Playwright', text: 'Sitio público, login de los 3 roles, módulos del panel y navegación.' },
  ]
);

await browser.close();
console.log('✅ Capturas y diagramas generados en', OUT);
