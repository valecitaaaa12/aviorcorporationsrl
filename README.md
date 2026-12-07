# AVIOR Corporation S.R.L. — Proyecto Integrador

Sistema web completo para el **Centro de Instrucción de Aeronáutica Civil AVIOR**, certificado por la DGAC bajo RAB 141/142. Incluye sitio institucional, Sistema Académico con autenticación por roles, API REST, base de datos PostgreSQL y todo el ciclo DevOps (pruebas, Docker, Terraform, Ansible y Cloudflare).

---

## Arquitectura

```
┌──────────────────────┐       ┌──────────────────────┐       ┌──────────────────┐
│  React 18 + Vite     │──────▶│  Express + Node.js   │──────▶│  PostgreSQL 16   │
│  Nginx (SPA)         │ /api  │  JWT + bcrypt        │  SQL  │  Datos académicos│
└──────────────────────┘       └──────────────────────┘       └──────────────────┘
          │                              │
          └──────── Docker Compose ──────┘
                         │
          GitHub Actions (dev / main)
                         │
     Terraform (OCI) → Ansible → Cloudflare DNS
```

| Capa | Tecnología |
|------|------------|
| Frontend | React 18, React Router 6, Vite 5, CSS propio |
| Backend | Node.js 20, Express 4, JWT, bcrypt, pg |
| Base de datos | PostgreSQL 16 |
| Pruebas | Jest + Supertest · Vitest · Playwright |
| Contenedores | Docker multi-stage + Docker Compose |
| Infraestructura | Terraform (Oracle Cloud OCI) |
| Configuración | Ansible (Docker, Git, UFW, iptables, VNC) |
| DNS / CDN | Cloudflare API |

---

## Estructura del repositorio

```
aviorsrl/
├── avior-react/          # Frontend React (sitio + Sistema Académico)
│   ├── src/api/          # Cliente HTTP del backend
│   ├── src/context/      # Estado global (API + fallback local)
│   ├── e2e/              # 29 pruebas Playwright
│   └── tests/unit/       # 35 pruebas Vitest
├── backend/              # API Express + PostgreSQL
│   ├── src/db/           # Esquema, migración y seed
│   ├── src/routes/       # Auth, bootstrap y CRUD
│   └── tests/            # 64 unitarias + 31 integración
├── terraform/            # VCN, subredes, IP pública y VM Ubuntu 24.04
├── ansible/              # Playbook de configuración de la VM
├── scripts/              # setup-vm.sh y cloudflare-dns.sh
├── .github/workflows/    # dev.yml (tests) y main.yml (despliegue)
├── docker-compose.yml    # Stack de desarrollo
└── docker-compose.prod.yml
```

---

## Inicio rápido (local)

### Requisitos
- Node.js 20+
- Docker Desktop (para PostgreSQL y el stack completo)

### 1. Base de datos + backend + frontend con Docker

```bash
docker compose up -d --build
# Frontend: http://localhost:8080
# API:      http://localhost:5000/api/health
```

### 2. Desarrollo con recarga en caliente

```bash
# Terminal 1 — base de datos
docker compose up -d db

# Terminal 2 — API
cd backend
npm install
npm start          # http://localhost:5000

# Terminal 3 — React
cd avior-react
npm install
npm run dev        # http://localhost:5173 (proxy /api → 5000)
```

### Cuentas demo

| Rol | Correo | Contraseña |
|-----|--------|------------|
| Administrador | `admin@avior.edu.bo` | `admin123` |
| Instructor | `cmamani@avior.edu.bo` | `inst123` |
| Estudiante | `acondori@avior.edu.bo` | `est123` |

---

## Pruebas

```bash
# Backend (unitarias + integración con PostgreSQL real)
cd backend
npm test

# Frontend (unitarias)
cd avior-react
npm test

# E2E (levanta backend + frontend automáticamente)
cd avior-react
npm run test:e2e
```

| Tipo | Cantidad | Herramienta |
|------|---------:|-------------|
| Unitarias backend | 64 | Jest |
| Integración backend | 31 | Jest + Supertest (+ PostgreSQL real) |
| Unitarias frontend | 35 | Vitest |
| E2E | 29 | Playwright |

> Los E2E requieren PostgreSQL en `localhost:5433` (`docker compose up -d db`).

---

## CI/CD

