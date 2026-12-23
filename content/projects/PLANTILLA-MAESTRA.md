# Plantilla maestra de proyecto

Todos los proyectos de sirtraver.com tienen las mismas partes, en el mismo orden. Cambian el material y los colores de cada marca. Los textos van al final.

| Parte | Qué enseña | Qué la forma |
| --- | --- | --- |
| **1. Reel** | El proyecto entero en movimiento | Vídeo de proyecto, nombre y una frase |
| **2. Identidad** | La parte formal del diseño | Logotipo, dos versiones, colores y tipografía en un solo bloque, y una demostración en vivo de la marca |
| **3. Aplicaciones** | La marca en objetos: packaging, producto, local, web | De cinco a ocho imágenes, en filas de una, dos o tres |
| **4. Campaña** | La marca hablando: calle, carteles, redes, spots | De tres a seis piezas, en las mismas filas, y los spots |
| **5. Ficha técnica** | El porqué y los datos | Reto, idea, qué se hizo y datos |

Una serie fotográfica (Gigantes) lleva solo reel o portada, «La serie» con todas las fotos y la ficha.

## Qué hay que producir

### 1. Reel
- [ ] **Vídeo horizontal** 1920×1080, H.264, 30-40 s, con sonido. Versión web de unos 10 MB y otra a 720p.
- [ ] Si el proyecto va al carrusel de la portada: montaje de 10-12 s sin sonido (`cut`), con escenas completas y un último plano legible.
- [ ] Opcional: versión vertical 1080×1920 para redes. La web no la usa: el carrusel también es horizontal en el móvil.
- [ ] **Póster** del vídeo, 1920×1080, JPG.
- [ ] **Portada** 3072×2048 (3:2): la pieza que mejor resume el proyecto. Se recorta a 16:9 y 4:3, así que el motivo va centrado y con aire.
- [ ] **Una frase** de 12 palabras como máximo: qué es y qué la hace distinta.
- [ ] **Para Google:** qué es en 3-6 palabras (`seo`) y una frase que describa la portada (`coverAlt`).

### 2. Identidad
- [ ] **Logotipo** recortado, en vector o PNG con transparencia de 1500 px.
- [ ] **Dos versiones** más, que existan en el proyecto: negativa y sobre color.
- [ ] **De 3 a 6 colores** con nombre, código y porcentaje de uso.
- [ ] **Muestra tipográfica** de 900×600 con el nombre de cada tipografía, compuesta con ella.
- [ ] **Una demostración en vivo**: la regla de la marca en un solo gesto (los puntos de BRASA, el sello de KUDAKE!).
- [ ] Opcional: una lámina 2400×1500 si explica algo que el bloque no cuenta (niveles, mascota, vistas).

### 3. Aplicaciones
- [ ] **La protagonista**, 3072×2048, a todo el ancho.
- [ ] **Una pareja**: una horizontal 3072×2048 y una vertical 2048×3072, o dos iguales.
- [ ] **Una escena de uso** con una persona, un lugar o una mano, 3072×2048.
- [ ] **La pieza digital** (web o app), 2400×1500.

### 4. Campaña
- [ ] **Una en la calle o en su sitio**, 3072×2048.
- [ ] **Un trío vertical**: cartel 2:3, post 4:5 y story 9:16, a 1600 px de ancho.
- [ ] Opcional: email y banners en una lámina 2400×1500, y uno o dos spots.

### 5. Ficha técnica
- [ ] **El reto**, **la idea** y **qué se hizo**: 45 palabras cada uno como máximo.
- [ ] Papel, entregables, tipografías y herramientas. Cliente solo si es un encargo real.
- [ ] Todo en español y en inglés, con una descripción por imagen.

## Reglas
- Las imágenes no se recortan dentro de la página: en una fila comparten altura y cada una ocupa su ancho.
- Alternar: una a todo el ancho, una pareja, otra a todo el ancho, un trío.
- Cada imagen enseña algo nuevo. Si repite, fuera.
- Las piezas con texto necesitan versión en cada idioma.
- Lo inventado se dice: «Proyecto conceptual». Sin clientes, cifras ni resultados que no existan.

## Cómo se monta
1. Duplica `_PLANTILLA/`: el `project.json` ya trae todos los campos.
2. Reparte los archivos en `template` (`identity`, `applications`, `campaign`), una lista por fila.
3. `npm run projects` dice qué le falta a cada proyecto. `npm run dev` lo enseña en local.

Los detalles de cada campo están en `COMO-ANADIR-PROYECTOS.md`.
