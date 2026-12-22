# Nuevo proyecto

1. Duplica esta carpeta al lado de los otros proyectos y renómbrala: `nombre-del-proyecto` (minúsculas, sin tildes, con guiones).
2. Añade `portada.jpg`, `portada.png` o `portada.webp` al lado de `project.json`. Mejor una imagen de al menos 1600 px de ancho; se conserva su calidad sin ampliarla artificialmente.
3. Mete las imágenes de presentación en `imagenes/`, numeradas: `01.jpg`, `02.jpg`, `03.jpg`… Se admiten JPG, PNG, WebP y AVIF. El orden se detecta automáticamente.
4. En `project.json`, rellena `name`, `date` (AAAA-MM-DD) y cambia `draft` a `false` cuando esté listo. `category` admite `Visual identity` o `Visual design`. El resto es opcional: déjalo vacío si no hay información confirmada.
5. Pide a Codex «publica los proyectos nuevos de PORTFOLIO». Se generan portada, galería, tarjeta, página propia, traducciones de interfaz y sitemap para GitHub Pages sin editar listas globales.

`draft: true` mantiene la carpeta fuera de la web mientras preparas el proyecto. El nombre de carpeta se convierte en su URL: `/projects/nombre-del-proyecto/`.

Usa `"conceptual": true` en `project.json` para identificar una propuesta propia como **Proyecto conceptual** (o **Concept project** en inglés), tanto en la tarjeta como en el visor y la página del proyecto. Deja `client` vacío si no es un encargo real.

`recursos/` es para originales editables, briefing y documentación. No se publica ni se sube al repositorio de Sites. Usa `imagenes/` solo para los archivos que quieras mostrar.

No hace falta crear `galeria.json` para proyectos nuevos: las imágenes de `imagenes/` se ordenan solas. Si necesitas pies de foto u otro orden, puedes crear `galeria.json` con entradas como:

```json
[
  { "file": "imagenes/01.jpg", "caption": { "es": "Texto de la imagen", "en": "Image caption" } },
  { "file": "imagenes/02.jpg" }
]
```

Si existe `galeria.json`, esa lista determina qué imágenes aparecen y en qué orden.

Una imagen con texto en un idioma (por ejemplo una lámina de estrategia) puede llevar `"lang": "es"` o `"lang": "en"`: solo aparece en la página de ese idioma (y en su entrada del sitemap). Lo habitual es poner la versión en español y, justo después, la misma lámina en inglés con el sufijo `-en`:

```json
{ "file": "imagenes/brasa-insight-saber-cuanto-pica.webp", "lang": "es", "caption": { "es": "…", "en": "…" } },
{ "file": "imagenes/brasa-insight-saber-cuanto-pica-en.webp", "lang": "en", "caption": { "es": "…", "en": "…" } }
```

**Copiar una carpeta en el Mac no publica por sí solo:** la web se actualiza después de generar y desplegar en GitHub Pages. Para revisar en local, ejecuta `npm run dev` desde la raíz del repositorio.

## Selección y explicación del proyecto

Los proyectos con `archived: false` forman la selección actual. `portfolioOrder` fija su posición (1 primero). La portada muestra un número par de tarjetas; los proyectos anteriores (`archived: true`) y cualquier tarjeta que quede fuera pasan a «Ver más proyectos», conservando sus páginas propias.

Puedes añadir `caseStudy` con secciones bilingües para explicar el concepto y sus aplicaciones. Se muestra en la página propia:

```json
"caseStudy": [
  {
    "title": { "es": "El proyecto", "en": "The project" },
    "text": { "es": "Descripción verificada del proyecto.", "en": "Verified project description." }
  }
]
```

Describe solo información confirmada. Deja vacíos el cliente, rol o resultado cuando no estén documentados; los proyectos conceptuales no deben atribuirse a un encargo real.

## Información y herramientas de la tarjeta

La descripción se edita en `intro.es` e `intro.en`, dentro de cada `project.json`. La lista `"tools"` (por ejemplo `["Affinity", "Figma"]`) es independiente para cada proyecto: cambia, añade o quita sus nombres según corresponda. Si dejas `"tools": []`, no aparecerá ese bloque. Los entregables se editan en `deliverables`; los relatos ampliados, en `caseStudy`. Después de editar, hay que generar y publicar de nuevo la web.

## Composición de la página del proyecto

