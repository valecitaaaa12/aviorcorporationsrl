# ============================================================
# Documento Word — Proyecto Integrador AVIOR Corporation S.R.L.
# Requiere Microsoft Word (automatización COM).
# Salida: C:\Users\HP\Downloads\proyectointegradorvalda.docx
# ============================================================

$ErrorActionPreference = 'Stop'

$GUINDO      = 139          # RGB(139,0,0)
$GRIS_CLARO  = 15790320
$GRIS_TINTA  = 11184810
$outPath = 'C:\Users\HP\Downloads\proyectointegradorvalda.docx'
$imgDir  = 'C:\Users\HP\Downloads\capturas-proyectointegradorvalda'

Write-Host 'Iniciando Microsoft Word...'
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
$doc = $word.Documents.Add()
$sel = $word.Selection

# ---------------- Configuración de página ----------------
$doc.PageSetup.TopMargin    = 56
$doc.PageSetup.BottomMargin = 56
$doc.PageSetup.LeftMargin   = 64
$doc.PageSetup.RightMargin  = 64

$normal = $doc.Styles.Item(-1)
$normal.Font.Name = 'Calibri'
$normal.Font.Size = 11
$normal.Font.Color = 0
$normal.ParagraphFormat.SpaceAfter = 6

# ---------------- Helpers ----------------
function Go-End { $sel.EndKey(6) | Out-Null }

function Add-Title($t) {
    Go-End
    $sel.Style = $doc.Styles.Item(-63)
    $sel.Font.Name = 'Calibri'
    $sel.Font.Size = 30
    $sel.Font.Bold = $true
    $sel.Font.Color = $GUINDO
    $sel.ParagraphFormat.Alignment = 1
    $sel.TypeText($t)
    $sel.TypeParagraph()
    $sel.Font.Reset()
    $sel.ParagraphFormat.Alignment = 0
}

function Add-Sub($t) {
    Go-End
    $sel.Style = $doc.Styles.Item(-1)
    $sel.Font.Size = 14
    $sel.Font.Bold = $true
    $sel.Font.Color = $GRIS_TINTA
    $sel.ParagraphFormat.Alignment = 1
    $sel.TypeText($t)
    $sel.TypeParagraph()
    $sel.TypeParagraph()
    $sel.Font.Reset()
    $sel.ParagraphFormat.Alignment = 0
}

function Add-H1($t) {
    Go-End
    $sel.Style = $doc.Styles.Item(-2)
    $sel.Font.Name = 'Calibri'
    $sel.Font.Size = 17
    $sel.Font.Bold = $true
    $sel.Font.Color = $GUINDO
    $sel.TypeText($t)
    $sel.TypeParagraph()
    $sel.Font.Reset()
}

function Add-H2($t) {
    Go-End
    $sel.Style = $doc.Styles.Item(-3)
    $sel.Font.Name = 'Calibri'
    $sel.Font.Size = 13
    $sel.Font.Bold = $true
    $sel.Font.Color = 0
    $sel.TypeText($t)
    $sel.TypeParagraph()
    $sel.Font.Reset()
}

function Add-P($t) {
    Go-End
    $sel.Style = $doc.Styles.Item(-1)
    $sel.TypeText($t)
    $sel.TypeParagraph()
}

function Add-B($t) {
    Go-End
    $sel.Style = $doc.Styles.Item(-48)
    $sel.TypeText($t)
    $sel.TypeParagraph()
}

function Add-Code($t) {
    Go-End
    $sel.Style = $doc.Styles.Item(-1)
    $sel.Font.Name = 'Consolas'
    $sel.Font.Size = 9
    $sel.Font.Color = 6579300
    $sel.ParagraphFormat.Shading.BackgroundPatternColor = $GRIS_CLARO
    $sel.ParagraphFormat.LeftIndent = 10
    ($t -split "`n") | ForEach-Object {
        $sel.TypeText($_)
        $sel.TypeParagraph()
    }
    $sel.ParagraphFormat.Shading.BackgroundPatternColor = 16777215
    $sel.ParagraphFormat.LeftIndent = 0
    $sel.Font.Reset()
    $sel.TypeParagraph()
}

