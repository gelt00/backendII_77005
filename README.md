# Backend II - Proyecto Final

Sistema de autenticacion hibrido con Node.js, Express, MongoDB, Passport, JWT, sesiones persistidas y autorizacion por roles.

## Que incluye

- Node.js + Express.
- MongoDB + Mongoose.
- Handlebars para login, registro, perfil y panel admin.
- Passport Local para registro y login.
- Passport JWT para proteger APIs con cookie `authToken` o Bearer token.
- Passport GitHub para login OAuth.
- `express-session` + `connect-mongo` para persistir sesiones OAuth.
- JWT con payload `{ userId, role }` y expiracion de 1h.
- Cookie `authToken` con `httpOnly`, `sameSite: 'Lax'` y `secure` solo en produccion.
- Politicas por rol: `PUBLIC`, `AUTHENTICATED`, `USER`, `PREMIUM`, `ADMIN`.
- API homologada bajo `/api/v1`.

## Estructura del proyecto

```txt
src/
|-- app.js
|-- config/
|   `-- passport.config.js
|-- controllers/
|   |-- auth.controller.js
|   |-- protected.controller.js
|   `-- session.controller.js
|-- middlewares/
|   |-- activity.middleware.js
|   `-- policies.middleware.js
|-- models/
|   |-- Cart.js
|   `-- User.js
|-- routes/
|   |-- api.router.js
|   |-- auth.router.js
|   |-- users.router.js
|   `-- views.router.js
|-- strategies/
|   |-- github.strategy.js
|   |-- jwt.strategy.js
|   `-- local.strategy.js
`-- utils/
    |-- hash.js
    `-- jwt.js
```

## Requisitos previos

- Node.js 18+
- MongoDB local o remoto
- Credenciales OAuth de GitHub si se desea probar login con GitHub

## Instalacion

1. Copiar variables de entorno:

```bash
cp .env.example .env
```

2. Instalar dependencias:

```bash
npm install
```

3. Levantar MongoDB o configurar `MONGO_URL`.

4. Ejecutar el proyecto:

```bash
npm run dev
```

## Rutas principales

### Vistas web

- `GET /` redirige a `/login`.
- `GET /login` formulario de login.
- `GET /register` formulario de registro.
- `GET /profile` perfil de usuario autenticado.
- `GET /admin` panel admin, solo rol `admin`.
- `GET /admin/users` gestion de usuarios, solo rol `admin`.

### Autenticacion `/api/v1/auth`

- `POST /api/v1/auth/register` registra usuario local.
- `POST /api/v1/auth/login` autentica con Passport Local, emite JWT y setea cookie `authToken`.
- `GET /api/v1/auth/github` inicia login OAuth con GitHub.
- `GET /api/v1/auth/github/callback` recibe callback OAuth, crea usuario si no existe y emite JWT.
- `POST /api/v1/auth/change-password` cambia contrasena del usuario autenticado desde la vista de perfil.
- `POST /api/v1/auth/logout` destruye sesion y limpia cookies.
- `GET /api/v1/auth/logout` variante de logout para enlaces de vistas web.

### Sesion y rutas protegidas `/api/v1`

- `GET /api/v1/session` devuelve informacion de sesion express-session.
- `GET /api/v1/profile` devuelve perfil protegido por JWT.
- `GET /api/v1/admin` devuelve recurso protegido por rol `admin`.

### Usuarios `/api/v1/users`

- `GET /api/v1/users` lista usuarios, solo `admin`.
- `GET /api/v1/users/:uid` detalle de usuario, solo `admin` o dueno del recurso.
- `POST /api/v1/users` crea usuario con carrito asociado, solo `admin`.
- `PUT /api/v1/users/:uid` actualiza usuario completo, solo `admin`.
- `PATCH /api/v1/users/:uid/role` actualiza rol en formato API JSON, solo `admin`.
- `POST /api/v1/users/:uid/role` actualiza rol y redirige a `/admin/users`, usado por formulario de vista.
- `DELETE /api/v1/users/:uid` elimina usuario, solo `admin`.

## Flujo sugerido de prueba

1. Ir a `/register` y crear usuario.
2. Ir a `/login` e iniciar sesion.
3. Verificar `/profile`.
4. Probar `GET /api/v1/profile`.
5. Probar `GET /api/v1/session`.
6. Probar cambio de contrasena con `POST /api/v1/auth/change-password`.
7. Cerrar sesion en `/api/v1/auth/logout`.

### Flujo de administracion

1. Crear o usar un usuario admin.
2. Ingresar a `/admin`.
3. Abrir `/admin/users` para gestionar usuarios.
4. Cambiar rol desde interfaz, que usa `POST /api/v1/users/:uid/role`.
5. Validar rol tambien por API con `PATCH /api/v1/users/:uid/role`.

### Validacion de politicas

- Entrar a `/profile` sin login debe rechazar.
- Consumir `GET /api/v1/profile` sin JWT debe devolver `401`.
- Consumir `GET /api/v1/admin` con usuario no admin debe devolver `403`.
- Consumir `GET /api/v1/users/:uid` con un usuario distinto al autenticado, sin ser admin, debe devolver `403`.

## Como promover un usuario a admin en MongoDB

```js
db.users.updateOne(
  { email: 'tu_correo@dominio.com' },
  { $set: { role: 'admin' } }
)
```
