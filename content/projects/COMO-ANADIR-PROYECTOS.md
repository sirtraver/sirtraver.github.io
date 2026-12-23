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

La portada muestra todos los proyectos en una cuadrícula, del más reciente al más antiguo según `date`. `portfolioOrder` solo desempata los del mismo día. Si el total es impar, el último ocupa todo el ancho. Los del carrusel se eligen en `FEATURED` (`src/projects.js`). `archived: true` marca los trabajos anteriores.

**Para Google.** `seo` dice qué es el proyecto en 3-6 palabras: completa el título de la página («BRASA: branding y packaging de salsas picantes | Javier Traver», 80 caracteres como máximo). `coverAlt` describe en una frase lo que se ve en la portada; es el texto que lee Google Imágenes. Los dos, en español e inglés.

`caseStudy` son los tres textos de la ficha técnica, al final de la página (45 palabras cada uno como máximo):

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

Todos los proyectos usan la misma plantilla: reel, identidad, aplicaciones, campaña y ficha técnica. Qué hay que producir para cada parte está en [PLANTILLA-MAESTRA.md](PLANTILLA-MAESTRA.md); aquí, cómo se escribe. Si un proyecto no tiene `template`, la web enseña todas sus imágenes una debajo de otra.

**Showreel.** Guarda el vídeo en `public/video/<proyecto>/` y añade a `project.json`:

```json
"film": {
  "src": "/video/remilgo/proyecto.mp4",
  "small": "/video/remilgo/proyecto-720.mp4",
  "cut": "/video/remilgo/carrusel.mp4",
  "cutSmall": "/video/remilgo/carrusel-720.mp4",
  "poster": "/video/remilgo/proyecto-poster.jpg",
  "date": "2027-01-15",
  "caption": { "es": "Vídeo de proyecto · 36 s", "en": "Project film · 36 s" },
  "alt": { "es": "Qué se ve en el vídeo.", "en": "What the film shows." }
}
```

- `src`: MP4 horizontal 16:9. Ocupa la cabecera de la ficha y se ve, sin sonido, al pasar el ratón por la tarjeta del proyecto en la cuadrícula (en versión `small` si existe).
- `small` (opcional): la misma pieza a 720p, para móvil y pantallas normales.
- `cut` y `cutSmall` (opcionales): montaje de 10-12 s para el carrusel de la portada, a 1080p y 720p, sin pista de sonido. Solo lo usan los proyectos de `FEATURED` (`src/projects.js`). Se corta por escenas completas y termina en un plano legible. Sin `cut`, el carrusel pone el vídeo entero.
- Arranca solo y sin sonido. En la ficha tiene botones para pausar y para oírlo. En el carrusel va siempre en silencio y, al terminar, pasa al siguiente proyecto.
- Mientras no haya vídeo, la portada ocupa ese espacio en la ficha.

- `"line"`: una frase bilingüe. Es el titular del caso.
- `"theme"`: los colores de la página. `field` y `onField`, para la apertura; `ground` e `ink`, para la demostración en vivo; `logo`, los colores del logotipo. El texto debe llegar a un contraste de 4,5:1 sobre su fondo.
- El logotipo es una máscara WebP con transparencia en `public/assets/logos/<proyecto>.webp`, dada de alta en `src/brand.js`.

```json
"template": {
  "logo": [
    { "background": "#F6ECD6", "colors": ["#E3321C"] },
    { "background": "#E3321C", "colors": ["#F6ECD6"] },
    { "background": "#1A1614", "colors": ["#E3321C"] }
  ],
  "typography": ["Futura Condensed ExtraBold", "Futura Medium"],
  "typographyImage": "imagenes/brasa-tipografia.webp",
  "identity": [["imagenes/lamina.webp"]],
  "applications": [["imagenes/01.webp"], ["imagenes/02.webp", "imagenes/03.webp"]],
  "campaign": [["imagenes/04.webp"], ["imagenes/05.webp", "imagenes/06.webp", "imagenes/07.webp"]]
}
```

- `logo`: el primero es el principal y el resto, versiones. `colors` lleva un color por capa del logotipo; `plate`, el fondo de un sello. Si no hay logotipo recortado, `logoImage` usa una lámina.
- `identity`, `applications` y `campaign`: cada lista interior es una fila de una, dos o tres imágenes. No se recortan.
- `opening` (opcional): filas que abren Aplicaciones, antes de la portada.
- `series`: sustituye a todo lo anterior en un proyecto de fotografía.
- Los spots (`video`) salen solos al final de la campaña. Con vídeo de proyecto, la portada pasa a ser la primera aplicación.
- La demostración en vivo se programa en `src/views/systems.js`.
- La ficha técnica sale de `caseStudy`, `role`, `deliverables`, `typography`, `tools` y `client`.

Una imagen que cambia con el idioma se escribe `{ "es": "imagenes/a.webp", "en": "imagenes/a-en.webp" }`. Todas tienen que estar en `galeria.json`, con su pie bilingüe, que es el texto alternativo. Añade `"wide": true` a las que van solas en una fila, para publicarlas a 2400 px. `"hidden": true` publica el archivo sin enseñarlo en la galería ni en el sitemap.

Otros campos de `project.json`:

- `"palette"`: los colores de la marca. `share` (opcional) es el porcentaje de uso y ajusta el ancho de cada muestra:
  ```json
  "palette": [{ "name": { "es": "Carmín", "en": "Carmine" }, "hex": "#C61F2E", "share": 15 }]
  ```
- `"hover"`: imagen de la galería que aparece al pasar el ratón por la tarjeta de la portada mientras el proyecto no tiene vídeo (`film`).
- `"coverPosition"`: encuadre de la imagen de portada, por ejemplo `"50% 20%"`. En ordenador las tarjetas son 16:9; en el móvil, 4:3.
- `"result"`: cierre del caso. Explica qué demuestra, sin clientes, cifras ni resultados inventados. La etiqueta «Proyecto conceptual» sale sola con `"conceptual": true`.

**Pieza interactiva.** Una pieza con página propia en `public/<nombre>/index.html` (HTML, CSS y JS en archivos, sin código en línea) ocupa el espacio del vídeo y solo arranca cuando se pulsa:

```json
"piece": {
  "src": "/nueve-puntos/",
  "date": "2026-12-22",
  "title": { "es": "Nueve puntos", "en": "Nine dots" },
  "caption": { "es": "Nueve puntos: pieza interactiva con sonido.", "en": "Nine dots: interactive piece with sound." }
}
```

Si cambias el diseño de la web (no el contenido), revísalo y fíjalo de nuevo como diseño aprobado con `node scripts/approve-design.mjs vXX "nota"`.
