// All visible copy and metadata, by language. Page templates contain no hard-coded text.
import { ARTICLES_LEGACY } from './articles.js';

export const LANGUAGES = ['en', 'es'];

export const PAGES = {
  home: { en: '/', es: '/es/' },
  resources: { en: '/resources/', es: '/es/resources/' },
  services: { en: '/services/', es: '/es/servicios/' },
  about: { en: '/about/', es: '/es/about/' },
};

export const ARCHIVE_PAGE = { en: '/archive/', es: '/es/archive/' };
export const CONTACT_PAGE = { en: '/contact/', es: '/es/contacto/' };

// URLs from earlier versions of the site.
export const LEGACY_REDIRECTS = {
  '/portfolio/': '/',
  '/es/portfolio/': '/es/',
  '/recursos/': '/resources/',
  '/recursos/brief-claro/': '/resources/',
  '/sobre-mi/': '/about/',
  // Set aside in December 2026: its folder stays as a draft (content/projects/remilgo).
  '/projects/remilgo/': '/',
  '/es/projects/remilgo/': '/es/',
  // Retired in December 2026: a type study set to a song by another author.
  '/projects/type-in-motion/': '/archive/',
  '/es/projects/type-in-motion/': '/es/archive/',
  ...ARTICLES_LEGACY,
};

export const resourcePath = (slug, lang) => `${lang === 'es' ? '/es' : ''}/resources/${slug}/`;

export const projectPath = (project, lang) => `${lang === 'es' ? '/es' : ''}/projects/${project.slug}/`;

export const languageOf = (path) => (path === '/es' || path.startsWith('/es/') ? 'es' : 'en');

export const ROLE = 'Visual Designer & Marketing';

