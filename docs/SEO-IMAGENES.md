# Google Imágenes: portadas del portfolio

Revisión del 26 de octubre de 2026. La plantilla visual definitiva es la versión 38; esta revisión cambia solo metadatos y descubrimiento de imágenes.

## Estado comprobado antes de los ajustes

- Search Console de la propiedad de prefijo `https://sirtraver.com/`: 24 páginas indexadas y 4 no indexadas en el resumen; 192 elementos de metadatos de imagen válidos. Estos últimos no equivalen a 192 imágenes indexadas ni a impresiones en Google Imágenes.
- Sitemap principal: estado Correcto, última lectura 22 de octubre de 2026, 22 páginas descubiertas. La versión actual del sitio tiene 28 URLs principales/de proyecto en ES/EN.
- Inspección de `https://sirtraver.com/es/projects/colorsplash/`: Google no reconoce esta URL, sin rastreo ni sitemap de referencia detectado. Es una ficha nueva aún no descubierta por Google en el informe consultado.
- Comprobación HTTP pública: robots.txt, sitemap.xml y ficha COLORSPLASH responden 200. Las once portadas WebP también responden 200 como imagen, sin cabecera noindex ni bloqueo en robots.txt. La prueba con agente declarado Googlebot-Image no sustituye el rastreo real de Google.

## Ajustes

1. Se conservan los archivos y URLs de imágenes existentes, incluidos AVIF/WebP y su carga nativa. No se renombran imágenes ni se altera su representación.
2. La portada elegida se declara como imagen principal y miniatura de cada ficha en JSON-LD, enlazada a su CreativeWork, con autor, dimensiones y contexto.
3. El sitemap principal incluye la portada en la entrada de su propio proyecto, además de las imágenes de galería.
4. `/sitemap-portadas.xml` recoge las once portadas locales y sus fichas, con alternancia ES/EN. Solo contiene imágenes de sirtraver.com; evita depender de la verificación de un CDN ajeno para este envío específico.
5. robots.txt anuncia ambos sitemaps. El nuevo sitemap se envía desde la propiedad verificada de prefijo URL en Search Console; no se crea una propiedad de dominio nueva ni se cambian permisos.
6. La plantilla y los scripts visuales de la v38 quedan registrados en `plantilla-definitiva-v38.json` y sus hashes se comprueban automáticamente. La copia recuperable completa está en `BACKUPS/BASE-DEFINITIVA-v38/`.

## Qué puede verificarse

- Envío y procesamiento de sitemaps: informe Sitemaps de Search Console. Enviado no equivale a procesado; registrar el estado real que devuelve Google.
- Descubrimiento e indexación de fichas: Inspección de URLs e informe Páginas. Solicitar una vez el rastreo de las fichas nuevas; repetir solicitudes no acelera el proceso.
- Aparición: informe Rendimiento con tipo de búsqueda Imagen y, cuando existan, resultados que apunten a sirtraver.com. Resultados de Behance o redes sociales no confirman la aparición de las portadas alojadas en este dominio.
- No prometer inclusión, posiciones ni un plazo fijo. El rastreo y la selección de resultados dependen de Google.

## Fuentes oficiales

- [Prácticas para Google Imágenes](https://developers.google.com/search/docs/appearance/google-images)
- [Sitemaps de imágenes](https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps)
- [Solicitar nuevo rastreo](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)

## Revisión del 23 de diciembre de 2026 (v68)

Search Console, propiedad `https://sirtraver.com/`, del 11 de octubre al 20 de diciembre de 2026:

- Web: 9 clics, 329 impresiones, posición media 8,2. Imágenes: 1 clic, 234 impresiones, posición 22,9, en 27 páginas. Las portadas ya aparecen en Google Imágenes.
- Casi todas las búsquedas son nombres: «javier traver», «kudake», «oye ia», «solfa». No llega nadie por el oficio.
- 50 páginas indexadas y 45 no: 24 son direcciones antiguas con `?lang=`, 9 con noindex y 7 redirecciones (las tres, correctas), y 5 descubiertas sin rastrear: los dos archivos, `/cv/`, la entrada del blog en español y REMILGO.
- Vídeo: 12 sin indexar, todos porque «el vídeo no está en una página de visualización». Google solo indexa vídeos en páginas dedicadas a un único vídeo. No es un error de marcado.

Cambios: título de cada ficha con lo que es el proyecto (`seo`), texto alternativo que describe la portada (`coverAlt`), una sola dirección por vídeo y miniatura, fecha de subida con zona horaria, `lastmod` con la fecha real de cada proyecto, contacto en el sitemap y enlaces directos a la entrada del blog y al CV desde Sobre mí. No se renombra ninguna imagen: perderían lo ya indexado.
