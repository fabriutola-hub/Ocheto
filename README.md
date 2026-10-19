# Ocheto

Sitio web de Ocheto, una cafetería de La Paz, Bolivia. Reúne la carta, la tienda, las sucursales, el formulario de contacto y el diario de la marca en una experiencia adaptable a móviles. El contenido editable y las herramientas de administración se conectan a Supabase.

## Qué incluye

- **Sitio público:** Inicio, menú, tienda, Nosotros, Contacto y diario con artículos individuales.
- **Panel de administración:** gestión de productos, publicaciones, promociones, contenido de Inicio, sucursales y mensajes.
- **Contenido dinámico:** catálogo, sucursales, galería y publicaciones desde Supabase, con contenido local de respaldo para las secciones públicas.
- **Experiencia de marca:** animaciones, ilustraciones, carrusel de productos y ventana de promociones.
- **Despliegue como SPA:** configuración de Vercel incluida para que funcionen los enlaces directos a cada página.

## Tecnologías

React 19, TypeScript, Vite 7, Tailwind CSS, React Router, Framer Motion, GSAP, Supabase y Playwright.

## Requisitos

- Node.js 20.19 o superior, o 22.12 o superior.
- npm.
- Un proyecto de Supabase para habilitar el panel y las funciones que guardan o consultan contenido.

## Puesta en marcha

Desde la carpeta del repositorio:

```bash
git clone https://github.com/GhenesisZul/ocheto.com.bo.git
cd ocheto.com.bo/app
npm ci
```

Crea `app/.env.local` a partir del ejemplo y añade las credenciales públicas de tu proyecto Supabase:

```bash
cp .env.example .env.local
```

En PowerShell puedes copiar el archivo con:

```powershell
Copy-Item .env.example .env.local
```

Edita `.env.local`:

```dotenv
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=tu-clave-publicable
```

Inicia el servidor local:

```bash
npm run dev
```

Vite muestra la dirección local al iniciar; la configuración del proyecto usa el puerto `3000`.

Sin estas variables, algunas páginas públicas pueden mostrar sus datos locales de respaldo, pero el panel y las funciones conectadas a Supabase no estarán disponibles. `app/.env.local` está excluido de Git.

## Rutas

| Ruta | Página |
| --- | --- |
| `/` | Inicio |
| `/menu` | Menú |
| `/tienda` | Tienda |
| `/nosotros` | Nosotros |
| `/contacto` | Contacto |
| `/blog` | Diario |
| `/blog/:slug` | Artículo |
| `/admin` | Panel de administración |

El panel también contiene las secciones `/admin/productos`, `/admin/blog`, `/admin/promociones`, `/admin/contenido`, `/admin/tiendas` y `/admin/mensajes`. El acceso requiere una cuenta administradora configurada en Supabase.

## Supabase

La aplicación usa la URL del proyecto y una **clave publicable** en el navegador. Nunca coloques una clave `service_role` ni una clave secreta en una variable `VITE_` o en archivos versionados.

Las migraciones de `app/supabase/migrations/` amplían el esquema existente para el diario, las promociones y el contenido administrable. Revisa primero la guía [Administración y configuración](app/ADMIN.md) antes de aplicarlas: están pensadas para el proyecto existente y no para reiniciar una base de datos. El archivo `app/supabase/current-content-seed.sql` contiene datos iniciales del contenido actual.

## Comandos

Ejecuta estos comandos desde `app/`:

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo. |
| `npm run build` | Comprueba TypeScript y genera la versión de producción en `dist/`. |
| `npm run preview` | Sirve localmente la compilación de producción. |
| `npm run lint` | Ejecuta ESLint. |
| `npm run test:e2e` | Ejecuta las pruebas de extremo a extremo con Playwright y Microsoft Edge. |

Las pruebas de administración requieren cuentas temporales y el archivo local `qa-artifacts/qa.local.json`. Consulta [Administración y configuración](app/ADMIN.md) para conocer los requisitos; no uses credenciales reales en las pruebas.

## Despliegue en Vercel

Configura `app/` como **Root Directory** del proyecto. Vercel usará `npm run build`, publicará `dist/` y aplicará las reglas de `app/vercel.json` para las rutas de la aplicación. Añade `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` a los entornos que vayas a desplegar.

## Estructura

```text
.
├── README.md
└── app/
    ├── public/assets/       # Fotografías y recursos visuales
    ├── src/                 # Páginas, componentes y estilos
    ├── supabase/            # Migraciones y contenido inicial
    ├── tests/               # Pruebas Playwright
    ├── ADMIN.md             # Guía del panel y notas de Supabase
    ├── package.json
    └── vercel.json
```
