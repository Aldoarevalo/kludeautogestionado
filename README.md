# Front-end (Editor Kude)

El editor de plantillas se desarrolla con Vite + React + Tailwind.

## Requisitos
* Node.js 20 o superior
* Back-end (msv-kude) en ejecución — la URL se define en `VITE_API_BASE`.

## Login
El login se realiza con el API de autenticación de msv-kude con las mismas credenciales de acceso al panel.

## Variables de entorno
Crea un archivo `.env` en la raíz del *playground* con los prefijos `VITE_`:

```env
# URL base del API back-end
VITE_API_BASE=http://localhost:5600/api

# Nombre/título que se mostrará en la UI
VITE_APP_TITLE=Editor Kude

# Versión que se muestra en el header
VITE_APP_VERSION=1.0.0
```

> Los archivos `.env` están ignorados por Git, por lo que debes crearlos en cada entorno.

## Instalación (desarrollo)
```bash
# 1. Instalar dependencias raíz (monorepo) — opcional si ya lo hiciste
npm install

# 2. Entrar al directorio playground
cd /ruta/kude-autogestionado-front/playground

# 3. Instalar dependencias del front-end
npm install

# 4. Levantar servidor de desarrollo con HMR
npm run dev  # abre http://localhost:5173
```

Cada cambio en `src/` recargará el navegador automáticamente.

## Construcción para producción
```bash
cd /ruta/kude-autogestionado-front/playground

# Construye la aplicación (salida en dist/)
npm run build
```
Para servir la carpeta `dist/` puedes usar cualquier servidor estático. Ejemplo rápido con *Apache2*:
```
<VirtualHost *:80>
    ServerName playground
    DocumentRoot /ruta/kude-autogestionado-front/playground/dist
    <Directory /ruta/kude-autogestionado-front/playground/dist>
        Options Indexes FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>
</VirtualHost>
```

## Detalles importantes
* **TailwindCSS**: configurado en `tailwind.config.js`; utilidades disponibles globalmente.
* **Fonts**: se utiliza la familia `Poppins` (importada vía `@fontsource`) para el login.
* **Autenticación JWT**: el token se guarda en `localStorage` y se envía en el header `Authorization` desde `src/api.ts`.
* **Rutas protegidas**: `RequireAuth.tsx` redirige a `/login` si el token no existe.


---

### Scripts disponibles
| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor Vite con HMR |
| `npm run build` | Compila para producción en `dist/` |
| `npm run preview` | Sirve `dist/` localmente para pruebas |

---
