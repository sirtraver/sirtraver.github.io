// Blog posts. Each one has the same structure in both languages.
// Facts about projects must match their case studies in content/projects/.
//
// Optional fields per post:
//   tag      {es, en}  small label above the title
//   images   { key: { src, width, height, alt: {es, en} } }  files in public/blog/<slug>/;
//            'cover' goes under the title; a section shows the image named in its 3rd item.
//            An image is only rendered once its file exists in public/ (see views/articles.js).
//   sources  [{ text, url }]   numbered source list at the end
//   cta      false             hides the contact block (posts that are not about the service)

export const ARTICLES_PAGE = { en: '/blog/', es: '/es/blog/' };

// Old URLs of the section when it was called «Artículos»: export writes redirect stubs.
export const ARTICLES_LEGACY = {
  '/articles/': '/blog/',
  '/es/articulos/': '/es/blog/',
  // The two first posts are retired drafts (src/articles-drafts.js): their URLs lead to the blog.
  '/articles/consistent-product-campaign/': '/blog/',
  '/es/articulos/campana-de-producto-consistente/': '/es/blog/',
  '/articles/from-identity-to-campaign/': '/blog/',
  '/es/articulos/de-identidad-a-campana/': '/es/blog/',
  '/blog/consistent-product-campaign/': '/blog/',
  '/es/blog/campana-de-producto-consistente/': '/es/blog/',
  '/blog/from-identity-to-campaign/': '/blog/',
  '/es/blog/de-identidad-a-campana/': '/es/blog/',
};

const NOTES_DIR = '/blog/el-diseno-que-no-se-ve';

