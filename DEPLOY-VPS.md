# Despliegue Panel Super en VPS (sin cache, primera vez con PM2)

Proyecto clonado desde Git: solo código, sin `node_modules` ni `.next`.

## Requisitos en el servidor

- Node.js 18+
- PM2: `npm install -g pm2`
- Caddy (o tu proxy) apuntando `superpanel.mycarrito.com.ar` al puerto del panel super (ej. 3002)

## Variables de entorno

Crear **antes del build** en la raíz del proyecto (o exportar en la sesión):

```bash
# Obligatoria: URL del backend (sin barra final)
export NEXT_PUBLIC_API_URL=https://api.mycarrito.com.ar

# Subdominio (superpanel.mycarrito.com.ar): NO definir NEXT_PUBLIC_BASE_PATH.
# Si usás path (mycarrito.com.ar/super-panel): export NEXT_PUBLIC_BASE_PATH=/super-panel

# Opcional: desactivar telemetría de Next.js en build
export NEXT_TELEMETRY_DISABLED=1
```

O crear archivo `.env.production`:

```env
NEXT_PUBLIC_API_URL=https://api.mycarrito.com.ar
NEXT_TELEMETRY_DISABLED=1
```

(Si desplegás bajo path en el mismo dominio, añadí `NEXT_PUBLIC_BASE_PATH=/super-panel`.)

## Pasos (primera vez, limpio)

Ejecutar en la carpeta del proyecto (ej. `/var/www/panel-super`).

### 1. Entrar al directorio

```bash
cd /var/www/panel-super
```

### 2. Limpiar cache y builds viejos (si existieran)

```bash
rm -rf node_modules .next out
```

### 3. Instalar dependencias (reproducible)

```bash
npm ci
```

Si no tenés `package-lock.json`, usar `npm install`.

### 4. Cargar variables y hacer build

Con archivo `.env.production`:

```bash
npm run build
```

O en una sola línea:

```bash
NEXT_PUBLIC_API_URL=https://api.mycarrito.com.ar npm run build
```

El build debe terminar con “Compiled successfully”.

### 5. Probar el servidor (opcional)

```bash
npm run start
```

Por defecto usa el puerto 3002 (definido en `package.json`). Probar en el navegador. Ctrl+C para cortar.

### 6. Arrancar con PM2

Desde la **misma carpeta** del proyecto:

```bash
cd /var/www/panel-super
pm2 start "npm run start" --name carrito-super-panel
```

O especificando puerto:

```bash
pm2 start "npm run start -- -p 3002" --name carrito-super-panel
```

### 7. Persistir y arranque tras reinicio

```bash
pm2 save
pm2 startup
```

Ejecutar el comando que muestre `pm2 startup`.

---

## Resumen de comandos (copy-paste)

```bash
cd /var/www/panel-super
rm -rf node_modules .next out
npm ci
# Crear .env.production con NEXT_PUBLIC_API_URL=https://api.mycarrito.com.ar
npm run build
pm2 start "npm run start" --name carrito-super-panel
pm2 save
pm2 startup
```

---

## Actualizar después de un git pull

```bash
cd /var/www/panel-super
npm ci
npm run build
pm2 restart carrito-super-panel
```

---

## Nota sobre NEXT_PUBLIC_API_URL

El panel super valida en tiempo de carga del módulo que `NEXT_PUBLIC_API_URL` esté definida. Si no está, el build puede fallar. Definila siempre antes de `npm run build` (en `.env.production` o exportándola en la sesión).