function Add-Table($headers, $rows) {
    Go-End
    $rango = $sel.Range
    $tabla = $doc.Tables.Add($rango, $rows.Count + 1, $headers.Count)
    $tabla.Borders.Enable = 1
    $tabla.Range.Font.Size = 9.5
    for ($c = 0; $c -lt $headers.Count; $c++) {
        $tabla.Cell(1, $c + 1).Range.Text = $headers[$c]
        $tabla.Cell(1, $c + 1).Range.Font.Bold = $true
        $tabla.Cell(1, $c + 1).Range.Font.Color = 16777215
        $tabla.Cell(1, $c + 1).Shading.BackgroundPatternColor = $GUINDO
    }
    for ($r = 0; $r -lt $rows.Count; $r++) {
        for ($c = 0; $c -lt $headers.Count; $c++) {
            $tabla.Cell($r + 2, $c + 1).Range.Text = [string]$rows[$r][$c]
        }
        if ($r % 2 -eq 1) { $tabla.Rows.Item($r + 2).Shading.BackgroundPatternColor = $GRIS_CLARO }
    }
    $tabla.Columns.Autofit() | Out-Null
    Go-End
    $sel.TypeParagraph()
}

function Add-Fig($num, $desc, $img) {
    Go-End
    if ($img -and (Test-Path $img)) {
        $shape = $doc.InlineShapes.AddPicture($img, $false, $true, $sel.Range)
        $shape.LockAspectRatio = -1
        if ($shape.Width -gt 460) { $shape.Width = 460 }
        Go-End
        $sel.TypeParagraph()
        $sel.ParagraphFormat.Alignment = 1
        $sel.Font.Italic = $true
        $sel.Font.Size = 9.5
        $sel.Font.Color = $GRIS_TINTA
        $sel.TypeText("Figura $num - $desc")
        Go-End
        $sel.TypeParagraph()
        $sel.Font.Italic = $false
        $sel.Font.Size = 11
        $sel.ParagraphFormat.Alignment = 0
        Add-P ''
        return
    }
    Add-P "[Falta la imagen: $img]"
}

function Add-PageBreak {
    Go-End
    $sel.InsertBreak(7) | Out-Null
}

# ============================================================
#                       PORTADA
# ============================================================
Add-Title 'PROYECTO INTEGRADOR'
Add-Sub 'Sistema Académico AVIOR con React, Node.js y PostgreSQL'
Add-Sub 'CI/CD con GitHub Actions · Docker Hub · Terraform (OCI) · Ansible · Cloudflare'

$sel.ParagraphFormat.Alignment = 1
Add-P ''
Add-P 'AVIOR CORPORATION S.R.L.'
Add-P 'Centro de Instrucción de Aeronáutica Civil — RAB 141 / 142'
Add-P ''
Add-P 'Estudiante: Natalia Valentina Valda Ibáñez'
Add-P 'Repositorio: https://github.com/valecitaaaa12/aviorcorporationsrl'
Add-P 'Fecha: diciembre de 2026'
$sel.ParagraphFormat.Alignment = 0

Add-P ''
Add-Fig 1 'Arquitectura general de la solución' "$imgDir\09-arquitectura.png"

Add-PageBreak

# ============================================================
Add-H1 'Índice'
Go-End
$toc = $doc.TablesOfContents.Add($sel.Range, $true, 1, 3)
Add-P ''
Add-PageBreak

# ============================================================
Add-H1 '1. Resumen ejecutivo'
Add-P 'El presente documento describe el desarrollo y el despliegue completo del Sistema Académico de AVIOR Corporation S.R.L. El proyecto evolucionó desde un sitio estático hacia una solución Full Stack real: un frontend en React 18, una API REST en Node.js + Express y una base de datos PostgreSQL 16.'
Add-P 'La solución incorpora autenticación con JWT y contraseñas cifradas con bcrypt, control de acceso por roles (administrador, instructor y estudiante), diez módulos académicos y un conjunto de 159 pruebas automatizadas: 64 unitarias de backend, 31 de integración, 35 unitarias de frontend y 29 pruebas E2E con Playwright.'
Add-P 'El ciclo DevOps está completamente automatizado. La rama dev ejecuta las pruebas en cada push. La rama main publica las imágenes en Docker Hub, crea la infraestructura en Oracle Cloud con Terraform, configura la máquina virtual con Ansible y conecta el dominio mediante Cloudflare. El pipeline incluye una opción explícita para destruir toda la infraestructura y limpiar el DNS.'

