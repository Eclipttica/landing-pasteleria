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
    title: "Método sin improvisar",
    text: "Dejas atrás las recetas sueltas de internet: entiendes medidas, temperaturas y tiempos exactos desde la primera clase.",
    icon: "chef",
  },
  {
    title: "Resultados que se repiten",
    text: "Cada bizcocho, relleno y cobertura sigue un paso claro para que no pierdas ingredientes ni tiempo en la cocina.",
    icon: "thermometer",
  },
  {
    title: "Sin local ni equipo caro",
    text: "Empiezas en tu propia cocina, con tu horno de casa y utensilios básicos que ya tienes a la mano.",
    icon: "cake",
  },
  {
    title: "Ingresos desde tu casa",
    text: "Aprendes a calcular costos, poner precios rentables y ofrecer tortas por encargo para generar tus propios ingresos.",
    icon: "store",
    featured: true,
    badge: "EXTRA · EMPRENDE",
  },
];

export const audienceFit = [
  "Estás sin trabajo o cansada de que el dinero no alcance a fin de mes y buscas una habilidad real para generar ingresos desde casa.",
  "Dependes de un solo sueldo en casa y quieres aportar económicamente sin descuidar a tu familia ni cumplir horarios rígidos.",
  "Te frustra probar tutoriales sueltos donde pierdes ingredientes porque una torta sube y la siguiente queda seca o hundida.",
  "Sientes miedo de endeudarte alquilando un local o comprando maquinaria costosa antes de saber si podrás vender.",
  "Quieres empezar desde cero con un método guiado que te enseñe a hornear, decorar, costear y recibir tus primeros encargos.",
];

export const notFor = [
  "No es un curso teórico lleno de tecnicismos ni requiere estudios previos de cocina.",
  "No son videos sueltos sin orden: es una ruta progresiva paso a paso de cero a venta.",
  "No te exige comprar horno industrial ni alquilar un local: todo se hace desde tu cocina.",
];

export const methodSteps: { number: string; title: string; text: string }[] = [
  {
    number: "01",
    title: "Bases, medidas y cero desperdicio",
    text: "Ordenas ingredientes, equivalencias y utensilios antes de encender el horno para eliminar los errores que arruinan las tortas desde el primer intento.",
  },
  {
    number: "02",
    title: "Batidos, horneado y cremas estables",
    text: "Dominas el punto exacto de cada batido, la temperatura correcta y rellenos firmes (ganache, chantilly, buttercream y frutas) que resisten el traslado.",
  },
  {
    number: "03",
    title: "Decoración, costos y primeros encargos",
    text: "Cierras con acabados limpios, empaque seguro y cálculo real de precios para empezar a recibir pedidos de cumpleaños y celebraciones.",
  },
];