**Plantilla v2 (sintética y horizontal).** Las reglas completas están en `_MASTER/PROCESO-MASTER.md` §5.1. Resumen:
- La portada va en **horizontal 3:2** (2400 × 1600). Es la cabecera del caso y la tarjeta de la home.
- La intro es una frase. El relato tiene tres bloques de una o dos frases.
- Solo se muestra la paleta: no hay `designDetails`.
- La galería tiene entre 10 y 13 imágenes con pies de 1–3 palabras.

**Filas de galería.** En `galeria.json`, las imágenes **consecutivas** con el mismo `"row"` comparten fila a la misma altura en escritorio; en el móvil se apilan. Así una pieza vertical nunca ocupa una pantalla entera:

```json
{ "file": "imagenes/marca-mesa.webp", "row": "redes", "caption": { "es": "En la mesa.", "en": "At the table." } },
{ "file": "imagenes/marca-post.webp", "row": "redes", "caption": { "es": "Post.", "en": "Post." } },
{ "file": "imagenes/marca-story.webp", "row": "redes", "caption": { "es": "Story.", "en": "Story." } }
```

El nombre de la fila es libre (a-z, 0-9, guiones). Lo normal son dos o tres imágenes por fila. Si un proyecto tiene dos spots, se colocan solos en una misma fila. Los valores antiguos `"layout"` no cambian la presentación. Los pies bilingües de `caption` también sirven como texto alternativo.

No incluyas las láminas de portada, de texto o de «Gracias» de la presentación en PDF: el título, el relato y los créditos ya están en HTML. Los recortes de detalle se guardan en `imagenes/` como cualquier otra imagen.

En `project.json`:

- `"designDetails"` (opcional; en la plantilla v2 va vacío): secciones bilingües con `title` y `text`, igual que `caseStudy`, para desarrollar el diseño formal. Explica qué función cumplen la tipografía, la composición, los recursos gráficos, la imagen o la forma del producto. Nombra fuentes solo cuando estén documentadas. No es necesario usar los mismos apartados en una identidad y en una serie fotográfica.
- `"paletteNote"` (opcional; en la plantilla v2 va vacío): un texto `{ "es": "...", "en": "..." }` que explica cómo funciona el color; acompaña a las muestras de la paleta.
- `"palette"`: los colores de la marca como muestras en HTML. `share` (opcional) es el porcentaje de uso y ajusta el ancho de cada muestra:
  ```json
  "palette": [{ "name": { "es": "Carmín", "en": "Carmine" }, "hex": "#C61F2E", "share": 15 }]
  ```
- `"hover"`: una imagen de la galería que aparece al pasar el ratón por la tarjeta de la portada, p. ej. `"imagenes/11.webp"`.
- `"result"`: cierre del caso. En los proyectos conceptuales empieza por «Proyecto conceptual.» / «Concept project.» y explica qué demuestra, sin clientes, cifras ni resultados inventados.

**Vídeo de proyecto en la cabecera.** `film` coloca un MP4 horizontal 16:9 sobre la portada de la ficha. Arranca solo y sin sonido, en bucle, con botones de pausa y sonido; con movimiento reducido o ahorro de datos espera a que se pulse. La portada sigue en la página (se ve hasta que empieza). `small` es opcional: una versión 720p para el móvil.

```json
"film": {
  "src": "/video/marca/proyecto.mp4",
  "small": "/video/marca/proyecto-720.mp4",
  "poster": "/video/marca/proyecto-poster.jpg",
  "date": "2026-12-22",
  "caption": { "es": "Vídeo de proyecto · 36 s", "en": "Project film · 36 s" },
  "alt": { "es": "Qué se ve en el vídeo.", "en": "What the film shows." }
}
```

**Pieza interactiva.** Una pieza con página propia en `public/<nombre>/index.html` (HTML, CSS y JS en archivos, sin código en línea) puede mostrarse al principio de la galería. Carga al acercarse y solo arranca cuando se pulsa:

```json
"piece": {
  "src": "/nueve-puntos/",
  "date": "2026-12-22",
  "title": { "es": "Nueve puntos", "en": "Nine dots" },
  "caption": { "es": "Nueve puntos: pieza interactiva con sonido.", "en": "Nine dots: interactive piece with sound." }
}
```

Si cambias el diseño de la web (no el contenido), revísalo y fíjalo de nuevo como diseño aprobado con `node scripts/approve-design.mjs vXX "nota"`.
