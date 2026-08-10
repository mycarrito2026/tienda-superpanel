# MyCarrito Super Panel

Panel de control de la plataforma MyCarrito, construido con Next.js y React. Su acceso está reservado al rol `superadmin` y no opera dentro del contexto de una tienda individual.

## Requisitos

- Node.js 18 o superior.
- Backend de MyCarrito con las rutas de superadministración habilitadas.
- Un usuario `superadmin` creado mediante el procedimiento seguro del backend.

## Configuración local

```bash
cp .env.example .env.local
npm ci
npm run dev
```

El panel queda disponible en `http://localhost:3002`. `NEXT_PUBLIC_API_URL` debe apuntar al backend.

No confirmar `.env.local`, tokens ni contraseñas. Toda variable `NEXT_PUBLIC_*` es visible en el navegador y no puede contener secretos.

## Funcionalidades y rutas

- `/login`: autenticación exclusiva de superadministración.
- `/inicio`: resumen de la plataforma.
- `/tiendas`: listado y gestión de tiendas.
- `/tiendas/nueva`: alta y aprovisionamiento de una tienda.
- `/tiendas/[id]/editar`: configuración de la tienda.
- `/tiendas/[id]/crear-usuario`: creación de un usuario inicial.
- `/tiendas/[id]/usuarios`: administración de usuarios de la tienda.

El token usa un espacio separado del panel operativo. Las solicitudes de superadministración no deben enviar un tenant elegido por el cliente; el backend valida el rol y resuelve el alcance autorizado.

## Scripts

```bash
npm run dev       # desarrollo en el puerto 3002
npm run build     # build de producción
npm start         # servir en el puerto 3002
npm run lint      # análisis estático
```

La guía de despliegue específica está en `DEPLOY-VPS.md`; la arquitectura y la preparación de la base administrativa están documentadas en el directorio superior.