export const ARTICLES = [
  {
    key: 'design-you-dont-see',
    slug: { en: 'the-design-you-dont-see', es: 'el-diseno-que-no-se-ve' },
    date: '2026-12-02',
    projects: [],
    cta: false,
    tag: { es: 'Notas · Internet y diseño', en: 'Notes · Internet and design' },
    images: {
      cover: {
        src: `${NOTES_DIR}/diseno-que-no-se-ve-portada.jpg`, width: 1536, height: 1024, color: '#c8b8a8',
        alt: { es: 'Cartel terminado de formas rojas sobre una mesa de estudio, rodeado del trabajo que no se ve: pruebas corregidas, libreta, memoria USB y tableta con miniaturas.', en: 'Finished poster with red shapes on a studio desk, surrounded by the work you don’t see: corrected proofs, notebook, USB stick and a tablet with thumbnails.' },
      },
      contacts: {
        src: `${NOTES_DIR}/gestion-contactos-crm-diseno.jpg`, width: 1536, height: 1024, color: '#a89898',
        alt: { es: 'Ficha de cliente en un portátil con las fases del proyecto marcadas, junto a pruebas tipográficas descartadas y un móvil.', en: 'Client record on a laptop with the project stages marked, next to rejected type proofs and a phone.' },
      },
      calendar: {
        src: `${NOTES_DIR}/calendario-proyecto-diseno.jpg`, width: 1536, height: 1024, color: '#d8c8b8',
        alt: { es: 'Calendario en papel con los hitos del proyecto marcados con pegatinas amarillas y unidos a lápiz, junto a la agenda en la tableta y el móvil.', en: 'Paper planner with the project milestones marked with yellow stickers joined in pencil, next to the calendar on a tablet and phone.' },
      },
      media: {
        src: `${NOTES_DIR}/formatos-imagen-metadatos-iptc.jpg`, width: 1536, height: 1024, color: '#b8b8b8',
        alt: { es: 'Cuatro versiones de una misma fotografía comparadas en el monitor, con el panel de metadatos abierto, y sus copias impresas bajo una lupa.', en: 'Four versions of the same photograph compared on a monitor with the metadata panel open, and their prints under a loupe.' },
      },
    },
    es: {
      title: 'El diseño que no se ve: contactos, calendarios y archivos',
      description: 'Lo que nadie ve de un proyecto de diseño, lo que ha cambiado en 2026 con la IA y una lista corta de cosas que conviene revisar esta semana.',
      lead: 'Cuando alguien ve un logotipo terminado, ve la guinda. Lo que no ve es el pastel: llamadas, fechas que bailan y una carpeta que se llama «final_final_v3». Contactos, calendarios y archivos son tres servicios de Internet que usamos a diario sin pensar en ellos, y en 2026 han cambiado más de lo que parece. La IA ya escribe en el CRM, te propone a qué hora quedar y genera imágenes que, ojo, hay que declarar. Vamos por partes.',
      sections: [
        ['Contactos: del móvil al CRM (con IA dentro)', [
          'Todos empezamos igual: con la agenda del móvil. Añades, editas, agrupas, guardas alguna nota y, con suerte, haces copia de seguridad. Lo práctico es tenerla sincronizada entre el móvil y la nube, para que no desaparezca el día que se te cae el teléfono. Cuando los clientes ya no caben ahí, llega el CRM. Suena a multinacional, pero no hace falta serlo: HubSpot, por ejemplo, tiene un plan gratuito que no caduca.',
          'La novedad es que los CRM ya traen asistentes de IA que resumen conversaciones, escriben correos o te sugieren el siguiente paso. Genial, pero trabajan con lo que hay en la ficha. Si la ficha está a medias, la IA se equivoca, y lo hace con una seguridad envidiable. Yo apunto tres cosas de cada cliente: en qué fase está el proyecto, qué tipografías ha descartado ya y quién da el sí definitivo. Esa nota me ahorra una reunión. Y a la IA, un disparate.',
          'Un aviso, que este sí va en serio: los datos de tus contactos son datos personales. Antes de pegar tu lista de clientes en cualquier herramienta de IA, mira dónde se guardan y si el RGPD te lo permite.',
        ], 'contacts'],
        ['Calendarios: un proyecto es una sucesión de fechas (y de reuniones)', [
          'El calendario es el esqueleto de cualquier encargo. En una identidad visual, el briefing es una reunión, cada ronda de cambios es una cita y la entrega es una fecha que alguien te va a recordar. Recordatorios, eventos que se repiten, videollamadas e invitaciones que aparecen solas en la agenda de todos: eso ya lo hace cualquier calendario.',
          'Lo útil de este año: Google Calendar permite crear una agenda de citas con su página de reservas también desde una cuenta personal. Le pasas el enlace al cliente, elige hora y se acabó el ping-pong de cinco correos. Y si usas Gmail con Gemini, en los planes de pago de Workspace o de Google AI, te propone los huecos en los que estáis libres todos sin salir del correo.',
          'Mi consejo: si la agenda se rellena sola, bloquea tú primero las horas de diseñar. Si no, acabarás con la semana llena de reuniones para hablar del diseño y sin un rato para hacerlo.',
        ], 'calendar'],
        ['Multimedia: el archivo también habla', [
          'El vídeo sigue siendo lo que más tráfico mueve en Internet, según el informe de 2025 de AppLogic Networks (antes Sandvine). Y para que fotos, vídeo y audio se vean bien hay que elegir formato: JPEG para fotografía, PNG si hay transparencias o necesitas precisión, y WebP o AVIF si quieres que la web cargue rápido sin perder calidad.',
          'Pero lo que más me interesa como diseñador va por dentro: los metadatos. Un archivo puede llevar su autor, el copyright y el crédito, y Google Imágenes lee esos campos del estándar IPTC. Hay uno más que ahora importa mucho, el tipo de origen digital, que indica si la imagen está hecha con IA generativa.',
          'Y esto ya no es cosa de cuatro obsesos de los metadatos. Desde el 2 de agosto de 2026 se aplica el artículo 50 del Reglamento europeo de IA: quien ofrece generadores de imágenes tiene que marcar lo que producen de forma que una máquina pueda detectarlo, y quien publica deepfakes tiene que avisar. En junio la Comisión publicó un código de buenas prácticas, voluntario, para ayudar a cumplirlo. Google Merchant Center ya exige que las fotos de producto hechas con IA lo declaren en sus metadatos, y la función «Sobre esta imagen» de Google puede mostrar las Content Credentials (C2PA), algo así como la etiqueta de origen e historial de ediciones de un archivo.',
          'Traducido al día a día de un estudio: al exportar, no borres los metadatos. Pon autor y copyright y, si la imagen es de IA, dilo. Y predico con el ejemplo: las imágenes de este post están hechas con IA a partir de mis indicaciones, y lo llevan escrito por dentro.',
        ], 'media'],
        ['La lista para esta semana', [
          'Cinco cosas rápidas: que cada cliente activo tenga en su ficha la fase y quién aprueba; que no haya datos de clientes en herramientas de IA sin saber dónde acaban; que tengas una página de reservas para las reuniones; que tus horas de diseño estén bloqueadas en el calendario; y que tus imágenes salgan con autor, copyright y, si toca, la etiqueta de IA.',
        ]],
        ['Para terminar', [
          'Contactos, calendarios y archivos parecen cosas de oficina, pero son lo que sostiene el trabajo visual. Y ahora que la IA está metida en los tres, tenerlos en orden vale todavía más: el cliente bien apuntado, las fechas claras y los archivos firmados hacen que el diseño llegue a tiempo, se vea como debe, se encuentre en Google y cumpla las normas nuevas. Lo bonito se ve; lo ordenado se nota.',
        ]],
      ],
    },
    en: {
      title: 'The design you don’t see: contacts, calendars and files',
      description: 'What nobody sees in a design project, what changed in 2026 with AI, and a short list of things worth checking this week.',
      lead: 'When someone sees a finished logo, they see the icing. What they don’t see is the cake: calls, dates that keep moving and a folder called “final_final_v3”. Contacts, calendars and files are three Internet services we use every day without thinking about them, and in 2026 they changed more than it seems. AI now writes in the CRM, suggests when to meet and makes images that, heads up, you have to disclose. Let’s take them one at a time.',
      sections: [
        ['Contacts: from your phone to a CRM (with AI inside)', [
          'We all start the same way: with the phone’s address book. You add, edit, group, jot down a note and, with luck, back it up. The practical move is to keep it synced between phone and cloud, so it doesn’t vanish the day your phone hits the floor. When clients no longer fit in there, the CRM shows up. It sounds like big-company stuff, but it isn’t: HubSpot, for example, has a free plan that never expires.',
          'What’s new is that CRMs now come with AI assistants that summarise conversations, write emails or suggest the next step. Great, but they work with whatever is in the record. If the record is half empty, the AI gets it wrong, and with enviable confidence. I note three things for every client: the project stage, the typefaces they’ve already ruled out and who gives the final yes. That note saves me a meeting. And saves the AI from a blunder.',
          'One warning, and this one is serious: your contacts’ details are personal data. Before pasting your client list into any AI tool, check where it is stored and whether the GDPR allows it.',
        ], 'contacts'],
        ['Calendars: a project is a series of dates (and meetings)', [
          'The calendar is the skeleton of every job. In a visual identity, the briefing is a meeting, each round of changes is an appointment and the delivery is a date someone will remind you about. Reminders, recurring events, video calls and invitations that land in everyone’s calendar on their own: any calendar does that already.',
          'The useful bit this year: Google Calendar lets you create an appointment schedule with its own booking page from a personal account too. Send the client the link, they pick a time, and the five-email ping-pong is over. And if you use Gmail with Gemini, on paid Workspace or Google AI plans, it suggests the slots when everyone is free without leaving your inbox.',
          'My advice: if your calendar fills itself, block your design hours first. Otherwise you’ll end up with a week full of meetings about the design and no time to actually do it.',
        ], 'calendar'],
        ['Media: the file talks too', [
          'Video is still what moves the most Internet traffic, according to the 2025 report by AppLogic Networks (formerly Sandvine). And for photos, video and audio to look right you need the right format: JPEG for photography, PNG for transparency or precision, and WebP or AVIF if you want the site to load fast without losing quality.',
          'But what interests me most as a designer lives inside the file: metadata. A file can carry its author, copyright and credit, and Google Images reads those IPTC fields. There’s one more that now matters a lot, digital source type, which says whether the image was made with generative AI.',
          'And this is no longer just for a handful of metadata nerds. Since 2 August 2026, Article 50 of the EU AI Act applies: providers of image generators must mark what they produce so a machine can detect it, and anyone publishing deepfakes has to say so. In June the Commission published a voluntary code of practice to help comply. Google Merchant Center already requires AI-made product photos to declare it in their metadata, and Google’s “About this image” can show Content Credentials (C2PA), a kind of origin and edit-history label for a file.',
          'In everyday studio terms: when you export, don’t strip the metadata. Add author and copyright and, if the image is AI-made, say so. And I practise what I preach: the images in this post were made with AI from my directions, and it’s written inside them.',
        ], 'media'],
        ['This week’s list', [
          'Five quick ones: every active client record shows the stage and who approves; no client data sits in AI tools without knowing where it ends up; you have a booking page for meetings; your design hours are blocked in the calendar; and your images go out with author, copyright and, where it applies, the AI label.',
        ]],
        ['To wrap up', [
          'Contacts, calendars and files look like office stuff, but they are what holds visual work together. And now that AI is inside all three, keeping them in order is worth even more: a well-noted client, clear dates and signed files make the design arrive on time, look the way it should, be found on Google and meet the new rules. Pretty gets seen; tidy gets noticed.',
        ]],
      ],
    },
    sources: [
      { text: 'Rodríguez, J. (2026). Marketing Digital. Tema 2: El uso de Internet, correo y transferencia de archivos, apartado 4 «Otros servicios». Apuntes de clase, FP Superior UFV.' },
      { text: 'HubSpot. Free CRM Software for Startups & Small Businesses.', url: 'https://www.hubspot.com/products/crm' },
      { text: 'Reglamento (UE) 2024/1689 de Inteligencia Artificial, artículo 50 (obligaciones de transparencia) y artículo 113 (aplicación).', url: 'https://artificialintelligenceact.eu/article/50/' },
      { text: 'Comisión Europea (2026). Code of Practice on Transparency of AI-generated Content.', url: 'https://digital-strategy.ec.europa.eu/en/policies/code-practice-ai-generated-content' },
      { text: 'Google. Crear una agenda de citas en Google Calendar. Ayuda de Google Calendar.', url: 'https://support.google.com/calendar/answer/10729749?hl=es' },
      { text: 'Google. Suggest times to meet with Gemini in Gmail. Ayuda de Google Calendar.', url: 'https://support.google.com/calendar/answer/16865189?hl=en' },
      { text: 'AppLogic Networks (2025). The 2025 Global Internet Phenomena Report.', url: 'https://www.applogicnetworks.com/blog/the-2025-global-internet-phenomena-report' },
      { text: 'MDN Web Docs. Image file type and format guide.', url: 'https://developer.mozilla.org/docs/Web/Media/Guides/Formats/Image_types' },
      { text: 'Google Search Central. Metadatos de imágenes en Google Imágenes.', url: 'https://developers.google.com/search/docs/appearance/structured-data/image-license-metadata?hl=es' },
      { text: 'Google Merchant Center. Contenido generado por IA.', url: 'https://support.google.com/merchants/answer/14743464?hl=es' },
      { text: 'C2PA. Content Credentials.', url: 'https://c2pa.org/' },
      { text: 'IPTC. Guidance for AI-generated synthetic media.', url: 'https://iptc.org/news/iptc-publishes-metadata-guidance-for-ai-generated-synthetic-media/' },
    ],
  },
];

