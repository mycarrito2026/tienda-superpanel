# Panel Super Admin

Panel separado para administración de tiendas (CRUD de `stores`) y creación de usuario inicial por tienda. Solo usuarios con rol **superadmin** pueden acceder.

## Requisitos

- Backend con rutas `/admin/stores` (GET, POST, PUT, DELETE) y `/admin/stores/:id/crear-usuario` (POST), protegidas por `verificarSuperAdmin`.
- Usuario en la BD con `rol = 'superadmin'` y `store_id = NULL`. Crear con:
  ```bash
  cd backend && node scripts/crear_superadmin.js [usuario] [password]
  ```
  Por defecto: usuario `superadmin`, contraseña `superadmin123`.

## Configuración

1. Copiar `.env.example` a `.env` (o crear `.env`) con:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:4000
   ```
2. `npm install`
3. `npm run dev` — corre en http://localhost:3002

## Rutas

- `/login` — Login (solo superadmin).
- `/tiendas` — Listado de tiendas (alta, edición, desactivar, crear usuario).
- `/tiendas/nueva` — Alta de tienda.
- `/tiendas/[id]/editar` — Edición de tienda.
- `/tiendas/[id]/crear-usuario` — Crear usuario inicial para esa tienda (admin o kiosco).

## Notas

- El token se guarda en `localStorage` como `superadmin_token` (distinto del panel normal `admin_token`).
- No se envía `X-Store-Id` en las peticiones; las rutas de superadmin no usan tenant.
