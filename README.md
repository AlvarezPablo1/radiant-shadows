# Radiant Shadows

Sitio del equipo de Valorant: la web pública, el panel de contenido, la agenda y el creador de publicaciones del staff.

```bash
npm install
npm run dev        # solo el front (http://localhost:5173)
npm run dev:full   # front + funciones de /api con vercel dev (usa .env.admin.local)
npm run staging    # deploy de prueba en Vercel (no toca producción)
npm test           # pruebas locales con almacenamiento simulado
npm run lint
npm run test:browser  # compila y prueba con Chromium local (npx playwright install chromium la primera vez)
npm run build      # verifica frontend, API, servidor y middleware antes de compilar
```

## Estructura

```
index.html            /           web pública
admin/index.html      /admin      panel para editar el contenido
agenda/index.html     /agenda     calendario interno del staff
mediakit/index.html   /mediakit   creador de publicaciones

src/
  home/       web pública: componentes por sección (nav, hero, news, roster…), layout, ui propia y datos del sitio
  agenda/     planificación interna y eventos completados
  admin/      panel /admin: formularios por sección (schemas.ts) y guardado
  mediakit/   creador de placas: editor (react-konva), diseños en data/layout/, paneles en components/
  shared/     lo que usan dos o más apps
    content/  modelo y contenido por defecto (noticias, jugadores, staff, logros, calendario…)
    ui/       piezas visuales comunes (Modal, Select, ActionButton, Background…)
    lib/      utilidades (cx, hooks)

api/          funciones de Vercel (contenido, login del admin, formulario de contacto)
server/       lógica del servidor compartida por las funciones (lectura/escritura en Vercel Blob)
public/brand/ logos, mascotas, fotos de jugadores e imágenes de noticias
```

Reglas: componentes en TSX + Tailwind, claros y de 250 líneas como máximo por archivo.

## Contenido

Lo que se edita desde /admin se guarda en Vercel Blob. Mientras no se guardó nada de una sección, se usa el contenido por defecto de `src/shared/content/`.

El panel carga las listas y sus versiones desde `/api/admin/content`. Para guardar una sección o la agenda se envía `X-Content-Version` con la versión recibida. Cuando hay un conflicto (409), el formulario conserva el borrador. Copiá los cambios antes de recargar y aplicalos a la última versión. Si una pestaña estaba abierta durante la actualización del panel, recargala antes de editar.

La web pública recupera las secciones disponibles aunque otra falle. En ese caso la respuesta indica las secciones afectadas en `X-Missing-Collections` y se evita cachearla. El navegador recupera la última copia disponible de cada sección afectada y, si todavía no hay copia, usa el contenido inicial. La caché local sólo contiene datos públicos.

## Trabajo cotidiano del staff

El panel, la agenda y el mediakit comparten el inicio de sesión de siempre. El buscador del panel admite palabras sin acentos. Al filtrar, la edición y el borrado conservan la posición original de cada fila. Para reordenar hay que limpiar los filtros.

- **Duplicar** abre un formulario sin publicar. Las noticias reciben un identificador nuevo y pierden la marca de principal y el vencimiento. En los eventos se limpian la fecha y el estado.
- **Guardar borrador** guarda el formulario en el navegador sin modificar la colección publicada. Las imágenes que se subieron ya están en el almacenamiento de archivos.
- **Historial** conserva las últimas 25 versiones anteriores de elementos editados por sección. **Papelera** conserva los últimos 25 elementos borrados por sección. Abrir una copia permite revisarla antes de guardar. Si la fila original cambió, el panel ofrece abrir una copia nueva.
- Las copias locales se comparten entre quienes usen el mismo perfil del navegador y dominio. Se pierden al limpiar sus datos.
- **Usar imagen existente** busca las imágenes que ya se usan en las colecciones actuales. **Vista previa** muestra la tarjeta de noticia con sus acciones desactivadas.

## Publicación y pruebas

El build genera HTML propio para cada sección pública. El dominio canónico está en `server/seo.ts` y en `public/robots.txt`. Vercel resuelve `/noticias/<id>` y `/sitemap.xml` con funciones que consultan las noticias vigentes. El detalle de cada noticia usa las plantillas compiladas de `dist/` incluidas mediante `vercel.json`. Para probar las funciones localmente, ejecutá el build antes de iniciar `npm run dev:full`.

