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
      description: 'Cómo han cambiado en 2026 la gestión de contactos, los calendarios y los archivos multimedia, y qué tiene que hacer hoy un estudio de diseño o marketing con cada uno.',
      lead: 'Cuando alguien ve un logotipo o un cartel terminado, ve solo la última capa. Debajo hay llamadas, fechas de entrega y decenas de archivos que van y vienen. El temario de Marketing Digital agrupa estas herramientas como «otros servicios de Internet»: la gestión de contactos, de calendarios y de contenidos multimedia. En 2026 las tres han cambiado más de lo que parece: la IA ya escribe en el CRM, propone horas de reunión y genera imágenes que hay que declarar. Repaso qué ha cambiado y qué conviene hacer hoy.',
      sections: [
        ['Contactos: del móvil al CRM con IA', [
          'Una agenda electrónica permite añadir, editar y agrupar contactos, guardar notas privadas y hacer copias de seguridad. Los datos pueden estar en el dispositivo, solo en la nube o sincronizados entre ambos, que es la opción más práctica. Cuando la lista crece aparece el CRM, una herramienta para gestionar la relación con los clientes que hoy está al alcance de cualquier pequeña empresa: HubSpot, por ejemplo, tiene un plan gratuito sin fecha de caducidad.',
          'La novedad es que los CRM incorporan asistentes de IA que resumen conversaciones, redactan correos o proponen el siguiente paso. Funcionan con lo que hay en la ficha: si está incompleta o desordenada, la IA se equivoca con total seguridad. En diseño, una ficha útil anota la fase del proyecto, las tipografías que el cliente ha descartado y quién da la aprobación final. Esa nota ahorra una reunión, a ti y a la IA.',
          'Y un recordatorio que preocupa con razón: los datos de un contacto son datos personales. Antes de pegar una lista de clientes en una herramienta de IA genérica, comprueba dónde se guardan y si tienes base legal para hacerlo según el RGPD.',
        ], 'contacts'],
        ['Calendarios: un proyecto es una sucesión de fechas', [
          'Un calendario organiza citas, tareas y reuniones, con recordatorios, eventos repetidos, videoconferencias e invitaciones que llegan solas a la agenda de cada asistente. En un encargo de identidad visual, el briefing es una reunión, cada ronda de revisión es una cita y la entrega final es una tarea con fecha.',
          'Dos funciones cambian el día a día. Google Calendar permite crear una agenda de citas con página de reservas también desde una cuenta personal, así que el cliente elige hora sin cruzar cinco correos. Y Gemini en Gmail ya propone huecos libres de todos los invitados dentro del propio correo, aunque requiere un plan de pago de Workspace o de Google AI.',
          'El consejo práctico: si la agenda se rellena sola, bloquea tú primero las horas de trabajo creativo. Si no, el calendario se llena de reuniones sobre el diseño y no queda tiempo para diseñar.',
        ], 'calendar'],
        ['Multimedia: el archivo también comunica', [
          'El vídeo sigue siendo la categoría que más tráfico mueve en Internet, según el informe de 2025 de AppLogic Networks (antes Sandvine). Para que imágenes, vídeo y audio se vean bien hacen falta códecs y el formato adecuado: JPEG para fotografía, PNG cuando hay transparencia o hace falta precisión, y formatos más recientes como WebP o AVIF, que comprimen mejor.',
          'Lo más importante para un diseñador son los metadatos. Un archivo puede llevar dentro su autor, el copyright y el crédito, y Google Imágenes lee esos campos del estándar IPTC. Uno de ellos, el tipo de origen digital, indica si la imagen se ha creado con IA generativa.',
          'Esto ya no es un detalle técnico. Desde el 2 de agosto de 2026 se aplica el artículo 50 del Reglamento europeo de IA: quien ofrece generadores de imágenes debe marcar lo que producen de forma legible por máquinas, y quien publica deepfakes debe avisar de que lo son. La Comisión publicó en junio un código de buenas prácticas, voluntario, para cumplirlo. Además, Google Merchant Center ya exige que las fotos de producto hechas con IA lo declaren en sus metadatos IPTC, y la función «Sobre esta imagen» de Google puede mostrar las Content Credentials (C2PA), una especie de etiqueta de origen e historial de ediciones del archivo.',
          'Para un estudio, la consecuencia es concreta: al exportar, no borres los metadatos. Rellena autor y copyright y, si una imagen está hecha con IA, decláralo. Las imágenes de este post están generadas con IA a partir de mis indicaciones y lo indican en sus metadatos.',
        ], 'media'],
        ['Qué revisar esta semana', [
          'Cinco comprobaciones rápidas: que cada cliente activo tenga en su ficha la fase y la persona que aprueba; que no haya datos de clientes en herramientas de IA sin saber dónde acaban; que exista una página de reservas para las reuniones con clientes; que las horas de diseño estén bloqueadas en el calendario; y que las imágenes exportadas conserven autor, copyright y, si procede, la marca de IA.',
        ]],
        ['Conclusión', [
          'Contactos, calendarios y multimedia parecen herramientas de oficina, pero en un estudio creativo son la estructura que sostiene el trabajo visual. Con la IA dentro de las tres, ordenar bien es todavía más importante: un cliente bien documentado, unas fechas claras y unos archivos bien firmados hacen que el diseño llegue a tiempo, se vea como debe, se encuentre en Internet y cumpla las nuevas normas de transparencia.',
        ]],
      ],
    },
    en: {
      title: 'The design you don’t see: contacts, calendars and files',
      description: 'How contact management, calendars and media files changed in 2026, and what a design or marketing studio should do about each one today.',
      lead: 'When someone sees a finished logo or poster, they only see the top layer. Underneath there are calls, delivery dates and dozens of files going back and forth. The Digital Marketing syllabus groups these tools as “other Internet services”: managing contacts, calendars and media. In 2026 all three have changed more than it seems: AI now writes in the CRM, proposes meeting times and generates images that must be disclosed. Here is what changed and what is worth doing today.',
      sections: [
        ['Contacts: from the phone to an AI-powered CRM', [
          'An electronic address book lets you add, edit and group contacts, keep private notes and make backups. The data can live on the device, only in the cloud, or be synced between both, which is the most practical option. When the list grows, the CRM comes in: a tool to manage customer relationships that is now within reach of any small business. HubSpot, for example, has a free plan with no expiry date.',
          'What is new is that CRMs now include AI assistants that summarise conversations, draft emails or suggest the next step. They work with whatever is in the record: if it is incomplete or messy, the AI is confidently wrong. In design, a useful record notes the project stage, the typefaces the client has ruled out and who gives final approval. That note saves a meeting, for you and for the AI.',
          'And a reminder that is a fair concern: contact details are personal data. Before pasting a client list into a general-purpose AI tool, check where it is stored and whether you have a legal basis to do so under the GDPR.',
        ], 'contacts'],
        ['Calendars: a project is a series of dates', [
          'A calendar organises appointments, tasks and meetings, with reminders, recurring events, video calls and invitations that land in every attendee’s calendar on their own. In a visual identity job, the briefing is a meeting, each review round is an appointment and the final delivery is a task with a date.',
          'Two features change day-to-day work. Google Calendar lets you create an appointment schedule with a booking page from a personal account too, so the client picks a time without five emails back and forth. And Gemini in Gmail now suggests times when every guest is free right inside the email, although it needs a paid Workspace or Google AI plan.',
          'The practical tip: if your calendar fills itself, block your creative hours first. Otherwise it fills with meetings about the design and leaves no time to design.',
        ], 'calendar'],
        ['Media: the file communicates too', [
          'Video is still the category that moves the most Internet traffic, according to the 2025 report by AppLogic Networks (formerly Sandvine). For images, video and audio to look right they need codecs and the right format: JPEG for photography, PNG when there is transparency or precision matters, and newer formats such as WebP or AVIF, which compress better.',
          'The most important part for a designer is metadata. A file can carry its author, copyright and credit inside it, and Google Images reads those IPTC fields. One of them, digital source type, says whether the image was made with generative AI.',
          'This is no longer a technical detail. Since 2 August 2026, Article 50 of the EU AI Act applies: providers of image generators must mark what they produce in a machine-readable way, and anyone publishing deepfakes must disclose them. In June the Commission published a voluntary code of practice to help comply. On top of that, Google Merchant Center already requires AI-made product images to say so in their IPTC metadata, and Google’s “About this image” can show Content Credentials (C2PA), a kind of origin and edit-history label for the file.',
          'For a studio the consequence is concrete: when exporting, don’t strip the metadata. Fill in author and copyright and, if an image was made with AI, say so. The images in this post were generated with AI from my directions and state it in their metadata.',
        ], 'media'],
        ['What to check this week', [
          'Five quick checks: every active client record shows the stage and the person who approves; no client data sits in AI tools without knowing where it ends up; there is a booking page for client meetings; design hours are blocked in the calendar; and exported images keep author, copyright and, where relevant, the AI label.',
        ]],
        ['Conclusion', [
          'Contacts, calendars and media look like office tools, but in a creative studio they are the structure that holds the visual work up. With AI inside all three, being organised matters even more: a well-documented client, clear dates and properly signed files make the design arrive on time, look the way it should, be findable on the Internet and meet the new transparency rules.',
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