### `dev` — Pruebas automatizadas
Cada push o pull request a `dev` ejecuta:
1. **Backend**: unitarias + integración contra PostgreSQL (servicio de GitHub Actions).
2. **Frontend**: 35 unitarias + build de producción.
3. **E2E**: Playwright con backend y frontend levantados por el propio runner.

### `main` — Pruebas y despliegue
Cada push a `main` (o ejecución manual) ejecuta:

1. Las tres suites de pruebas.
2. **Docker Hub**: construye y publica `avior-api` y `avior-web` (`latest` + SHA).
3. **Terraform**: crea VCN, subredes, IP pública y VM Ubuntu 24.04 en OCI.
4. **Ansible**: instala Docker, Git, UFW, iptables y VNC; despliega el stack.
5. **Cloudflare**: apunta el dominio al IP público.

### Destruir la infraestructura
Desde **Actions → MAIN · Pruebas, Docker Hub, Terraform... → Run workflow**:

- Acción: **`destruir`**

El pipeline descarga el `terraform.tfstate` guardado como artefacto, ejecuta
`terraform destroy` y elimina el registro DNS de Cloudflare. También puede
ejecutarse localmente:

```bash
cd terraform
terraform destroy -auto-approve
```

---

## Secretos requeridos en GitHub

| Secreto | Descripción |
|---------|-------------|
| `DOCKERHUB_USERNAME` | Usuario de Docker Hub |
| `DOCKERHUB_TOKEN` | Token de acceso de Docker Hub |
| `OCI_TENANCY_OCID` | OCID del tenancy |
| `OCI_USER_OCID` | OCID del usuario |
| `OCI_FINGERPRINT` | Fingerprint de la API key |
| `OCI_PRIVATE_KEY` | Contenido de la clave privada PEM |
| `OCI_REGION` | Región OCI (el despliegue actual usa `sa-saopaulo-1`) |
| `OCI_COMPARTMENT_OCID` | Compartment del proyecto |
| `SSH_PUBLIC_KEY` | Clave pública para la VM |
| `SSH_PRIVATE_KEY` | Clave privada correspondiente |
| `CLOUDFLARE_API_TOKEN` | Token con permiso DNS:Edit |
| `CLOUDFLARE_ZONE_ID` | ID de la zona del dominio |
| `CLOUDFLARE_RECORD_NAME` | Dominio/subdominio (p. ej. `avior.com.bo`) |
| `POSTGRES_PASSWORD` | Contraseña de PostgreSQL en producción |
| `JWT_SECRET` | Secreto de firma de tokens |
| `VNC_PASSWORD` | Contraseña del servidor VNC |

---

## Infraestructura

### Terraform (`terraform/`)
- VCN `10.0.0.0/16`
- Subred pública `10.0.1.0/24` con Internet Gateway e IP pública
- Subred privada `10.0.2.0/24`
- Security List declarativa: 22 (SSH), 80 (HTTP), 443 (HTTPS), ICMP; VNC no se expone. La regla ya aplicada en OCI requiere sincronización.
- VM **Ubuntu 24.04** con shapes Always Free (`VM.Standard.E2.1.Micro` o
  `VM.Standard.A1.Flex`). El pipeline reintenta solo esos shapes; si no hay
  capacidad, falla sin crear una VM facturable. Las imágenes Docker se publican
  para AMD64 y ARM64.

```bash
cd terraform
cp terraform.tfvars.example terraform.tfvars   # completa tus datos
terraform init
terraform plan
terraform apply
terraform output public_ip
```

### Ansible (`ansible/`)
```bash
ansible-playbook -i ansible/inventory.ini ansible/playbook.yml
```
Instala Docker + Compose, Git, UFW e iptables, configura VNC ligado a localhost y despliega
`docker-compose.prod.yml` en `/opt/avior`.

Alternativa sin Ansible:
```bash
sudo env DOCKERHUB_USERNAME=tinivalda \
  POSTGRES_PASSWORD='<secreto de 16+ caracteres>' \
  JWT_SECRET='<secreto de 32+ caracteres>' \
  VNC_PASSWORD='<secreto de 8+ caracteres>' \
  bash scripts/setup-vm.sh
```

El servidor VNC no se publica en Internet. Para acceder, abre un túnel SSH:
`ssh -L 5901:127.0.0.1:5901 ubuntu@<IP_PUBLICA>` y conecta tu cliente VNC a
`127.0.0.1:5901`.

