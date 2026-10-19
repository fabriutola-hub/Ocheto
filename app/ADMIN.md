# El estudio Ocheto

El panel está en `/admin` y el diario público en `/blog`. El acceso conserva las cuentas administradoras que ya existen en Supabase. Se comprueba el rol en `profiles`; una cuenta cliente no puede administrar contenido.

## Qué puedes cuidar desde el panel

- **Productos:** el catálogo actual de 58 productos, con precios en bolivianos, fotografías, categorías, etiquetas y visibilidad. El precio cero se muestra como “Consulta el precio”. El menú y la tienda usan estos mismos datos.
- **Diario & blog:** escribir historias, dar formato, cargar portadas, guardar borradores, revisar la vista previa, publicar, programar o retirar una publicación. Cada historia tiene su propio enlace. Los borradores solo se leen con permisos de administrador.
- **Promociones:** crear una ventana central con imagen o ilustración, título, mensaje, botón y tres paletas de color. Puedes activarla, pausarla, elegir fechas, prioridad y frecuencia. Las fechas del editor usan la hora de La Paz, Bolivia (UTC−4).
- **Contenido web:** presentación de Inicio, sus botones y valoración, los tres favoritos del carrusel, fotografías y textos de la galería, y presentación del equipo.
- **Nuestras tiendas:** direcciones, horarios, teléfonos, WhatsApp, mapas, fotografías, servicios y visibilidad. Los cambios se usan en Inicio, Contacto y el pie de página.
- **Mensajes:** consultar lo que llega desde el formulario de contacto y marcarlo como leído. “Responder por correo” abre tu aplicación de correo; no envía mensajes automáticamente.

Las imágenes se cargan a los depósitos existentes de Supabase. Se aceptan JPG, PNG y WebP de hasta 2 MB. Las imágenes subidas son públicas. Los cambios se comparten al guardar; las otras pestañas se actualizan al volver a ellas y, si permanecen abiertas, aproximadamente cada minuto.

## Cómo aparecen las promociones

Se esperan la bienvenida inicial y los segundos elegidos en el editor. Solo se muestran campañas activas y vigentes. Si coinciden varias, se elige la de mayor prioridad que aún corresponda al visitante. Solo aparece una ventana por apertura de la web.

- **Una vez por sesión:** recuerda la aparición en esa pestaña mientras dure su sesión.
- **Una vez al día:** recuerda la fecha en ese navegador, usando el día de La Paz.
- **Cada apertura:** vuelve a mostrarla al abrir o recargar la web.

La ventana se cierra con la ✕, Escape, al tocar fuera o al seguir su botón. Respeta el movimiento reducido del dispositivo y permite navegar con teclado. No se muestra dentro del panel. Una edición guardada cuenta como una nueva versión de la campaña.

## Desarrollo y configuración

1. Copia `.env.example` como `.env.local` y configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`. Nunca uses una clave privada o `service_role` en variables `VITE_`.
2. Instala las dependencias con `npm install`.
3. Inicia con `npm run dev` o compila con `npm run build`.

Las dos variables públicas también se configuran en los entornos de desarrollo, vista previa y producción del proyecto Vercel **ocheto**. El proyecto tiene `app` como carpeta raíz y conserva la redirección de rutas hacia `index.html` para admitir enlaces directos al panel y los artículos.

Las migraciones de `supabase/migrations/` incluyen las tablas, índices, permisos, reglas de publicación y el contenido inicial. El catálogo anterior permanece separado mediante `catalog_version`; se preservan los precios y la visibilidad de los productos existentes que coinciden por enlace. Las nuevas categorías reflejan la carta actual. No ejecutes un reinicio de base de datos sobre el proyecto existente.

La publicación inmediata obtiene su fecha del servidor para evitar diferencias entre relojes. Las consultas públicas también evalúan las fechas en el servidor. Los cambios de permisos se aplican en la base de datos, además de la comprobación del panel.

## Comprobaciones

`npm run build` valida los tipos y la compilación. `npm run test:e2e` ejecuta las pruebas con Microsoft Edge y el servidor local en el puerto 3000.

Las pruebas públicas no requieren credenciales. Para las pruebas de administración se necesita `qa-artifacts/qa.local.json` con un prefijo de prueba y cuentas temporales `admin` y `customer` (correo y contraseña). Ese archivo y los resultados están excluidos de Git y de los despliegues. No uses credenciales reales en los archivos de pruebas. Retira las cuentas y el contenido temporal al terminar.