En Calendario, el staff puede marcar un partido o torneo como «En vivo» o «Finalizado». Sin estado, rige la fecha y hora de Argentina. Un partido en vivo tiene prioridad durante ese día. Los estados se actualizan al cargar la página.

La prueba de navegador usa el build local y simula los datos del servidor. Recorre las páginas públicas en tres anchos, verifica el consentimiento de contacto, abre las herramientas y descarga una historia PNG del mediakit. Bloquea los servicios externos, incluidas las fuentes remotas.

### Controles locales

- `npm run test:browser` comprueba el editor, los formularios, los proyectos y la limpieza en dos pestañas. También mide cuadros del video y el movimiento de la transición en Chromium. Las cifras dependen del equipo y de la aceleración gráfica.
- `npm run test:quality` ejecuta axe-core y revisa el sitemap, títulos, descripciones, enlaces canónicos, metadatos sociales y datos estructurados con contenido local.
- `npm run test:quality -- --public` usa las noticias y demás colecciones públicas vigentes con sus imágenes. Las solicitudes de la aplicación se interceptan localmente. La prueba sólo lee el contenido publicado y no inicia sesión en producción.

## Agenda del staff

La aplicación exige sesión para leer y editar la agenda en `/api/admin/agenda`. El archivo queda fuera de `/api/content`, pero cualquiera con su URL directa puede leerlo. Su ruta depende de `BLOB_READ_WRITE_TOKEN`. Antes de rotar el token, guardá una copia de la agenda para trasladarla a la nueva ruta.

## Limpieza de imágenes

Ejecutá `vercel env run -e production -- node scripts/clean-uploads.mjs` para revisar producción y pruebas. El script consulta los dos almacenes mediante OIDC y compara las imágenes de `uploads/` con los documentos, el código y el contenido publicado. Excluye cargas de las últimas 24 horas. Los enlaces externos y los borradores locales de otros navegadores quedan fuera de la revisión.

Con `--apply` al final, guarda en `backups.local/` los archivos por huella SHA-256 y un manifiesto con sus rutas originales. Vuelve a verificar las referencias y elimina cada imagen si coincide su versión. La copia queda fuera de Git y del despliegue.

## Mediakit

- Plantillas por tipo (Matchday, Resultado, Torneo, Bienvenida, Despedida, Cumpleaños, MVP, Roster, Comunicado…) y diseños (Centrado, Neón, Póster, Marco, Contorno, Transmisión).
- Regla de relevancia: los tipos no importantes no se exportan al Feed de IG; se configura en `src/mediakit/data/postTypes.ts` → `feed`.
- Logo automático según el roster (MAIN / GC): blanco sólo en las derrotas.
- Jugadores y cuerpo técnico salen de /admin (los mismos que la web). La selección de titulares, el capitán y las fotos alternativas quedan en cada proyecto. Los proyectos nuevos heredan esos ajustes del diseño abierto.
- **Mis proyectos** conserva el borrador anterior como primera publicación y guarda los diseños en IndexedDB. Cada navegador y dominio tiene su propia biblioteca. Al borrar los datos del sitio también se pierde la papelera.
- Buscá por nombre de proyecto o carpeta, incluso sin acentos. La estrella activa **Favoritos**. En **Mover a carpeta** se puede elegir una carpeta existente o escribir una nueva. Vaciar el campo saca el proyecto de la carpeta. Las carpetas vacías desaparecen.
- Al iniciar, como máximo una vez al día, se revisan las imágenes locales. Se eliminan las que siguen sin referencias al menos siete días después de detectarlas. Se conservan las versiones, la papelera, los borradores, los logos guardados, los fondos y las fuentes. Si hay otro editor abierto, falla la lectura o el navegador no admite Web Locks, se omite la limpieza.
- **Duplicar** abre una copia independiente. **Versiones** guarda hasta diez estados por diseño, entre automáticos y manuales. Restaurar conserva el estado previo. La papelera permite recuperar diseños.
- **Descargar editable** genera un archivo `.rs.json` del estado actual con sus imágenes locales y las fuentes subidas usadas en las capas. Los datos del roster y los recursos de marca siguen vinculados al sitio. Revisá los recursos incluidos antes de compartir el archivo. **Importar editable** abre un proyecto nuevo sin el historial anterior. El límite de importación es de 128 MiB.
