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

Los proyectos con `archived: false` forman la selección actual. `portfolioOrder` fija su posición (1 primero). La portada los muestra en ese orden, a dos columnas; los proyectos anteriores (`archived: true`) pasan al Archivo y conservan sus páginas propias.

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

**Fichas por paneles (v61).** Arriba, el espacio del showreel. Debajo, las escenas del caso: cada una es una franja a todo el ancho, con el desplazamiento normal de la página. Se montan con una lista en `project.json`. Si un proyecto no tiene `scenes`, la web enseña todas sus imágenes en paneles.

**Showreel.** Guarda el vídeo en `public/video/<proyecto>/` y añade a `project.json`:

```json
"film": {
  "src": "/video/remilgo/proyecto.mp4",
  "small": "/video/remilgo/proyecto-720.mp4",
  "vertical": "/video/remilgo/proyecto-vertical.mp4",
  "poster": "/video/remilgo/proyecto-poster.jpg",
  "date": "2027-01-15",
  "caption": { "es": "Vídeo de proyecto · 36 s", "en": "Project film · 36 s" },
  "alt": { "es": "Qué se ve en el vídeo.", "en": "What the film shows." }
}
```

- `src`: MP4 horizontal 16:9. Ocupa la cabecera de la ficha y, si el proyecto está en el carrusel de la portada (`FEATURED`, en `src/views/home.js`), también su diapositiva. No hay que tocar nada más.
- `small` (opcional): la misma pieza a 720p, para móvil y pantallas normales.
- `vertical` (opcional): versión 9:16. En el móvil, el carrusel es vertical (4:5) y recorta un vídeo horizontal; sin esta versión enseña la portada del proyecto (o su bucle, si está en `SPOTS`). Se ve la franja central: deja libre un 15 % arriba y abajo.
- Arranca solo y sin sonido. En la ficha tiene botones para pausar y para oírlo. En el carrusel va siempre en silencio y, al terminar, pasa al siguiente proyecto.
- Mientras no haya showreel, el logotipo (o la portada) ocupa ese espacio en la ficha.

- `"line"`: una frase bilingüe. Es el titular del caso.
- `"theme"`: los colores de la página. `field` y `onField`, para la apertura y las frases grandes; `ground` e `ink`, para el resto; `logo`, los colores del logotipo. El texto debe llegar a un contraste de 4,5:1 sobre su fondo.
- El logotipo es una máscara WebP con transparencia en `public/assets/logos/<proyecto>.webp`, dada de alta en `src/brand.js`.

```json
"scenes": [
  { "type": "cover" },
  { "type": "text", "title": { "es": "…", "en": "…" }, "text": { "es": "…", "en": "…" } },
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
| `cover` | Portada a todo el ancho. |
| `text`, `statement` | Texto de apertura o frase en grande sobre el color de la marca. |
| `image` | Una imagen. `bleed`: a sangre, en su propio panel. `keep`: lámina completa, sin recortar. |
| `row` | De dos a cinco imágenes en fila, a la misma altura. |
| `split` | Texto e imagen. `stack`: la imagen debajo, a todo el ancho. |
| `voice` | Tono de voz: situación y frase. |
| `system` | Pieza de marca en vivo del proyecto (`src/views/systems.js`). |
| `spots`, `palette` | Spots con controles y colores. |

Las filas e imágenes sueltas seguidas comparten panel. Una imagen que cambia con el idioma se escribe `{ "es": "imagenes/a.webp", "en": "imagenes/a-en.webp" }`. Todas las imágenes tienen que estar en `galeria.json`, con su pie bilingüe, que también es el texto alternativo. En series de fotos, añade `"wide": true` para publicarlas a 2400 px.

Otros campos de `project.json`:

- `"palette"`: los colores de la marca. `share` (opcional) es el porcentaje de uso y ajusta el ancho de cada muestra:
  ```json
  "palette": [{ "name": { "es": "Carmín", "en": "Carmine" }, "hex": "#C61F2E", "share": 15 }]
  ```
- `"hover"`: imagen de la galería que aparece al pasar el ratón por la tarjeta de la portada.
- `"result"`: cierre del caso. Explica qué demuestra, sin clientes, cifras ni resultados inventados. La etiqueta «Proyecto conceptual» sale sola con `"conceptual": true`.

**Pieza interactiva.** Una pieza con página propia en `public/<nombre>/index.html` (HTML, CSS y JS en archivos, sin código en línea) ocupa el espacio del showreel y solo arranca cuando se pulsa:

```json
"piece": {
  "src": "/nueve-puntos/",
  "date": "2026-12-22",
  "title": { "es": "Nueve puntos", "en": "Nine dots" },
  "caption": { "es": "Nueve puntos: pieza interactiva con sonido.", "en": "Nine dots: interactive piece with sound." }
}
```

Si cambias el diseño de la web (no el contenido), revísalo y fíjalo de nuevo como diseño aprobado con `node scripts/approve-design.mjs vXX "nota"`.
