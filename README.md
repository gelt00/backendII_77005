# Backend II - Entrega Clase 07

Proyecto base para la consigna de **Ruteo avanzado y manejo de políticas de autorización**.

## Qué incluye

- Node.js + Express.
- MongoDB + Mongoose.
- Handlebars para login, registro, perfil y panel admin.
- Passport Local para `register` y `login`.
- Passport JWT para sesión actual (`current`).
- JWT en cookie `httpOnly`.
- Políticas por rol: `PUBLIC`, `AUTHENTICATED`, `USER`, `PREMIUM`, `ADMIN`.
- CRUD de usuarios + gestión de roles desde API y vista admin.

## Estructura del proyecto (rutas clave)

```txt
src/
├── app.js
├── config/
│   └── passport.config.js
├── middlewares/
│   ├── activity.middleware.js
│   └── policies.middleware.js
├── models/
│   ├── User.js
│   └── Cart.js
├── routes/
│   ├── views.router.js
│   ├── sessions.router.js
│   └── users.router.js
└── utils/
    ├── hash.js
    └── jwt.js
```

## Requisitos previos

- Node.js 18+
- MongoDB local o remoto

## Instalación

1. Copiar variables de entorno:

```bash
cp .env.example .env
```

2. Instalar dependencias:

```bash
npm install
```

3. Levantar el proyecto:

```bash
npm run dev
```

## Rutas principales

### Vistas (`src/routes/views.router.js`)

- `GET /` → redirige a `/login`.
- `GET /login` → formulario de login.
- `GET /register` → formulario de registro.
- `GET /profile` → perfil de usuario autenticado.
- `GET /admin` → panel admin (solo rol `admin`).
- `GET /admin/users` → administrador de usuarios con estado de sesión (solo rol `admin`).

### Sesiones (`src/routes/sessions.router.js`)

- `POST /api/sessions/register` → registra usuario y redirige a login.
- `POST /api/sessions/login` → autentica, setea cookie JWT, actualiza actividad y redirige a profile.
- `GET /api/sessions/current` → devuelve payload del usuario autenticado.
- `GET /api/sessions/logout` → limpia cookie JWT y redirige a login.
- `POST /api/sessions/change-password` → cambia contraseña del usuario autenticado.

### Usuarios (`src/routes/users.router.js`)

- `GET /api/users` → lista usuarios (solo `admin`).
- `GET /api/users/:uid` → detalle de usuario (`admin` o dueño del recurso).
- `POST /api/users` → crea usuario con carrito asociado (solo `admin`).
- `PUT /api/users/:uid` → actualiza usuario completo (solo `admin`).
- `PATCH /api/users/:uid/role` → actualiza rol en formato API JSON (solo `admin`).
- `POST /api/users/:uid/role` → actualiza rol y redirige a `/admin/users` (solo `admin`, pensado para formulario de vista).
- `DELETE /api/users/:uid` → elimina usuario (solo `admin`).

## Flujo sugerido de prueba

1. Ir a `/register` y crear usuario.
2. Ir a `/login` e iniciar sesión.
3. Verificar `/profile`.
4. Probar `GET /api/sessions/current`.
5. Probar cambio de contraseña con `POST /api/sessions/change-password`.
6. Cerrar sesión en `/api/sessions/logout`.

### Proceso 2: flujo de administración

1. Crear/usar un usuario admin.
2. Ingresar a `/admin`.
3. Abrir `/admin/users` para gestionar usuarios.
4. Cambiar rol desde interfaz (usa `POST /api/users/:uid/role`).
5. Validar rol también por API con `PATCH /api/users/:uid/role`.

### Proceso 3: validación de políticas

- Entrar a `/profile` sin login → debe rechazar.
- Entrar a `/admin` con usuario no admin → debe rechazar.
- Consumir `GET /api/users/:uid` con un usuario distinto al autenticado (no admin) → debe devolver `403`.

## Cómo promover un usuario a admin (MongoDB)

Para pruebas rápidas, puedes promover un usuario manualmente:

```js
db.users.updateOne(
  { email: 'tu_correo@dominio.com' },
  { $set: { role: 'admin' } }
)
```