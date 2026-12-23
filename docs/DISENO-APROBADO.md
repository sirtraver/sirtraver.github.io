# v70 (23 de diciembre de 2026)

Javier pide el carrusel con los proyectos más fuertes y cortes cortos, y la cuadrícula igual (más reciente primero, con su imagen de portada) pero con el vídeo de la cabecera de cada proyecto al pasar el ratón. El carrusel lleva BRASA, KUDAKE!, Flamenco Urbano, WOBBLE y COLORSPLASH, con montajes de 11-12 s (`film.cut`). En ordenador las tarjetas pasan a 16:9, el formato de los vídeos, para no cortar los titulares. sirtraver y Gigantes no tienen vídeo y conservan su segunda imagen.

# v69 (23 de diciembre de 2026)

Javier pide que Recursos y Sobre mí sigan la cabecera de la portada, para que los textos principales no se muevan al cambiar de pestaña. Portada, Recursos, Sobre mí, Servicios y Blog comparten ahora `pageIntro` (`src/views/section-intro.js`) y `public/assets/page.css`: titular a la izquierda, dos líneas a la derecha y los mismos márgenes. El contenido empieza a la misma altura.

# v68 (23 de diciembre de 2026)

Javier pide simplificar la portada: varios proyectos en el carrusel, todos en la cuadrícula en orden cronológico, sin el índice de nombres; contacto y blog pasan a Sobre mí y Blog sale de la barra; y una presentación más baja y mejor cuadrada, para que el carrusel quepa entero al entrar. La página de proyectos anteriores deja de hacer falta y lleva a la portada. Recursos se queda, en revisión.

# Diseño aprobado — versión 65 (22 de diciembre de 2026)

Javier descartó el rediseño completo de la v60: quiere su web de siempre (portada, cabecera, estructura) mejorada, no rehecha. De la v60 se quedan solo las fichas de proyecto, con estos cambios suyos: el espacio superior reservado al showreel, sin ideas descartadas, Gigantes con todas sus fotos y en color, y un efecto vertical al hacer scroll. Lo probó en la v61 y no le convenció: las fichas usan ahora el desplazamiento normal. La portada v63 mezcla, a petición suya, tres cosas: un proyecto en grande, el índice de nombres y su cuadrícula de siempre. Referencias que ha dado: Apple y OpenAI. A Javier le gusta esa línea. En la v65 ha pedido dos cosas más: que las tarjetas vuelvan a abrirse para desplegar el proyecto, sin salto de página, y una plantilla maestra que iguale la forma de todos los proyectos (reel, parte formal, mockups y una ficha técnica breve al final con los textos): `content/projects/PLANTILLA-MAESTRA.md`.

Javier la revisa («lo veo súper bien») y pide publicarla el 22 de diciembre de 2026. Sustituye a la plantilla v38, que queda abajo como historial.

# Plantilla definitiva — versión 38

## Revisión de contenido de proyectos — v52

La solicitud actual de Javier autoriza ampliar las páginas de proyecto, explicar su idea y diseño formal, mantener un ancho uniforme para las imágenes y retirar el visor que se abría al pulsarlas. Se conserva el lenguaje visual existente. Esta revisión incluye las once fichas en ES/EN, tipografía y composición documentadas en las láminas, explicación del uso del color y pies descriptivos. La producción de vídeos se deja para una fase posterior.

La portada y la galería de cada ficha comparten la misma columna, con proporciones originales y sin enlaces de ampliación. Los campos de composición históricos se conservan como datos, pero ya no producen imágenes a sangre o dípticos. Se ha retirado de la presentación la última lámina vacía de WOBBLE; el original permanece en su carpeta.

Comprobación visual: 1440 px y 390 px, con ancho compartido de 1120 px y 350 px respectivamente. Los cambios se limitan a las fichas de proyecto y su contenido; la navegación, portada, contacto y CV conservan su estructura.

El 26 de octubre de 2026 Javier confirma la versión 38 completa como plantilla definitiva, incluido el visor con tarjeta de información. A partir de esta aprobación, cualquier cambio de diseño, estructura, navegación, tipografía, disposición o comportamiento requiere una nueva solicitud expresa. El trabajo autorizado en esta revisión es técnico: mejorar el descubrimiento de las portadas en Google Imágenes sin modificar la apariencia.

- Commit aprobado: bc195dd430d4fc8e421a2a81fe0e3dabdfe89bb0.
- Versión de Sites: appgprj_6acc232554dc8191b5bb9dba64dfcbea~appgver_031c7acaece08191b6238923c20b2b5c.
- Copia exacta: BACKUPS/BASE-DEFINITIVA-v38/ (código, paquete publicado, referencia y captura).
- El visor aprobado conserva imágenes a la izquierda y tarjeta permanente derecha en escritorio, panel Información en móvil, Affinity/ChatGPT editables por proyecto, relatos ampliables y navegación/zoom/foco. No hay enlaces a la ficha duplicada ni a Behance.
- Las cabeceras compactas de Proyectos y Recursos, la cuadrícula completa y el perfil de Sobre mí quedan aprobados como están.