export const CONTENT = {
  en: {
    locale: 'en_GB',
    skip: 'Skip to content',
    brandLabel: 'sirtraver — Home',
    mainNavLabel: 'Main navigation',
    languageLabel: 'Language',
    nav: { home: 'Portfolio', services: 'Services', articles: 'Blog', resources: 'Resources', about: 'About' },
    socialLabel: 'Social profiles',
    emailLabel: 'Email sirtraver',
    footerRole: `Javier Traver · ${ROLE}`,
    switchToThisLanguage: 'View this page in English',
    shareImageAlt: `Javier Traver (sirtraver), ${ROLE} in Madrid`,
    personCaption: `Javier Traver — ${ROLE} · Madrid`,
    trust: { label: 'At a glance', items: ['Freelance since 2017', 'Design degree (UCM)', 'Madrid', 'Spanish · English C1'] },
    categories: { 'Visual identity': 'Visual identity', 'Visual design': 'Visual design' },

    home: {
      title: `Javier Traver — ${ROLE} in Madrid | sirtraver`,
      description:
        `Brand identity, product images and spots by Javier Traver, ${ROLE} based in Madrid. Art direction and design for product brands.`,
      overline: `Javier Traver · ${ROLE}`,
      heading: 'Visual design & marketing.',
      lead: 'Brand identity, product images and spots to launch and advertise your brand.',
      workTitle: 'Selected work',
      workOrder: 'Identity · Packaging · Communication',
      gridLabel: 'Design projects',
      featured: 'Latest project',
      viewProject: 'View project',
      archive: 'See more projects',
      available: 'Available for studios, agencies and freelance projects.',
      indexTitle: 'All projects',
      galleryLabel: 'Featured projects',
      pause: 'Pause',
      resume: 'Play',
      goTo: 'Show',
      contactTitle: 'Room on your team, or a brand to launch?',
      contactText: 'Tell me what you need and by when. I reply within two working days.',
      listName: 'Graphic design projects by Javier Traver',
    },

    resources: {
      title: 'Design resources & templates | sirtraver',
      description:
        'Coming soon: Canva templates, Notion templates & design resources. Practical resources for better design and clearer work. Leave your email and I’ll let you know when they launch.',
      heading: 'Resources',
      lead: 'A library of design resources and digital templates.',
      libraryTitle: 'Resource library',
      libraryTypes: 'Canva · Notion · Design',
      breadcrumb: 'Resources',
      gridLabel: 'Gumroad products',
      listName: 'sirtraver digital resources',
      unavailable: 'The catalog is temporarily unavailable. Please try again shortly.',
      coverOf: 'Cover of',
      viewProduct: 'View resource',
      cardKind: 'Digital resource',
      buy: 'Get it on Gumroad ↗',
      backToResources: '← All resources',
      productNote: 'Payment and download are handled securely by Gumroad.',
      free: 'Free · €0',
      launch: {
        badge: 'IN THE MAKING',
        title: 'A small library, in the making.',
        text: 'I’m preparing design resources and templates. Leave your email if you’d like to hear when the first one is ready.',
        emailLabel: 'Email',
        placeholder: 'you@example.com',
        submit: 'Notify me at launch',
        upcoming: 'Coming soon',
        categories: ['Canva templates', 'Notion templates', 'Design resources'],
        consent: 'I’d like an email when the resources launch.',
        privacy: 'Your email will only be used for this notification. To have it removed, write to javier.traver.v@me.com.',
        saving: 'Saving…',
        success: 'You’re on the list. I’ll let you know when the resources launch.',
        confirm: 'Almost there: check your inbox and confirm your email.',
        confirmed: 'Email confirmed. You’re on the list.',
        limited: 'Too many attempts in a short time. Please try again later.',
        error: 'Could not save your subscription. Please try again or email me.',
      },
      // Brevo newsletter (static hosting): shown below the catalog, and its wording replaces the launch form's.
      newsletter: {
        badge: 'NEWSLETTER',
        title: 'Free resources in your inbox.',
        text: 'Prompts, mockups and templates from my projects. One email when there’s something new, no spam.',
        submit: 'Subscribe',
        consent: 'I’d like to receive emails with resources and news from sirtraver.',
        privacy: 'You’ll get an email to confirm your subscription, and every email has a link to unsubscribe. More in the',
        confirm: 'Almost there: check your inbox and confirm your email.',
        success: 'Almost there: check your inbox and confirm your email.',
      },
    },

    about: {
      "title": `About — Javier Traver | sirtraver`,
      "description": `${ROLE}, freelance since 2017 and a Design graduate from Universidad Complutense de Madrid. Currently studying an Advanced Vocational Qualification in Marketing & Advertising at UFV.`,
      "breadcrumb": "About",
      "overline": "About · Madrid",
      "portraitAlt": `Javier Traver (sirtraver), ${ROLE} in Madrid`,
      "role": ROLE,
      "location": "Madrid, Spain",
      "positionTitle": [
        "Identity, imagery and spots",
        "for product brands."
      ],
      "lead": `I’m Javier Traver, ${ROLE}, working freelance since 2017 and a Design graduate from Universidad Complutense de Madrid.`,
      "bio": "I design brand identities and carry them into product images and spots, ready to launch and advertise. My experience also includes product photography and visual content editing.",
      "currentStudy": "I’m currently studying an Advanced Vocational Qualification in Marketing & Advertising at UFV, expanding my understanding of brands, their audiences and how they communicate.",
      "experience": "Professional experience",
      "currentEducation": "CURRENT EDUCATION",
      "cvLink": "View Resume",
      "education": "Education",
      "skills": "Also",
      "method": {
        "heading": "How I work",
        "link": "See services",
        "lead": "One line from the logo to the spot, so the brand looks the same wherever it appears.",
        "steps": [
          ["Identity", "Logo, colour and type: the base everything else is built on."],
          ["Product", "Packaging and labels that keep the brand recognisable in every format."],
          ["Campaign", "Product images, social posts and posters, ready to launch."],
          ["Motion", "Spots and animated pieces that carry the identity into video."]
        ]
      },
      "tools": "Tools",
      "languages": "Languages",
      "clients": "CLIENTS",
      "testimonials": "WHAT CLIENTS SAY"
    },

    project: {
      back: '← All projects',
      story: 'Concept & applications',
      zoomHint: 'Select an image to explore the details.',
      zoomImage: (name, index) => `Enlarge ${name}, image ${index}`,
      conceptual: 'Concept project',
      original: 'View on Behance ↗',
      intro: (category, year) =>
        `${category} project by Javier Traver, ${ROLE} based in Madrid, ${year}.`,
      description: (title, category, count, year) =>
        `${title}: ${category.toLowerCase()} project by Javier Traver, ${ROLE} based in Madrid. ${count} images, ${year}.`,
      imageAlt: (title, index, total) => `${title} — image ${index} of ${total}, by Javier Traver`,
      pagerLabel: 'More projects',
      client: 'Client',
      discipline: 'Discipline',
      year: 'Year',
      role: 'Role',
      deliverables: 'Deliverables',
      resultTitle: 'Result',
      tools: 'Tools',
      palette: 'Colour palette',
      designTitle: 'Design language',
      paletteShare: (share) => `${share}% of use`,
      previous: '← Previous',
      next: 'Next',
      credits: 'Credits',
      logo: 'logo',
      identity: 'Identity',
      applications: 'Applications',
      campaign: 'Campaign',
      series: 'The series',
      sheet: 'Project details',
      kind: 'Type',
      typefaces: 'Typefaces',
      simulated: 'The photographic scenes are simulations.',
      reelSound: 'Play with sound',
      reelMute: 'Mute',
      reelPlay: 'Play',
      reelPause: 'Pause',
    },


    services: {
      title: `Services — brand identity, packaging and campaigns | sirtraver`,
      description: `Three ways to work with Javier Traver, ${ROLE} in Madrid: brand identity, packaging and product images, and campaigns with spots. No fixed packs: every proposal is built from your brief.`,
      heading: 'Services',
      lead: 'Three ways to work together, from the logo to the spot. Each proposal is built from your brief.',
      labels: { who: 'For', problem: 'What it solves', deliverables: 'Usual deliverables', examples: 'Examples' },
      offers: [
        {
          name: 'Brand identity',
          who: 'New brands, or brands that are changing before a launch.',
          problem: 'Every piece is improvised and the brand looks different in each place.',
          deliverables: ['Logo and its versions', 'Colour palette and typefaces', 'Graphic system: patterns, stamps, rules', 'Usage guide'],
          examples: ['kudake', 'colorsplash', 'olmedo-clasico'],
        },
        {
          name: 'Packaging and product',
          who: 'Brands with a product or a range to launch.',
          problem: 'The products don’t read as one family, on the shelf or in the online shop.',
          deliverables: ['Labels and packaging', 'Variants of the range', 'Packshots for the online shop', 'Product and lifestyle photography'],
          examples: ['brasa', 'oye'],
        },
        {
          name: 'Campaign and spots',
          who: 'Brands launching or advertising a product.',
          problem: 'They need pieces ready to publish that keep the same identity in every format.',
          deliverables: ['Key visual', 'Adaptations for social media (1:1, 4:5, 9:16, 16:9)', 'Posters', 'Short spots in 9:16 and 16:9'],
          examples: ['solfa', 'brasa', 'oye'],
        },
      ],
      processTitle: 'How it works',
      process: [
        ['Brief', 'You tell me about the brand, the product and what you need. The brief on the Contact page takes a minute.'],
        ['Proposal', 'I reply with a proposal: scope, deliverables, timeline and terms. Work begins once you accept it.'],
        ['Production', 'I share progress at the agreed points so you can review it before the final pieces.'],
        ['Delivery', 'You receive the final files in the agreed formats, ready to use.'],
      ],
      cta: 'Tell me about your project',
      ctaNote: 'Budgets depend on scope: tell me what you need and I’ll send you a proposal.',
    },

    archive: {
      title: 'Earlier projects | sirtraver',
      heading: 'Earlier projects',
      description: 'Earlier visual design projects by Javier Traver.',
    },

    contact: {
      title: 'Have a project in mind?',
      text: 'Tell me about your brand and what it needs.',
      email: 'Write to me',
    },

    contactPage: {
      title: 'Contact | sirtraver',
      description: 'Contact Javier Traver about campaign visuals, AI product images, a spot or a brand identity project.',
      heading: 'Let’s talk about your project',
      lead: 'Tell me about your brand and what it needs.',
      jobs: 'Hiring for a studio, an agency or an in-house team? Skip the brief and email me directly.',
      altEmail: 'Prefer email? Write to',
      name: 'Name',
      email: 'Email',
      type: 'Project type',
      types: { identity: 'Brand identity', rebranding: 'Rebranding', campaigns: 'Communication & campaigns', other: 'Something else' },
      message: 'Message',
      messageHint: 'What is the brand, what do you need and for when?',
      submit: 'Send message',
      privacy: 'Your details will only be used to answer your message.',
      sending: 'Sending…',
      success: 'Thank you, your message has been sent.',
      error: 'The message could not be sent. Please try again or write to me by email.',
      limited: 'Too many messages in a short time. Please try again later or write to me by email.',
    },

    notFound: {
      title: 'Page not found | sirtraver',
      text: 'This page doesn’t exist or has moved. The projects are still here.',
      back: 'See the projects',
    },
  },

  es: {
    locale: 'es_ES',
    skip: 'Saltar al contenido',
    brandLabel: 'sirtraver — Inicio',
    mainNavLabel: 'Navegación principal',
    languageLabel: 'Idioma',
    nav: { home: 'Proyectos', services: 'Servicios', articles: 'Blog', resources: 'Recursos', about: 'Sobre mí' },
    socialLabel: 'Perfiles sociales',
    emailLabel: 'Enviar un email a sirtraver',
    footerRole: `Javier Traver · ${ROLE}`,
    switchToThisLanguage: 'Ver esta página en español',
    shareImageAlt: `Javier Traver (sirtraver), ${ROLE} en Madrid`,
    personCaption: `Javier Traver — ${ROLE} · Madrid`,
    trust: { label: 'En pocas palabras', items: ['Freelance desde 2017', 'Grado en Diseño (UCM)', 'Madrid', 'Español · Inglés C1'] },
    categories: { 'Visual identity': 'Identidad visual', 'Visual design': 'Diseño visual' },

    home: {
      title: `Javier Traver — ${ROLE} en Madrid | sirtraver`,
      description:
        `Identidad de marca, imágenes de producto y spots de Javier Traver, ${ROLE} en Madrid. Dirección de arte y diseño para marcas de producto.`,
      overline: `Javier Traver · ${ROLE}`,
      heading: 'Diseño visual y marketing.',
      lead: 'Identidad de marca, imágenes de producto y spots para lanzar y anunciar tu marca.',
      workTitle: 'Proyectos seleccionados',
      workOrder: 'Identidad · Packaging · Comunicación',
      gridLabel: 'Proyectos de diseño',
      featured: 'Último proyecto',
      viewProject: 'Ver proyecto',
      archive: 'Ver más proyectos',
      available: 'Disponible para estudios, agencias y proyectos freelance.',
      indexTitle: 'Todos los proyectos',
      galleryLabel: 'Proyectos destacados',
      pause: 'Pausar',
      resume: 'Reproducir',
      goTo: 'Ver',
      contactTitle: '¿Un hueco en el equipo o una marca por lanzar?',
      contactText: 'Cuéntame qué necesitas y para cuándo. Respondo en un máximo de dos días laborables.',
      listName: 'Proyectos de diseño gráfico de Javier Traver',
    },

    resources: {
      title: 'Recursos y plantillas de diseño | sirtraver',
      description:
        'Próximamente: plantillas de Canva, Notion y recursos de diseño. Recursos prácticos para diseñar mejor y trabajar con más claridad. Deja tu email y te avisaré cuando estén disponibles.',
      heading: 'Recursos',
      lead: 'Una biblioteca de recursos de diseño y plantillas digitales.',
      libraryTitle: 'Biblioteca de recursos',
      libraryTypes: 'Canva · Notion · Diseño',
      breadcrumb: 'Recursos',
      gridLabel: 'Productos de Gumroad',
      listName: 'Recursos digitales de sirtraver',
      unavailable: 'El catálogo no está disponible temporalmente. Inténtalo de nuevo en unos instantes.',
      coverOf: 'Portada de',
      viewProduct: 'Ver recurso',
      cardKind: 'Recurso digital',
      buy: 'Conseguirlo en Gumroad ↗',
      backToResources: '← Todos los recursos',
      productNote: 'El pago y la descarga se gestionan de forma segura en Gumroad.',
      free: 'Gratis · 0 €',
      launch: {
        badge: 'EN PREPARACIÓN',
        title: 'Una biblioteca en preparación.',
        text: 'Estoy preparando recursos de diseño y plantillas. Si quieres saber cuándo esté listo el primero, déjame tu email.',
        emailLabel: 'Email',
        placeholder: 'you@example.com',
        submit: 'Avisarme del lanzamiento',
        upcoming: 'Próximamente',
        categories: ['Plantillas de Canva', 'Plantillas de Notion', 'Recursos de diseño'],
        consent: 'Quiero recibir un email cuando se publiquen los recursos.',
        privacy: 'Tu email se usará solo para este aviso. Puedes pedir su eliminación escribiendo a javier.traver.v@me.com.',
        saving: 'Guardando…',
        success: 'Ya estás en la lista. Te avisaré cuando estén disponibles.',
        confirm: 'Casi listo: revisa tu correo y confirma tu email.',
        confirmed: 'Email confirmado. Ya estás en la lista.',
        limited: 'Demasiados intentos en poco tiempo. Inténtalo más tarde.',
        error: 'No se ha podido guardar. Inténtalo de nuevo o escríbeme por email.',
      },
      // Newsletter de Brevo (hosting estático): debajo del catálogo; su texto sustituye al del aviso de lanzamiento.
      newsletter: {
        badge: 'NEWSLETTER',
        title: 'Recursos gratis en tu correo.',
        text: 'Prompts, mockups y plantillas de mis proyectos. Un email cuando haya algo nuevo, sin spam.',
        submit: 'Suscribirme',
        consent: 'Quiero recibir emails con recursos y novedades de sirtraver.',
        privacy: 'Recibirás un email para confirmar la suscripción, y cada email incluye un enlace para darte de baja. Más información en',
        confirm: 'Casi listo: revisa tu correo y confirma tu email.',
        success: 'Casi listo: revisa tu correo y confirma tu email.',
      },
    },

    about: {
      "title": `Sobre mí — Javier Traver | sirtraver`,
      "description": `${ROLE}, freelance desde 2017 y graduado en Diseño por la Universidad Complutense de Madrid. Actualmente estudio el Grado Superior en Marketing y Publicidad en la UFV.`,
      "breadcrumb": "Sobre mí",
      "overline": "Sobre mí · Madrid",
      "portraitAlt": `Javier Traver (sirtraver), ${ROLE} en Madrid`,
      "role": ROLE,
      "location": "Madrid, España",
      "positionTitle": [
        "Identidad, imagen y spots",
        "para marcas de producto."
      ],
      "lead": `Soy Javier Traver, ${ROLE}, freelance desde 2017 y graduado en Diseño por la Universidad Complutense de Madrid.`,
      "bio": "Diseño identidades de marca y las llevo a imágenes y spots de producto, listos para lanzar y anunciar. Mi experiencia también abarca la fotografía de producto y la edición de contenidos visuales.",
      "currentStudy": "Actualmente estudio el Grado Superior en Marketing y Publicidad en la UFV. Una formación que amplía mi perspectiva sobre las marcas, sus públicos y cómo comunicar.",
      "experience": "Experiencia profesional",
      "currentEducation": "FORMACIÓN ACTUAL",
      "cvLink": "Ver CV",
      "education": "Formación",
      "skills": "También",
      "method": {
        "heading": "Cómo trabajo",
        "link": "Ver servicios",
        "lead": "Una sola línea del logotipo al spot, para que la marca se vea igual dondequiera que aparezca.",
        "steps": [
          ["Identidad", "Logotipo, color y tipografía: la base sobre la que se construye todo."],
          ["Producto", "Packaging y etiquetas que mantienen la marca reconocible en cada formato."],
          ["Campaña", "Imágenes de producto, piezas para redes y carteles, listos para lanzar."],
          ["Motion", "Spots y piezas animadas que llevan la identidad al vídeo."]
        ]
      },
      "tools": "Herramientas",
      "languages": "Idiomas",
      "clients": "CLIENTES",
      "testimonials": "LO QUE DICEN LOS CLIENTES"
    },

    project: {
      back: '← Todos los proyectos',
      story: 'Concepto y aplicaciones',
      zoomHint: 'Pulsa una imagen para explorar los detalles.',
      zoomImage: (name, index) => `Ampliar ${name}, imagen ${index}`,
      conceptual: 'Proyecto conceptual',
      original: 'Ver en Behance ↗',
      intro: (category, year) =>
        `Proyecto de ${category.toLowerCase()} de Javier Traver, ${ROLE} en Madrid, ${year}.`,
      description: (title, category, count, year) =>
        `${title}: proyecto de ${category.toLowerCase()} de Javier Traver, ${ROLE} en Madrid. ${count} imágenes, ${year}.`,
      imageAlt: (title, index, total) => `${title} — imagen ${index} de ${total}, de Javier Traver`,
      pagerLabel: 'Más proyectos',
      client: 'Cliente',
      discipline: 'Disciplina',
      year: 'Año',
      role: 'Rol',
      deliverables: 'Entregables',
      resultTitle: 'Resultado',
      tools: 'Herramientas',
      palette: 'Paleta de color',
      designTitle: 'Diseño formal',
      paletteShare: (share) => `${share} % de uso`,
      previous: '← Anterior',
      next: 'Siguiente',
      credits: 'Créditos',
      logo: 'logotipo',
      identity: 'Identidad',
      applications: 'Aplicaciones',
      campaign: 'Campaña',
      series: 'La serie',
      sheet: 'Ficha técnica',
      kind: 'Tipo',
      typefaces: 'Tipografía',
      simulated: 'Las escenas fotográficas son simulaciones.',
      reelSound: 'Ver con sonido',
      reelMute: 'Silenciar',
      reelPlay: 'Reproducir',
      reelPause: 'Pausar',
    },


    services: {
      title: `Servicios — identidad de marca, packaging y campañas | sirtraver`,
      description: `Tres formas de trabajar con Javier Traver, ${ROLE} en Madrid: identidad de marca, packaging e imágenes de producto, y campañas con spots. Sin packs cerrados: cada propuesta parte de tu brief.`,
      heading: 'Servicios',
      lead: 'Tres formas de trabajar juntos, del logotipo al spot. Cada propuesta parte de tu brief.',
      labels: { who: 'Para', problem: 'Qué resuelve', deliverables: 'Entregables habituales', examples: 'Ejemplos' },
      offers: [
        {
          name: 'Identidad de marca',
          who: 'Marcas nuevas, o marcas que cambian antes de un lanzamiento.',
          problem: 'Cada pieza se improvisa y la marca se ve distinta en cada sitio.',
          deliverables: ['Logotipo y sus versiones', 'Paleta de color y tipografías', 'Sistema gráfico: patrones, sellos, reglas', 'Guía de uso'],
          examples: ['kudake', 'colorsplash', 'olmedo-clasico'],
        },
        {
          name: 'Packaging y producto',
          who: 'Marcas con un producto o una gama que lanzar.',
          problem: 'Los productos no se reconocen como familia, ni en el lineal ni en la tienda online.',
          deliverables: ['Etiquetas y packaging', 'Variantes de la gama', 'Packshots para tienda online', 'Fotografía de producto y lifestyle'],
          examples: ['brasa', 'oye'],
        },
        {
          name: 'Campaña y spots',
          who: 'Marcas que lanzan o anuncian un producto.',
          problem: 'Necesitan piezas listas para publicar que mantengan la misma identidad en cada formato.',
          deliverables: ['Key visual', 'Adaptaciones para redes (1:1, 4:5, 9:16, 16:9)', 'Cartelería', 'Spots breves en 9:16 y 16:9'],
          examples: ['solfa', 'brasa', 'oye'],
        },
      ],
      processTitle: 'Cómo trabajo',
      process: [
        ['Brief', 'Me cuentas la marca, el producto y lo que necesitas. El brief de la página de Contacto se prepara en un minuto.'],
        ['Propuesta', 'Te respondo con una propuesta: alcance, entregables, plazos y condiciones. El trabajo empieza cuando la aceptas.'],
        ['Producción', 'Te enseño avances en los puntos acordados para que los revises antes de las piezas finales.'],
        ['Entrega', 'Recibes los archivos finales en los formatos acordados, listos para usar.'],
      ],
      cta: 'Cuéntame tu proyecto',
      ctaNote: 'El presupuesto depende del alcance: cuéntame qué necesitas y te envío una propuesta.',
    },

    archive: {
      title: 'Proyectos anteriores | sirtraver',
      heading: 'Proyectos anteriores',
      description: 'Proyectos de diseño visual anteriores de Javier Traver.',
    },

    contact: {
      title: '¿Tienes un proyecto en mente?',
      text: 'Cuéntame sobre tu marca y lo que necesita.',
      email: 'Escríbeme',
    },

    contactPage: {
      title: 'Contacto | sirtraver',
      description: 'Contacta con Javier Traver para visuales de campaña, imágenes de producto con IA, un spot o un proyecto de identidad de marca.',
      heading: 'Hablemos de tu proyecto',
      lead: 'Cuéntame sobre tu marca y lo que necesita.',
      jobs: '¿Es para un puesto en un estudio, una agencia o un equipo interno? Sáltate el brief y escríbeme directamente.',
      altEmail: '¿Prefieres el email? Escribe a',
      name: 'Nombre',
      email: 'Email',
      type: 'Tipo de proyecto',
      types: { identity: 'Identidad de marca', rebranding: 'Rebranding', campaigns: 'Comunicación y campañas', other: 'Otro' },
      message: 'Mensaje',
      messageHint: '¿Qué marca es, qué necesitas y para cuándo?',
      submit: 'Enviar mensaje',
      privacy: 'Tus datos solo se usarán para responder a tu mensaje.',
      sending: 'Enviando…',
      success: 'Gracias, tu mensaje se ha enviado.',
      error: 'No se ha podido enviar el mensaje. Inténtalo de nuevo o escríbeme por email.',
      limited: 'Demasiados mensajes en poco tiempo. Inténtalo más tarde o escríbeme por email.',
    },

    notFound: {
      title: 'Página no encontrada | sirtraver',
      text: 'Esta página no existe o ha cambiado de sitio. Los proyectos siguen aquí.',
      back: 'Ver los proyectos',
    },
  },
};

// Display name in the page language.
export const projectName = (project, lang) => (lang === 'es' && project.nameEs) || project.name;

export const projectYear = (project) => project.year;

/** Cover media entry of a project. */
export const projectCover = (project) => project.cover;
