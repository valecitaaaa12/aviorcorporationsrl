# AVIOR — API Académica

API REST del Sistema Académico de AVIOR Corporation S.R.L.

- **Stack:** Node.js 20 · Express 4 · PostgreSQL 16 · JWT · bcrypt
- **Puerto:** 5000
- **Base de datos:** `postgres://postgres:postgres@localhost:5433/avior`

## Comandos

```bash
npm install
npm start        # servidor
npm run dev      # recarga automática
npm run seed     # reinicia los datos demo
npm test         # unitarias + integración
```

## Variables de entorno

| Variable | Valor por defecto |
|----------|-------------------|
| `PORT` | `5000` |
| `DATABASE_URL` | `postgres://postgres:postgres@localhost:5433/avior` |
| `JWT_SECRET` | `avior-dev-secret-change-me` |
| `JWT_EXPIRES_IN` | `8h` |
| `AUTO_MIGRATE` | `true` |
| `SEED_DEMO` | `true` |

## Estructura

```
backend/
├── src/
│   ├── app.js              # Express + rutas
│   ├── server.js           # arranque + migración/seed
│   ├── db/
│   │   ├── pool.js         # PostgreSQL Pool
│   │   ├── schema.sql      # 10 tablas e índices
│   │   ├── migrate.js
│   │   ├── seed-data.js
│   │   └── seed.js
│   ├── middleware/auth.js  # JWT + roles
│   ├── routes/             # auth, db, crud, recursos
│   └── utils/              # validaciones y cálculos
└── tests/
    ├── unit/               # 64 pruebas
    └── integration/        # 31 pruebas (mocks + PostgreSQL real)
```

En el arranque, si `AUTO_MIGRATE` no es `false`, se crean las tablas y —si la
base está vacía— se cargan automáticamente los datos demo.