export const articlePath = (article, lang) => `${ARTICLES_PAGE[lang]}${article.slug[lang]}/`;
export const articlePaths = (article) => ({ en: articlePath(article, 'en'), es: articlePath(article, 'es') });

export const ARTICLES_COPY = {
  es: {
    title: 'Blog sobre diseño y marketing | sirtraver',
    description: 'Blog de Javier Traver sobre diseño, marketing y las herramientas y normas que hay detrás del trabajo visual.',
    heading: 'Blog',
    lead: 'Notas sobre diseño, marketing y lo que hay detrás del trabajo visual.',
    read: 'Leer entrada',
    back: '← Todas las entradas',
    author: 'Javier Traver Villanueva',
    minutes: (n) => `Lectura de ${n} min`,
    sources: 'Fuentes',
    gridLabel: 'Entradas del blog',
    shortDate: (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('es-ES', { month: 'short', year: 'numeric', timeZone: 'UTC' }).replace('.', ''),
    related: 'Proyectos que aparecen en este artículo',
    ctaTitle: '¿Tienes una marca en alguna de estas fases?',
    services: 'Ver servicios',
    contact: 'Cuéntame tu proyecto',
    date: (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
  },
  en: {
    title: 'Blog on design and marketing | sirtraver',
    description: 'Blog by Javier Traver on design, marketing and the tools and rules behind visual work.',
    heading: 'Blog',
    lead: 'Notes on design, marketing and what lies behind visual work.',
    read: 'Read post',
    back: '← All posts',
    author: 'Javier Traver Villanueva',
    minutes: (n) => `${n} min read`,
    sources: 'Sources',
    gridLabel: 'Blog posts',
    shortDate: (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }),
    related: 'Projects in this article',
    ctaTitle: 'Is your brand at one of these stages?',
    services: 'See services',
    contact: 'Tell me about your project',
    date: (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
  },
};