export const modules: { title: string; text: string; items: string[] }[] = [
  {
    title: "Bases y mise en place",
    text: "Empiezas por lo esencial: ingredientes, equivalencias y orden antes de encender el horno.",
    items: [
      "Ingredientes y equivalencias exactas",
      "Utensilios básicos que sí necesitas",
      "Cómo organizar tu estación en casa",
    ],
  },
  {
    title: "Batidos y horneado perfecto",
    text: "La diferencia entre una torta seca y una esponjosa que enamora está en el batido y el horno.",
    items: [
      "Tipos de batido y punto exacto",
      "Temperatura y tiempos por molde",
      "Cómo evitar que se hunda o reseque",
    ],
  },
  {
    title: "Cremas y rellenos estables",
    text: "El corazón de cada torta: cremas con sabor equilibrado y textura firme para vender sin sustos.",
    items: [
      "Ganache de chocolate brillante",
      "Crema chantilly y buttercream firme",
      "Rellenos de fruta y cheesecake",
    ],
  },
  {
    title: "Coberturas y decoración limpia",
    text: "Acabados prolijos y presentaciones que justifican un buen precio desde el primer vistazo.",
    items: [
      "Alisado y manejo del frosting",
      "Mangueado y detalles elegantes",
      "Decoración con fruta y chocolate",
    ],
  },
  {
    title: "Tortas por celebración y venta",
    text: "Cierras con proyectos completos y la fórmula clara para cotizar y entregar tus pedidos.",
    items: [
      "Tortas de cumpleaños y aniversarios",
      "Porciones, empaque y transporte seguro",
      "Costos, precios y gestión de encargos",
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
  highlight?: boolean;
}[] = [
  {
    title: "Recetario de cabecera",
    text: "Un recetario digital con las preparaciones base del taller para consultar siempre que hornees.",
    icon: "book",
  },
  {
    title: "Tabla de medidas y conversiones",
    text: "Gramos, tazas y cucharadas equivalentes para no desperdiciar ingredientes ni fallar cantidades.",
    icon: "calculator",
  },
  {
    title: "Guía de temperaturas",
    text: "Horno, refrigeración y punto de las cremas resumidos en una sola tabla práctica.",
    icon: "thermometer",
  },
  {
    title: "Conservación y empaque",
    text: "Cómo guardar y empacar cada pedido para que llegue fresco, firme y bien presentado.",
    icon: "box",
  },
  {
    title: "Fotografía de postres",
    text: "Luz, ángulos y encuadres con tu celular para que tus tortas provoquen encargos por WhatsApp.",
    icon: "camera",
  },
  {
    title: "Calculadora de costos",
    text: "Suma ingredientes, empaque, tiempo y margen para cobrar lo justo sin regalar tu trabajo.",
    icon: "cake",
  },
  {
    title: "Proveedores confiables",
    text: "Lista práctica de insumos y criterios de compra para bajar costos sin bajar calidad.",
    icon: "store",
  },
  {
    title: "Comunidad de alumnas",
    text: "Espacio privado para mostrar tus avances, resolver dudas rápidas y recibir retroalimentación.",
    icon: "users",
    highlight: true,
  },
];

export const access: { title: string; text: string; icon: IconName }[] = [
  {
    title: "Llega a tu correo",
    text: "Después de confirmar la inscripción, recibes el acceso al taller de inmediato por email.",
    icon: "mail",
  },
  {
    title: "A tu ritmo, 24/7",
    text: "Mira las clases cuando quieras, pausa y repite cada técnica las veces que necesites.",
    icon: "play",
  },
  {
    title: "Acceso de por vida",
    text: "El contenido y los 8 bonos quedan disponibles para siempre, sin mensualidades.",
    icon: "heart",
  },
  {
    title: "En tus dispositivos",
    text: "Celular, tablet, computador y Smart TV para llevar las clases directo a tu cocina.",
    icon: "monitor",
  },
];

export const writtenTestimonials: {
  name: string;
  location: string;
  tag: string;
  before: string;
  process: string;
  after: string;
}[] = [
  {
    name: "Carolina M.",
    location: "Bogotá",
    tag: "Recuperó su inversión en 2 semanas",
    before:
      "Llevaba meses sin trabajo fijo y cada vez que intentaba hornear con videos gratis la torta se hundía y perdía el dinero de los ingredientes.",
    process:
      "Con el módulo de batidos y la tabla de medidas entendí por fin mi horno de casa y dejé de adivinar.",
    after:
      "Subí fotos de mi primera torta de chocolate al estado de WhatsApp, me pidieron 4 encargos esa misma semana y recuperé la inscripción.",
  },
  {
    name: "Andrea R.",
    location: "Medellín",
    tag: "Pedidos cada fin de semana",
    before:
      "Dependíamos de un solo sueldo y me daba terror endeudarme con un local o batidoras caras para emprender.",
    process:
      "Seguí el paso a paso de cremas estables y usé la calculadora de costos del bono para no regalar mi trabajo.",
    after:
      "Hoy horneo cupcakes y tortas de cumpleaños desde mi cocina los viernes y sábados, aportando a casa sin descuidar a mis hijos.",
  },
  {
    name: "Valeria G.",
    location: "Lima",
    tag: "De cero a tortas por encargo",
    before:
      "Nunca había horneado ni un bizcocho y pensaba que la repostería bonita era solo para chefs profesionales.",
    process:
      "Las clases cortas y la comunidad me quitaron el miedo; repetía cada técnica mientras batía en la mesa.",
    after:
      "Hice la torta de cumpleaños de mi sobrina, les encantó a todos y de esa fiesta salieron mis primeros 3 clientes fijos.",
  },
];

export const whatsappProofs = [
  {
    image:
      "/images/testimonials/whatsapp/WhatsApp Image 2026-10-23 at 12.41.53 PM.jpeg",
    alt: "Captura de mensaje de alumna compartiendo resultados de sus tortas en el taller",
    caption: "Avances reales compartidos por alumnas en la comunidad",
  },
  {
    image:
      "/images/testimonials/whatsapp/WhatsApp Image 2026-10-23 at 12.41.54 PM.jpeg",
    alt: "Captura de WhatsApp de alumna celebrando sus primeros encargos de repostería",
    caption: "Primeras tortas listas para entregar desde casa",
  },
];

export const faqs = [
  {
    question: "¿Cómo accederé al taller?",
    answer:
      "Después de confirmar la inscripción, recibirás el acceso inmediato al correo electrónico que registres. Desde ahí puedes entrar al contenido las 24 horas del día.",
  },
  {
    question: "¿Tengo garantía si no es para mí?",
    answer:
      "Sí. Tienes 7 días completos desde la compra para probar el taller. Si consideras que no cumple o no supera tus expectativas, solicitas la devolución y recuperas el 100% de tu dinero.",
  },
  {
    question: "¿Puedo participar si nunca he horneado?",
    answer:
      "Sí. El taller empieza desde cero absoluto: ingredientes, medidas, herramientas, batidos y horneado. No necesitas experiencia previa para lograr resultados prolijos.",
  },
  {
    question: "¿Necesito horno industrial o batidora costosa?",
    answer:
      "No. Todas las clases están pensadas para hacerse con un horno casero, utensilios básicos de cocina e ingredientes que consigues en cualquier supermercado.",
  },
  {
    question: "¿Cuánto tiempo tendré acceso al contenido?",
    answer:
      "El acceso es de por vida y sin mensualidades. Puedes ver las clases las 24 horas del día, los 7 días de la semana, a tu ritmo.",
  },
  {
    question: "¿Puedo verlo desde mi celular en la cocina?",
    answer:
      "Sí. Funciona perfecto en celular, tablet, computador y Smart TV para que pongas la clase al lado de tu mesa mientras horneas.",
  },
  {
    question: "¿También enseñan cómo calcular precios para vender?",
    answer:
      "Sí. El módulo 5 y el bono de Calculadora de Costos te muestran cómo sumar ingredientes, empaque, tiempo y margen para cobrar con seguridad.",
  },
  {
    question: "¿Cuál es el precio en mi moneda local?",
    answer:
      "Te compartimos el precio promocional de hoy y el enlace de pago en la moneda de tu país, con los 8 bonos incluidos sin costo extra.",
  },
  {
    question: "¿Cómo resuelvo mis dudas si algo no me sale?",
    answer:
      "Tendrás acceso a la comunidad privada de alumnas, donde compartes fotos de tus preparaciones, preguntas lo que necesites y recibes orientación del equipo.",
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