Add-H2 '1.1 Resultados principales'
Add-Table @('Indicador', 'Resultado') @(
    @('Tecnologías integradas', 'React 18 + Node.js/Express + PostgreSQL 16 + Docker'),
    @('Pruebas automatizadas', '159 (64 unitarias backend, 31 integración, 35 unitarias frontend, 29 E2E)'),
    @('Roles del sistema', 'Administrador, Instructor y Estudiante'),
    @('Pipelines', 'dev.yml (pruebas) y main.yml (build, push, deploy y destroy)'),
    @('Infraestructura', 'Terraform OCI: VCN, 2 subredes, IP pública y VM Ubuntu 24.04'),
    @('Configuración', 'Ansible: Docker, Git, UFW, iptables y VNC'),
    @('DNS', 'Cloudflare API: registro A creado/actualizado y eliminado al destruir'),
    @('Verificación local', 'Stack completo healthy en http://localhost:8080')
)

# ============================================================
Add-H1 '2. Requerimientos y alcance'
Add-H2 '2.1 Requerimientos del proyecto'
Add-B 'Proyecto integrado con framework de frontend, backend y base de datos.'
Add-B 'Pipeline DEV: pruebas automatizadas en cada push a la rama dev.'
Add-B 'Pipeline MAIN: empaquetado Docker y publicación en Docker Hub.'
Add-B 'Terraform: creación de VM Ubuntu 24.04, VCN, subredes e IP pública.'
Add-B 'Configuración de la VM con Ansible: Docker, Git, firewall e iptables (puertos 80 y 443).'
Add-B 'Cloudflare: conexión de la IP pública con un dominio.'
Add-B 'Opción para destruir la instancia de Terraform desde el pipeline.'
Add-B 'Mínimo 15 pruebas unitarias, 15 de integración y 15 E2E.'
Add-B 'Documento paso a paso con imágenes, fuera del proyecto.'

Add-H2 '2.2 Cumplimiento'
Add-Table @('Requerimiento', 'Implementación', 'Estado') @(
    @('Frontend', 'React 18 + Vite + React Router 6', 'Cumplido'),
    @('Backend', 'Node.js 20 + Express 4 + JWT + bcrypt', 'Cumplido'),
    @('Base de datos', 'PostgreSQL 16 con 10 tablas e índices', 'Cumplido'),
    @('Pruebas unitarias', '64 backend + 35 frontend = 99', 'Superado'),
    @('Pruebas de integración', '31 (26 con mocks + 5 con PostgreSQL real)', 'Superado'),
    @('Pruebas E2E', '29 flujos Playwright', 'Superado'),
    @('Docker', 'Dockerfiles multi-stage + docker-compose', 'Cumplido'),
    @('Docker Hub', 'Publicación automática desde main', 'Cumplido'),
    @('Terraform', 'VCN, subredes, security list, IP pública y VM', 'Cumplido'),
    @('Ansible', 'Playbook completo de configuración', 'Cumplido'),
    @('Cloudflare', 'Script de DNS + job en el pipeline', 'Cumplido'),
    @('Destruir infraestructura', 'workflow_dispatch con acción "destruir"', 'Cumplido')
)

# ============================================================
Add-H1 '3. Arquitectura de la solución'
Add-P 'La aplicación se organiza en tres capas independientes que se comunican mediante HTTP/JSON y SQL. Docker Compose orquesta los tres contenedores dentro de una red privada, con verificaciones de salud y un volumen persistente para la base de datos.'
Add-Fig 2 'Arquitectura React + Express + PostgreSQL sobre Docker' "$imgDir\09-arquitectura.png"

