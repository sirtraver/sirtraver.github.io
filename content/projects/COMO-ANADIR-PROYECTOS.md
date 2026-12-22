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

Los proyectos con `archived: false` forman la selección actual. `portfolioOrder` fija su posición (1 primero). La portada los muestra en ese orden, con su color y su logotipo; los proyectos anteriores (`archived: true`) pasan al Archivo y conservan sus páginas propias.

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

**Plantilla v60 (escenas).** Cada caso ocupa la página con su propio color y se monta con una lista de escenas en `project.json`. Si un proyecto no tiene `scenes`, la web usa la galería y el relato (`caseStudy`) como hasta ahora.

- `"line"`: una frase bilingüe. Es el titular del caso y el texto del muestrario de la portada.
- `"theme"`: los colores de la página. `field` y `onField` para la apertura; `ground` e `ink` para el cuerpo; `logo`, los colores que admite el logotipo. El texto debe llegar a un contraste de 4,5:1 sobre su fondo. `coverPosition` (opcional) encuadra la portada, p. ej. `"50% 30%"`.
- El logotipo es una máscara WebP con transparencia en `public/assets/logos/<proyecto>.webp`. Si no existe, la apertura usa el nombre en texto.

```json
"scenes": [
  { "type": "cover" },
  { "type": "statement", "title": { "es": "…", "en": "…" }, "text": { "es": "…", "en": "…" } },
  { "type": "system" },
  { "type": "split", "file": "imagenes/01.webp", "title": { "es": "…", "en": "…" }, "text": { "es": "…", "en": "…" } },
  { "type": "row", "files": ["imagenes/02.webp", "imagenes/03.webp"] },
  { "type": "image", "file": "imagenes/04.webp", "bleed": true },
  { "type": "spots" },
  { "type": "palette" }
]
```

| Escena | Para qué sirve |
| --- | --- |
| `cover` | Portada a todo el ancho. Detrás se coloca la película del caso, si la hay. |
| `text`, `statement` | Texto en columna o idea principal en grande. |
| `image` | Una imagen. `bleed`: a sangre. `keep`: lámina completa, sin recortar. |
| `row` | De dos a cinco imágenes en fila, a la misma altura. |
| `split` | Texto e imagen. `stack`: la imagen debajo, a todo el ancho. |
| `routes` | Rutas exploradas: la elegida y las descartadas, con su porqué. |
| `voice` | Tono de voz: «Así sí» y «Así no». |
| `system` | Pieza de marca en vivo del proyecto (`src/views/systems.js`). |
| `spots`, `piece`, `palette` | Vídeos, pieza interactiva y colores. |

Una imagen que cambia con el idioma se escribe `{ "es": "imagenes/a.webp", "en": "imagenes/a-en.webp" }`. Todas las imágenes de las escenas tienen que estar en `galeria.json`, con su pie bilingüe, que también es el texto alternativo.

**Película del caso.** Para añadir el vídeo que acompaña a un proyecto, guarda el MP4 en `public/video/<proyecto>/` y el póster en `imagenes/`, y añade a `project.json`:

```json
"film": {
  "src": "/video/remilgo/pelicula.mp4",
  "poster": "imagenes/remilgo-pelicula.webp",
  "aspect": "16:9",
  "date": "2027-01-15",
  "caption": { "es": "La marca en 30 segundos.", "en": "The brand in 30 seconds." }
}
```

Aparece justo después de la portada, a todo el ancho y con controles. `date` es el día de publicación y el póster también tiene que figurar en `galeria.json`.

Otros campos de `project.json`:

- `"palette"`: los colores de la marca. `share` (opcional) es el porcentaje de uso y ajusta el ancho de cada muestra:
  ```json
  "palette": [{ "name": { "es": "Carmín", "en": "Carmine" }, "hex": "#C61F2E", "share": 15 }]
  ```
- `"result"`: cierre del caso. Explica qué demuestra, sin clientes, cifras ni resultados inventados. La etiqueta «Proyecto conceptual» sale sola con `"conceptual": true`.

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