### Cloudflare (`scripts/cloudflare-dns.sh`)
```bash
PUBLIC_IP=$(cd terraform && terraform output -raw public_ip)
PUBLIC_IP=$PUBLIC_IP bash scripts/cloudflare-dns.sh create
bash scripts/cloudflare-dns.sh delete   # al destruir
```

---

## Despliegue actual

| Elemento | Valor |
| --- | --- |
| URL por IP | `http://147.15.104.68` |
| URL temporal | `http://147.15.104.68.sslip.io` |
| Dominio | `avior.com.bo` (zona y registro A proxied en Cloudflare; pendiente de registro en NIC Bolivia) |
| API | `http://147.15.104.68/api/health` |
| VNC | Configuración objetivo: localhost por túnel SSH; la regla VNC pública actual queda pendiente de aplicar |
| Región OCI | `sa-saopaulo-1` |
| Shape desplegado | `VM.Standard.E3.Flex` (1 OCPU / 1 GB; VM existente, verificar costos y planificar migración antes de cambiarla) |
| Nameservers | `aleena.ns.cloudflare.com`, `carmelo.ns.cloudflare.com` |
> **Hallazgo de consola OCI/Cloudflare (7/12/2026):** `avior-vm` está activa en `147.15.104.68` (Ubuntu 24.04); también permanece activa una VM anterior `avior-web` en `150.230.69.130`. La lista de seguridad aplicada todavía permite VNC `5900-5901` desde `0.0.0.0/0`; el Terraform actualizado elimina esa apertura y Ansible liga VNC a localhost, pero falta desplegar la corrección. La zona Cloudflare está **pending**, usa SSL/TLS **Flexible** y todavía no muestra certificado de borde; el dominio no registrado impide activarlo.

El `VM.Standard.E3.Flex` que ya está ejecutándose no aparece entre los shapes Always Free publicados por Oracle. Revisa Billing antes de conservarlo; las creaciones nuevas quedan limitadas a `VM.Standard.E2.1.Micro` o `VM.Standard.A1.Flex` ([recursos Always Free de OCI](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm)).

> **Estado verificado el 7/12/2026:** `avior.com.bo` sigue sin resolver
> (NXDOMAIN en 8.8.8.8); la consulta oficial WHOIS del 6/12 devolvió “Nombre de
> dominio no registrado”. La zona y el registro A ya existen en Cloudflare.
> La IP y el hostname temporal responden HTTP 200, incluida la API
> `/api/health`. Para activar el dominio, el titular debe registrarlo en
> [NIC Bolivia](https://nic.bo) (categoría `.com.bo`, tercer nivel, Bs 280/año)
> y delegarlo a los dos nameservers indicados arriba. Ver [`docs/DOMINIO.md`](docs/DOMINIO.md)
> para el procedimiento oficial paso a paso.

---

## API REST

Base: `http://localhost:5000/api`

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/health` | Estado del servicio |
| POST | `/auth/login` | Login (JWT) |
| GET | `/auth/me` | Perfil autenticado |
| GET | `/db` | Bootstrap de todas las colecciones |
| POST | `/db/reset` | Restaurar datos demo (admin) |
| CRUD | `/usuarios`, `/cursos`, `/inscripciones`, `/notas` | Recursos académicos |
| CRUD | `/tareas`, `/entregas`, `/anuncios`, `/asistencia` | Aula virtual |
| CRUD | `/registros-asistencia`, `/licencias` | Asistencia y licencias |

Todas las rutas (excepto login y health) requieren `Authorization: Bearer <token>`.

---

## Modo local (fallback)

Si la API no está disponible, el frontend detecta el fallo de conexión y sigue
funcionando con los datos demo en `localStorage`. Al iniciar sesión con el
backend activo, toda la información se carga y persiste en PostgreSQL.

---

## Autor

**Natalia Valentina Valda Ibáñez** — Proyecto Integrador AVIOR Corporation S.R.L.

## Entregables de las prácticas

Los documentos finales de entrega están incluidos en [`docs/entregables/`](docs/entregables/):

- [Proyecto Integrador (APA 7)](docs/entregables/Proyecto_Integrador_AVIOR_APA7_Valda.docx)
- [Práctica 4.2: Pipeline CI/CD](docs/entregables/Practica_4.2_AVIOR_Pipeline_Valda.docx)