Add-H2 '3.1 Estructura del repositorio'
Add-Code @'
aviorsrl/
|-- avior-react/          # Frontend React (sitio + Sistema Académico)
|   |-- src/api/          # Cliente HTTP del backend
|   |-- src/context/      # Estado global (API + fallback local)
|   |-- e2e/              # 29 pruebas Playwright
|   `-- tests/unit/       # 35 pruebas Vitest
|-- backend/              # API Express + PostgreSQL
|   |-- src/db/           # Esquema, migración y seed
|   |-- src/routes/       # Auth, bootstrap y CRUD
|   `-- tests/            # 64 unitarias + 31 integración
|-- terraform/            # VCN, subredes, IP pública y VM Ubuntu 24.04
|-- ansible/              # Playbook de configuración
|-- scripts/              # setup-vm.sh y cloudflare-dns.sh
|-- .github/workflows/    # dev.yml y main.yml
|-- docker-compose.yml
`-- docker-compose.prod.yml
'@

Add-H2 '3.2 Stack tecnológico'
Add-Table @('Capa', 'Tecnología', 'Función') @(
    @('Frontend', 'React 18, Vite 5, React Router 6', 'SPA institucional y Sistema Académico'),
    @('Backend', 'Node.js 20, Express 4', 'API REST y reglas de negocio'),
    @('Seguridad', 'JWT, bcryptjs', 'Sesiones y cifrado de contraseñas'),
    @('Base de datos', 'PostgreSQL 16', 'Persistencia de datos académicos'),
    @('Pruebas', 'Jest, Supertest, Vitest, Playwright', 'Calidad en todos los niveles'),
    @('Contenedores', 'Docker, Docker Compose', 'Empaquetado y orquestación'),
    @('Infraestructura', 'Terraform + Oracle Cloud (OCI)', 'VM, red e IP pública'),
    @('Configuración', 'Ansible', 'Aprovisionamiento idempotente'),
    @('DNS/CDN', 'Cloudflare API', 'Dominio y protección')
)

# ============================================================
Add-H1 '4. Backend y base de datos'
Add-P 'La API expone un conjunto de rutas REST bajo /api. Todas las rutas, excepto el inicio de sesión y el healthcheck, requieren un token JWT válido. Además, las operaciones de escritura se restringen por rol.'
Add-H2 '4.1 Endpoints principales'
Add-Table @('Método', 'Ruta', 'Descripción') @(
    @('GET', '/api/health', 'Estado del servicio'),
    @('POST', '/api/auth/login', 'Inicio de sesión y emisión del JWT'),
    @('GET', '/api/auth/me', 'Perfil del usuario autenticado'),
    @('GET', '/api/db', 'Bootstrap de todas las colecciones'),
    @('POST', '/api/db/reset', 'Restaurar datos demo (solo admin)'),
    @('GET/POST/PUT/DELETE', '/api/usuarios', 'CRUD de usuarios (admin)'),
    @('GET/POST/PUT/DELETE', '/api/cursos', 'CRUD de cursos (admin)'),
    @('GET/POST/PUT/DELETE', '/api/inscripciones', 'CRUD de inscripciones'),
    @('GET/POST/PUT/DELETE', '/api/notas', 'Calificaciones'),
    @('GET/POST/PUT/DELETE', '/api/tareas', 'Tareas y exámenes'),
    @('GET/POST/PUT/DELETE', '/api/entregas', 'Entregas de estudiantes'),
    @('GET/POST/PUT/DELETE', '/api/asistencia', 'Asistencia acumulada'),
    @('GET/POST/PUT/DELETE', '/api/registros-asistencia', 'Sesiones y lista'),
    @('GET/POST/PUT/DELETE', '/api/licencias', 'Solicitudes de licencia'),
    @('GET/POST/PUT/DELETE', '/api/anuncios', 'Anuncios institucionales')
)

Add-H2 '4.2 Modelo de datos'
Add-P 'El esquema se crea automáticamente al iniciar el backend. Si la base está vacía, se cargan los datos demo. Las diez tablas son: usuarios, cursos, inscripciones, notas, tareas, entregas, anuncios, registros_asistencia, solicitudes_licencia y asistencia.'
Add-Code @'
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  nombre TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  rol TEXT CHECK (rol IN ('admin','instructor','estudiante')),
  estado TEXT DEFAULT 'activo',
  carnet TEXT, especialidad TEXT, carrera TEXT, sede TEXT
);

CREATE TABLE notas (
  id SERIAL PRIMARY KEY,
  estudiante_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
  curso_id INTEGER REFERENCES cursos(id) ON DELETE CASCADE,
  parcial1 NUMERIC(5,2), parcial2 NUMERIC(5,2), final NUMERIC(5,2),
  promedio NUMERIC(5,2),
  estado TEXT CHECK (estado IN ('aprobado','reprobado'))
);
'@

# ============================================================
Add-H1 '5. Frontend y Sistema Académico'
Add-P 'El frontend conserva el diseño institucional (guindo #8B0000, negro #0A0A0A y blanco) y agrega la integración real con la API. El contexto global intenta primero el backend; si no hay conexión, mantiene la experiencia con datos demo en localStorage.'
Add-H2 '5.1 Sitio institucional'
Add-Fig 3 'Página de inicio del sitio institucional AVIOR' "$imgDir\01-sitio-institucional.png"

Add-H2 '5.2 Inicio de sesión'
Add-P 'La pantalla de acceso permite ingresar con las tres cuentas demo o escribir un correo y contraseña. El formulario llama a POST /api/auth/login y guarda el token en sessionStorage.'
Add-Fig 4 'Pantalla de inicio de sesión del Sistema Académico' "$imgDir\02-login.png"

Add-H2 '5.3 Panel del administrador'
Add-P 'El administrador accede a la gestión de estudiantes, instructores, cursos e inscripciones, además de calificaciones, asistencia, tareas, entregas, reportes y anuncios.'
Add-Fig 5 'Panel principal del administrador' "$imgDir\03-dashboard-admin.png"

Add-H2 '5.4 Gestión de estudiantes'
Add-Fig 6 'Módulo de estudiantes con búsqueda y acciones' "$imgDir\04-estudiantes.png"

Add-H2 '5.5 Catálogo de cursos'
Add-Fig 7 'Módulo de cursos con instructor, duración y créditos' "$imgDir\05-cursos.png"

Add-H2 '5.6 Calificaciones'
Add-Fig 8 'Módulo de calificaciones con promedio y estado' "$imgDir\06-calificaciones.png"

Add-H2 '5.7 Reportes académicos'
Add-Fig 9 'Reportes: estudiantes por carrera y asistencia promedio' "$imgDir\07-reportes.png"

Add-H2 '5.8 Panel del estudiante'
Add-Fig 10 'Vista del estudiante: Mis Cursos' "$imgDir\08-dashboard-estudiante.png"

Add-H2 '5.9 Cuentas de demostración'
Add-Table @('Rol', 'Correo', 'Contraseña') @(
    @('Administrador', 'admin@avior.edu.bo', 'admin123'),
    @('Instructor', 'cmamani@avior.edu.bo', 'inst123'),
    @('Estudiante', 'acondori@avior.edu.bo', 'est123')
)

# ============================================================
Add-H1 '6. Pruebas automatizadas'
Add-P 'Se implementaron pruebas en los tres niveles solicitados. Las pruebas de backend usan Jest y Supertest; las de frontend usan Vitest con jsdom; las E2E usan Playwright y levantan el stack completo.'
Add-H2 '6.1 Distribución de las 159 pruebas'
Add-Table @('Nivel', 'Cantidad', 'Herramienta', 'Cobertura') @(
    @('Unitarias backend', '64', 'Jest', 'Validaciones, cálculos y JWT'),
    @('Integración backend', '31', 'Jest + Supertest', 'API con mocks y PostgreSQL real'),
    @('Unitarias frontend', '35', 'Vitest', 'Helpers y cliente HTTP'),
    @('E2E', '29', 'Playwright', 'Sitio, login y módulos por rol')
)
Add-Fig 11 'Resumen visual de la cobertura de pruebas' "$imgDir\16-tests.png"

Add-H2 '6.2 Comandos de ejecución'
Add-Code @'
# Backend (unitarias + integración)
cd backend
npm test

# Frontend (unitarias)
cd avior-react
npm test

# E2E (levanta backend y frontend automáticamente)
cd avior-react
npm run test:e2e
'@

Add-H2 '6.3 Resultados locales'
Add-Code @'
Backend:
  Test Suites: 5 passed, 5 total
  Tests:       95 passed, 95 total

Frontend:
  Test Files: 2 passed, 2 total
  Tests:      35 passed, 35 total

E2E:
  29 passed (1.1m)
'@

# ============================================================
Add-H1 '7. Docker y Docker Hub'
Add-P 'La solución se empaqueta en dos imágenes. La API usa Node 20 Alpine y ejecuta el servidor en el puerto 5000. El frontend usa un build multi-stage: Node compila React y Nginx sirve el resultado en el puerto 80, con proxy /api hacia el backend.'
Add-H2 '7.1 Dockerfile del backend'
Add-Code @'
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
ENV NODE_ENV=production
ENV PORT=5000
EXPOSE 5000
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:5000/api/health').then(r=>process.exit(r.ok?0:1))"
CMD ["node", "src/server.js"]
'@

Add-H2 '7.2 Dockerfile del frontend'
Add-Code @'
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine AS production
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- http://127.0.0.1/healthz || exit 1
CMD ["nginx", "-g", "daemon off;"]
'@

Add-H2 '7.3 Docker Compose'
Add-P 'El archivo docker-compose.yml define tres servicios (db, backend y frontend), una red privada y un volumen para PostgreSQL. El archivo docker-compose.prod.yml usa las imágenes publicadas en Docker Hub y se emplea en la VM.'
Add-Code @'
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: avior
    ports: ["5433:5432"]
    volumes: [avior_pgdata:/var/lib/postgresql/data]

  backend:
    build: ./backend
    environment:
      DATABASE_URL: postgres://postgres:postgres@db:5432/avior
    ports: ["5000:5000"]

  frontend:
    build: ./avior-react
    depends_on: [backend]
    ports: ["8080:80"]
'@

Add-H2 '7.4 Verificación local'
Add-P 'Se ejecutó docker compose up -d --build y se verificó el estado de los tres contenedores, la respuesta del healthcheck y el inicio de sesión a través del proxy de Nginx.'
Add-Fig 12 'Contenedores e imágenes Docker en ejecución' "$imgDir\17-docker-ps.png"
Add-Fig 13 'Healthcheck de la API a través de Nginx (http://localhost:8080/api/health)' "$imgDir\18-api-health.png"

# ============================================================
Add-H1 '8. Pipeline DEV — Pruebas automatizadas'
Add-P 'El workflow dev.yml se dispara con cada push o pull request a la rama dev. Ejecuta tres jobs en paralelo: backend con PostgreSQL como servicio, frontend con Vitest y build, y E2E con Playwright. Si cualquiera falla, el pipeline se marca en rojo y bloquea la integración.'
Add-Fig 14 'Pipeline DEV: pruebas de backend, frontend y E2E' "$imgDir\10-pipeline-dev.png"

Add-H2 '8.1 Fragmento del workflow'
Add-Code @'
name: DEV · Pruebas automatizadas
on:
  push:
    branches: [dev]
  pull_request:
    branches: [dev]

jobs:
  backend-tests:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_USER: postgres
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: avior
        ports: ["5432:5432"]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
        working-directory: backend
      - run: npm test
        working-directory: backend
        env:
          DATABASE_URL: postgres://postgres:postgres@localhost:5432/avior
'@

# ============================================================
Add-H1 '9. Pipeline MAIN — Pruebas, Docker Hub y despliegue'
Add-P 'El workflow main.yml se ejecuta con cada push a main o de forma manual. Primero valida las tres suites; luego publica las imágenes, crea la infraestructura, configura la VM y actualiza Cloudflare.'
Add-Fig 15 'Pipeline MAIN: pruebas, Docker Hub, Terraform, Ansible y Cloudflare' "$imgDir\11-pipeline-main.png"

Add-H2 '9.1 Publicación en Docker Hub'
Add-P 'Se construyen y publican las imágenes tinivalda/avior-api y tinivalda/avior-web con las etiquetas latest y el SHA del commit. Se utiliza docker/build-push-action con caché de GitHub Actions.'
Add-Code @'
- name: Construir y publicar API
  uses: docker/build-push-action@v6
  with:
    context: ./backend
    file: ./backend/Dockerfile
    push: true
    tags: |
      ${{ secrets.DOCKERHUB_USERNAME }}/avior-api:latest
      ${{ secrets.DOCKERHUB_USERNAME }}/avior-api:${{ github.sha }}
'@

Add-H2 '9.2 Secretos configurados en GitHub'
Add-Table @('Secreto', 'Uso') @(
    @('DOCKERHUB_USERNAME / DOCKERHUB_TOKEN', 'Publicación de imágenes'),
    @('OCI_TENANCY_OCID / OCI_USER_OCID / OCI_FINGERPRINT', 'Autenticación en Oracle Cloud'),
    @('OCI_PRIVATE_KEY / OCI_REGION / OCI_COMPARTMENT_OCID', 'Terraform'),
    @('SSH_PUBLIC_KEY / SSH_PRIVATE_KEY', 'Acceso a la VM y Ansible'),
    @('CLOUDFLARE_API_TOKEN / ZONE_ID / RECORD_NAME', 'Registro DNS'),
    @('POSTGRES_PASSWORD / JWT_SECRET / VNC_PASSWORD', 'Configuración de producción')
)

# ============================================================
Add-H1 '10. Terraform — Infraestructura en Oracle Cloud'
Add-P 'Terraform crea una VCN con dos subredes, una pública con Internet Gateway y otra privada. La instancia es Ubuntu 24.04 en el shape VM.Standard.E2.1.Micro (Always Free) con IP pública asignada. La Security List permite SSH (22), HTTP (80), HTTPS (443), VNC (5900-5901) e ICMP.'
Add-Fig 16 'Recursos creados por Terraform en Oracle Cloud' "$imgDir\12-infra-oci.png"

Add-H2 '10.1 Comandos'
Add-Code @'
cd terraform
cp terraform.tfvars.example terraform.tfvars
# Completar OCIDs, fingerprint, región y clave SSH
terraform init
terraform plan
terraform apply -auto-approve
terraform output public_ip
'@

Add-H2 '10.2 Variables principales'
Add-Table @('Variable', 'Descripción') @(
    @('tenancy_ocid', 'OCID del tenancy'),
    @('user_ocid', 'OCID del usuario de OCI'),
    @('fingerprint', 'Fingerprint de la API key'),
    @('private_key_path', 'Ruta de la clave privada PEM'),
    @('region', 'Región de OCI (por defecto us-ashburn-1)'),
    @('compartment_ocid', 'Compartment del proyecto'),
    @('ssh_public_key', 'Clave pública para la VM'),
    @('instance_shape', 'VM.Standard.E2.1.Micro'),
    @('vcn_cidr / public_subnet_cidr / private_subnet_cidr', 'Rangos de red')
)

# ============================================================
Add-H1 '11. Ansible — Configuración de la VM'
Add-P 'El playbook de Ansible convierte una VM recién creada en un servidor listo para producción. Instala Docker y Compose, Git, UFW e iptables, configura VNC y despliega el stack desde Docker Hub.'
Add-Fig 17 'Flujo del playbook de Ansible' "$imgDir\13-ansible.png"

Add-H2 '11.1 Tareas principales'
Add-Table @('Tarea', 'Efecto') @(
    @('Paquetes base', 'git, curl, ufw, iptables y jq'),
    @('Docker', 'Instalación oficial, servicio habilitado y usuario en el grupo docker'),
    @('Firewall UFW', 'Política deny y puertos 22, 80, 443, 5900 y 5901 permitidos'),
    @('iptables', 'Reglas explícitas para 22, 80 y 443'),
    @('VNC', 'TigerVNC con contraseña y servicio systemd en el puerto 5900'),
    @('Despliegue', 'docker-compose.prod.yml y .env en /opt/avior'),
    @('Arranque', 'docker compose up -d --pull always')
)

Add-H2 '11.2 Ejecución manual'
Add-Code @'
ansible-playbook -i ansible/inventory.ini ansible/playbook.yml
'@

Add-P 'También se incluye una alternativa sin Ansible: scripts/setup-vm.sh, que ejecuta los mismos pasos de forma idempotente.'

# ============================================================
Add-H1 '12. Cloudflare — Dominio y DNS'
Add-P 'El script scripts/cloudflare-dns.sh utiliza la API v4 de Cloudflare para buscar el registro A del dominio, crearlo o actualizarlo con la IP pública y, al destruir la infraestructura, eliminarlo.'
Add-Fig 18 'Flujo de configuración DNS con Cloudflare' "$imgDir\14-cloudflare.png"

Add-H2 '12.1 Uso'
Add-Code @'
export CLOUDFLARE_API_TOKEN=...
export CLOUDFLARE_ZONE_ID=...
export CLOUDFLARE_RECORD_NAME=avior.midominio.com

PUBLIC_IP=$(cd terraform && terraform output -raw public_ip)
PUBLIC_IP=$PUBLIC_IP bash scripts/cloudflare-dns.sh create
bash scripts/cloudflare-dns.sh delete
'@

Add-P 'En el pipeline, el job cloudflare se ejecuta después de Ansible, obtiene la IP desde los outputs de Terraform y crea el registro proxied. Al destruir, borra el registro para no dejar DNS huérfano.'

# ============================================================
Add-H1 '13. Destrucción de la infraestructura'
Add-P 'El workflow main.yml incluye un input manual llamado accion con dos opciones: desplegar y destruir. Al elegir destruir, el pipeline omite la publicación de imágenes, recupera el terraform.tfstate del último run exitoso y ejecuta terraform destroy.'
Add-Fig 19 'Flujo de destrucción de la infraestructura' "$imgDir\15-destroy.png"

Add-H2 '13.1 Pasos para destruir'
Add-B 'Abrir GitHub → Actions → MAIN · Pruebas, Docker Hub, Terraform, Ansible y Cloudflare.'
Add-B 'Pulsar Run workflow y seleccionar la acción destruir.'
Add-B 'El pipeline descarga el artefacto terraform-state del run anterior.'
Add-B 'Ejecuta terraform destroy y elimina VM, IP, subredes, security lists y VCN.'
Add-B 'Elimina el registro DNS en Cloudflare.'
Add-B 'Guarda el estado vacío como artefacto para futuras ejecuciones.'

Add-H2 '13.2 Destrucción local'
Add-Code @'
cd terraform
terraform destroy -auto-approve
'@

# ============================================================
Add-H1 '14. Guía paso a paso para reproducir el proyecto'
Add-H2 'Paso 1 — Clonar el repositorio'
Add-Code @'
git clone https://github.com/valecitaaaa12/aviorcorporationsrl.git
cd aviorcorporationsrl
'@

Add-H2 'Paso 2 — Ejecutar el stack local'
Add-Code @'
docker compose up -d --build
# Frontend: http://localhost:8080
# API:      http://localhost:5000/api/health
'@

Add-H2 'Paso 3 — Ejecutar las pruebas'
Add-Code @'
cd backend; npm install; npm test; cd ..
cd avior-react; npm install; npm test; npm run test:e2e
'@

Add-H2 'Paso 4 — Configurar los secretos de GitHub'
Add-P 'En Settings → Secrets and variables → Actions, crear los secretos listados en la sección 9.2. Sin ellos, los jobs de Docker Hub, Terraform, Ansible y Cloudflare no pueden ejecutarse.'

Add-H2 'Paso 5 — Activar el pipeline DEV'
Add-Code @'
git checkout -b dev
git add .
git commit -m "feat: sistema academico full stack con CI/CD"
git push -u origin dev
'@
Add-P 'Cada push a dev ejecuta automáticamente las 159 pruebas y publica el reporte de Playwright como artefacto.'

Add-H2 'Paso 6 — Desplegar desde MAIN'
Add-Code @'
git checkout main
git merge dev
git push origin main
'@
Add-P 'El pipeline construye y publica las imágenes, crea la VM, ejecuta Ansible y configura Cloudflare. Al finalizar, el sitio queda disponible en la IP pública y en el dominio configurado.'

Add-H2 'Paso 7 — Verificar el despliegue'
Add-Code @'
curl http://IP_PUBLICA/api/health
curl http://IP_PUBLICA/healthz
# Abrir en el navegador:
# http://IP_PUBLICA
# http://IP_PUBLICA/login
'@

Add-H2 'Paso 8 — Acceso VNC'
Add-Code @'
# Cliente VNC hacia la IP pública
IP_PUBLICA:5900
# Contraseña definida en el secreto VNC_PASSWORD
'@

Add-H2 'Paso 9 — Destruir la infraestructura'
Add-P 'Ejecutar el workflow main con la acción destruir. El pipeline elimina todos los recursos de OCI y el registro DNS de Cloudflare.'

# ============================================================
Add-H1 '15. Conclusiones'
Add-B 'Se construyó un proyecto Full Stack real con React, Express y PostgreSQL, superando el alcance mínimo de pruebas exigido.'
Add-B 'Las 159 pruebas automatizadas cubren validaciones, cálculos, seguridad, API, interfaz y flujos completos de usuario.'
Add-B 'Docker Compose permite levantar el sistema completo con un solo comando y con healthchecks verificables.'
Add-B 'El pipeline DEV garantiza que ningún cambio roto llegue a la rama principal.'
Add-B 'El pipeline MAIN automatiza el ciclo completo: pruebas, imágenes, infraestructura, configuración y DNS.'
Add-B 'Terraform y Ansible hacen la infraestructura reproducible y configurable sin pasos manuales.'
Add-B 'Cloudflare conecta la IP pública con un dominio real y aporta HTTPS y CDN.'
Add-B 'La opción destruir permite limpiar todos los recursos y evitar costos residuales.'

# ============================================================
Add-H1 '16. Referencias'
Add-B 'Repositorio: https://github.com/valecitaaaa12/aviorcorporationsrl'
Add-B 'React: https://react.dev'
Add-B 'Express: https://expressjs.com'
Add-B 'PostgreSQL: https://www.postgresql.org/docs'
Add-B 'Docker: https://docs.docker.com'
Add-B 'GitHub Actions: https://docs.github.com/actions'
Add-B 'Terraform: https://developer.hashicorp.com/terraform'
Add-B 'Oracle Cloud Infrastructure: https://www.oracle.com/cloud/'
Add-B 'Ansible: https://docs.ansible.com'
Add-B 'Cloudflare API: https://developers.cloudflare.com/api'

# ---------------- Pie de página ----------------
$footer = $doc.Sections.Item(1).Footers.Item(1).Range
$footer.Text = 'AVIOR CORPORATION S.R.L. — Proyecto Integrador — Sistema Académico Full Stack'
$footer.Font.Size = 8
$footer.Font.Color = $GRIS_TINTA
$footer.ParagraphFormat.Alignment = 1
$footer.Collapse(1) | Out-Null
$footer.InsertAfter("`t`t")
$doc.Fields.Add($footer, 33) | Out-Null

Write-Host "Guardando documento en: $outPath"
$doc.SaveAs2($outPath, 16)
$doc.Close()
$word.Quit()
[System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
Write-Host 'Documento generado correctamente.'
