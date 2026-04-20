# Backend II - Entrega Clase 07

Proyecto base para la consigna de la presentación de **Ruteo avanzado y manejo de políticas de autorización**.

## Qué incluye

- Node.js + Express
- MongoDB + Mongoose
- Handlebars para login, registro, perfil y admin
- Passport Local para `register` y `login`
- Passport JWT para `current`
- JWT en cookie `httpOnly`
- Políticas por rol: `PUBLIC`, `AUTHENTICATED`, `USER`, `PREMIUM`, `ADMIN`
- CRUD básico de usuarios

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

### Vistas

- `GET /login`
- `GET /register`
- `GET /profile`
- `GET /admin`

### Sesiones

- `POST /api/sessions/register`
- `POST /api/sessions/login`
- `GET /api/sessions/current`
- `GET /api/sessions/logout`

### Usuarios

- `GET /api/users` → admin
- `GET /api/users/:uid` → admin o dueño del usuario
- `POST /api/users` → admin
- `PUT /api/users/:uid` → admin
- `PATCH /api/users/:uid/role` → admin
- `DELETE /api/users/:uid` → admin

## Flujo sugerido de prueba

1. Entrar a `/register`
2. Crear usuario
3. Entrar a `/login`
4. Iniciar sesión
5. Revisar `/profile`
6. Revisar `/api/sessions/current`
7. Para probar admin, cambiar el rol en MongoDB:

```js
db.users.updateOne(
  { email: 'tu_correo@dominio.com' },
  { $set: { role: 'admin' } }
)
```