## Historial de decisiones y revisiones autorizadas

### Base inicial de la versión 34

El 26 de octubre de 2026 Javier aprobó la versión 34 de sirtraver.com como plantilla definitiva de momento. Se conserva el diseño general; los cambios posteriores deben responder a solicitudes expresas.

## Referencia recuperable

- Sitio: appgprj_6acc232554dc8191b5bb9dba64dfcbea
- Versión guardada: appgprj_6acc232554dc8191b5bb9dba64dfcbea~appgver_8499044604908191b23f243191ac75d2
- Commit: 24e69a7e289068bfa18a0bf149cf107032952702
- Copia local: carpeta principal / BACKUPS / BASE-DEFINITIVA-v34

## Elementos aprobados

- Identidad editorial monocroma, Inter, marca sirtraver, jerarquía y espacios.
- Proyectos, Recursos y Sobre mí; selector arrastrable y ES/EN en la cabecera, con idioma inicial del navegador y elección manual persistente.
- Once proyectos en una única cuadrícula uniforme, textos centrados y carga progresiva de imágenes. Sin enlace de ver más.
- Portadas elegidas para COLORSPLASH, Olmedo y OASIS; identificación de Proyecto conceptual y seis imágenes de cada PDF.
- Sobre mí con tarjeta profesional y resumen del CV; sin Otras experiencias.
- Puesto exacto Visual Designer & Marketing en ambos idiomas y metadatos.
- Grado Superior en Marketing y Publicidad en UFV, en curso.
- Iconos de redes y correo solo en la tarjeta de Sobre mí; sin Social en cabecera.
- Recursos conectado a Gumroad, estado de preparación y formulario conservados.

## Revisiones expresamente solicitadas

Javier solicita revisar el visor de proyectos con criterio profesional. Esta autorización incluye su cabecera, controles, navegación de imágenes, información, ampliación y adaptación móvil.

En la misma revisión solicita analizar e implementar mejoras de conversión, navegación, SEO y confianza. Se añaden únicamente el CTA de portada y móvil, la página Contacto con cinco preguntas frecuentes y plazo confirmado de dos días laborables, agradecimiento tras registros/envíos correctos, migas de pan en fichas y enlaces en la 404, y descripciones de las imágenes conceptuales. Se verifica lo que ya existía y se corrige la descripción de contenido externo en Privacidad. No se cambia la identidad, la cuadrícula, las portadas ni el perfil aprobado.

Las imágenes originales y sus proporciones se conservan. Mantener enlaces nativos, URL compartible, teclado, Escape, botón Atrás y retorno al mismo punto del portfolio. No atribuir información ni resultados comerciales no verificados.

El 26 de octubre Javier solicita compactar expresamente la presentación del portfolio: título con la jerarquía de las otras secciones, botón a la derecha y sobre en lugar de flecha. Se acorta el titular sin cambiar su significado y se adapta el botón a solo icono en tamaños estrechos, con nombre accesible. Se conserva la cuadrícula y el resto de las secciones. Copia previa: BACKUPS/v35-antes-portada-compacta/.

`approved-design-v34.json` y su comprobación automática permiten detectar cambios accidentales en las páginas generales y estilos previos. En portada se permite revisar únicamente la presentación inicial; se compara por separado el resto de la página con la versión anterior. También se excluyen los CTA solicitados y el atributo de redirección de Recursos.

Javier aprueba la portada compacta y pide igualar Recursos con su disposición y jerarquía. Ambas secciones comparten la misma presentación: nombre y puesto, h1, descripción, contacto a la derecha con sobre y barra de colección. En Recursos se reduce la jerarquía del aviso de preparación y se alinea el contenido; a partir de 800 px, presentación del aviso y registro comparten fila. Se mantienen el formulario exacto, consentimiento, catálogo, errores y agradecimiento. La comprobación de base conserva el exterior de la página y el formulario; se permite esta revisión del contenido principal de Recursos. Copia previa: BACKUPS/v36-antes-recursos/.

Revisión posterior expresamente solicitada: el visor muestra imágenes alineadas a la izquierda y una tarjeta permanente de información a la derecha en escritorio, con el lenguaje de la tarjeta de Sobre mí adaptado al fondo oscuro. Se retiran «Ver ficha del proyecto» y «Ver en Behance» del visor, así como el enlace visible a Behance de la ficha compartible. Se mantienen las URLs nativas para compartir y como alternativa sin JavaScript. En móvil la tarjeta se abre desde Información, con Escape y foco accesibles. Javier indica Affinity y ChatGPT como herramientas comunes iniciales, editables por proyecto. Copia previa: BACKUPS/v37-antes-tarjeta-visor/.
