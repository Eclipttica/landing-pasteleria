export type IconName =
  | "book"
  | "box"
  | "cake"
  | "calculator"
  | "camera"
  | "chef"
  | "cookie"
  | "droplets"
  | "flame"
  | "heart"
  | "mail"
  | "monitor"
  | "palette"
  | "play"
  | "sparkles"
  | "store"
  | "thermometer"
  | "timer"
  | "trending"
  | "users";

export const reasons: {
  title: string;
  text: string;
  icon: IconName;
  featured?: boolean;
  badge?: string;
}[] = [
  {
    title: "Aprendes la técnica",
    text: "No solo copias una receta: entiendes medidas, temperaturas y tiempos para que todo salga igual de rico.",
    icon: "chef",
  },
  {
    title: "Resultados consistentes",
    text: "Dejas de improvisar. Cada batido, crema y horneado sigue un paso claro que puedes repetir.",
    icon: "thermometer",
  },
  {
    title: "Tortas para cada celebración",
    text: "Cumpleaños, aniversarios o un gusto en casa: aprendes recetas que se adaptan a cualquier ocasión.",
    icon: "cake",
  },
  {
    title: "También es un negocio",
    text: "Calculas costos, presentas tus postres y puedes empezar a vender por encargo desde tu cocina.",
    icon: "store",
    featured: true,
    badge: "EXTRA · EMPRENDE",
  },
];

export const audienceFit = [
  "Sientes frustración cuando sigues recetas sueltas y una torta sube, pero la siguiente queda seca o hundida.",
  "Quieres aprender desde cero, con explicaciones claras y sin necesitar un horno ni batidora profesional.",
  "Te gustaría hornear tortas y postres memorables para cumpleaños, reuniones familiares o celebraciones especiales.",
  "Buscas entender medidas, temperaturas y cremas estables para dejar de improvisar en la cocina.",
  "Quieres la opción real de calcular costos, presentar bien tus postres y empezar a vender por encargo desde casa.",
];

export const notFor = [
  "No es un curso teórico lleno de tecnicismos ni requiere estudios previos de cocina.",
  "No son videos sueltos sin orden: es una ruta progresiva paso a paso.",
  "No te exige comprar equipo industrial: todo se hace con utensilios básicos de casa.",
];

export const methodSteps: { number: string; title: string; text: string }[] = [
  {
    number: "01",
    title: "Bases, medidas y mise en place",
    text: "Ordenas ingredientes, equivalencias y utensilios antes de encender el horno para eliminar los errores más comunes desde el primer intento.",
  },
  {
    number: "02",
    title: "Batidos, horneado y cremas estables",
    text: "Dominas el punto exacto de cada batido, la temperatura correcta y rellenos parejos (ganache, chantilly, buttercream y frutas).",
  },
  {
    number: "03",
    title: "Decoración, celebraciones y venta",
    text: "Cierras con acabados limpios, porciones, empaque y cálculo de costos para disfrutar en familia o empezar a recibir encargos.",
  },
];

export const modules: { title: string; text: string; items: string[] }[] = [
  {
    title: "Bases y mise en place",
    text: "Empiezas por lo esencial: ingredientes, herramientas y orden antes de encender el horno.",
    items: [
      "Ingredientes y equivalencias",
      "Utensilios que sí necesitas",
      "Cómo organizar tu estación de trabajo",
    ],
  },
  {
    title: "Batidos y horneado",
    text: "La diferencia entre una torta seca y una esponjosa está en el batido y el horno.",
    items: [
      "Tipos de batido y punto exacto",
      "Temperatura y tiempos de horneado",
      "Cómo saber si la torta está lista",
    ],
  },
  {
    title: "Cremas y rellenos",
    text: "El corazón de cada postre: cremas estables, con sabor y textura pareja.",
    items: [
      "Ganache de chocolate",
      "Crema chantilly y buttercream",
      "Rellenos de fruta y cheesecake",
    ],
  },
  {
    title: "Coberturas y decoración",
    text: "Acabados limpios y presentaciones que se ven tan bien como saben.",
    items: [
      "Alisado y manejo del frosting",
      "Mangueado y detalles simples",
      "Decoración con fruta y chocolate",
    ],
  },
  {
    title: "Tortas por celebración y venta",
    text: "Cierras con proyectos completos y las bases para vender tus postres por encargo.",
    items: [
      "Tortas de cumpleaños y aniversarios",
      "Porciones, empaque y transporte",
      "Costos, precios y encargos",
    ],
  },
];

export const recipes = [
  "Torta de chocolate",
  "Cheesecake de fresa",
  "Cookies rellenas",
  "Cupcakes",
  "Torta de vainilla",
  "Brownies",
  "Pie de limón",
  "Torta de zanahoria",
  "Alfajores",
  "Muffins",
  "Postres en vaso",
  "Galletas decoradas",
];

export const bonuses: {
  title: string;
  text: string;
  icon: IconName;
  wide?: boolean;
  highlight?: boolean;
}[] = [
  {
    title: "Recetario de cabecera",
    text: "Un recetario digital con las preparaciones base del taller para consultar cuando quieras.",
    icon: "book",
    wide: true,
  },
  {
    title: "Tabla de medidas y conversiones",
    text: "Gramos, tazas y cucharadas equivalentes para no fallar con las cantidades.",
    icon: "calculator",
  },
  {
    title: "Guía de temperaturas",
    text: "Horno, refrigeración y punto de las cremas en una sola tabla.",
    icon: "thermometer",
  },
  {
    title: "Conservación y empaque",
    text: "Cómo guardar cada postre para que llegue fresco y bien presentado.",
    icon: "box",
  },
  {
    title: "Fotografía de postres",
    text: "Luz, ángulos y composición para fotografiar tus tortas con el celular.",
    icon: "camera",
  },
  {
    title: "Calculadora de costos",
    text: "Suma ingredientes, tiempo y margen para poner precios con seguridad.",
    icon: "cake",
  },
  {
    title: "Proveedores confiables",
    text: "Una lista de insumos y proveedores para comprar mejor.",
    icon: "store",
  },
  {
    title: "Comunidad de alumnas",
    text: "Un espacio privado para compartir tus horneados, resolver dudas y recibir retroalimentación.",
    icon: "users",
    wide: true,
    highlight: true,
  },
];

export const access: { title: string; text: string; icon: IconName }[] = [
  {
    title: "Llega a tu correo",
    text: "Después de confirmar la inscripción, recibes el acceso al taller por email.",
    icon: "mail",
  },
  {
    title: "A tu ritmo, 24/7",
    text: "Mira las clases cuando quieras, las veces que necesites.",
    icon: "play",
  },
  {
    title: "Acceso de por vida",
    text: "El contenido queda disponible sin fecha de caducidad.",
    icon: "heart",
  },
  {
    title: "En tus dispositivos",
    text: "Celular, tablet, computador y Smart TV.",
    icon: "monitor",
  },
];

export const faqs = [
  {
    question: "¿Cómo accederé al taller?",
    answer:
      "Después de confirmar la inscripción, recibirás el acceso al correo electrónico que registres. Desde ahí puedes entrar al contenido las 24 horas del día.",
  },
  {
    question: "¿Tengo garantía?",
    answer:
      "Sí. Tienes 7 días desde la compra para probar el taller. Si consideras que no cumple o no supera tus expectativas, puedes solicitar la devolución del dinero dentro de ese período.",
  },
  {
    question: "¿Puedo participar si nunca he horneado?",
    answer:
      "Sí. El taller empieza desde los fundamentos básicos: ingredientes, herramientas, batidos y horneado. No necesitas experiencia previa para comenzar.",
  },
  {
    question: "¿Qué necesito para las clases?",
    answer:
      "Un horno, utensilios básicos de cocina e ingredientes que consigues en cualquier supermercado. En la primera clase encontrarás la lista completa.",
  },
  {
    question: "¿Cuánto tiempo tendré acceso?",
    answer:
      "El acceso es de por vida. Puedes ver el contenido las 24 horas del día, los 7 días de la semana, a tu ritmo.",
  },
  {
    question: "¿Puedo verlo desde el celular?",
    answer:
      "Sí. El taller se puede ver desde celular, tablet, computador, Smart TV y otros dispositivos compatibles.",
  },
  {
    question: "¿Cuál es el precio en mi moneda?",
    answer:
      "Te compartimos el precio y el enlace de pago por WhatsApp, en la moneda correspondiente a tu país.",
  },
  {
    question: "¿Cómo se resuelven mis dudas?",
    answer:
      "Con el acceso a la comunidad de alumnas, donde puedes compartir avances, hacer preguntas y recibir retroalimentación del equipo del taller.",
  },
];

export const courseShowcase = {
  image: "/images/course/curso-reposteria-dulce-inspiracion.webp",
  alt: "Presentación del curso online de repostería Dulce Inspiración con clases en video, guía de recetas paso a paso, módulos en celular y certificado de finalización",
  badge: "Incluye taller + 8 bonos",
  caption:
    "Videos en alta calidad, guía de recetas descargable, acceso de por vida y certificado.",
};

export const testimonials = [
  {
    id: "testimonio-primera-torta",
    src: "/videos/testimonio-horizontal.mp4",
    poster: "/images/testimonials/testimonio-poster-horizontal.webp",
    duration: "0:31",
    title: "Su primera torta en casa",
    alt: "Alumna del taller junto a sus tortas de fresa y chocolate recién horneadas",
  },
];
