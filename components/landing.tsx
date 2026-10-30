"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  Cake,
  Calculator,
  Camera,
  Check,
  ChefHat,
  Cookie,
  Droplets,
  Flame,
  Heart,
  Mail,
  MessageCircle,
  MonitorSmartphone,
  Package,
  Palette,
  Play,
  Plus,
  Sparkles,
  Store,
  Thermometer,
  Timer,
  TrendingUp,
  Users,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  access,
  bonuses,
  courseShowcase,
  faqs,
  modules,
  reasons,
  recipes,
  testimonials,
  type IconName,
} from "@/lib/course";
import { enrollHref, isExternalEnroll, site } from "@/lib/site";
import { FloatingCta } from "./floating-cta";
import { Drizzle, WhiskMark } from "./marks";
import { Modal } from "./modal";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const icons = {
  book: BookOpen,
  box: Package,
  cake: Cake,
  calculator: Calculator,
  camera: Camera,
  chef: ChefHat,
  cookie: Cookie,
  droplets: Droplets,
  flame: Flame,
  heart: Heart,
  mail: Mail,
  monitor: MonitorSmartphone,
  palette: Palette,
  play: Play,
  sparkles: Sparkles,
  store: Store,
  thermometer: Thermometer,
  timer: Timer,
  trending: TrendingUp,
  users: Users,
} satisfies Record<IconName, typeof Sparkles>;

const externalLink = isExternalEnroll
  ? { target: "_blank", rel: "noopener noreferrer" }
  : {};

const hasCheckout = Boolean(site.hotmartUrl);

const craftPieces = [
  {
    image: "/images/receta-cookie.webp",
    alt: "Galleta de chocolate partida a la mitad con caramelo derretido",
    title: "Cookies rellenas",
    note: "Chocolate y caramelo",
  },
  {
    image: "/images/receta-torta-chocolate.webp",
    alt: "Torta de chocolate en capas con glaseado y trozos de chocolate",
    title: "Torta de chocolate",
    note: "Textura y glaseado",
  },
  {
    image: "/images/receta-cupcakes-taller.webp",
    alt: "Bandeja de cupcakes con crema y fresas recién horneados",
    title: "Cupcakes",
    note: "Para cada celebración",
  },
];

function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  const Component = icons[name];
  return <Component size={size} strokeWidth={1.5} aria-hidden="true" />;
}

function subscribeReducedMotion(callback: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: no-preference)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
}

function getMotionServerSnapshot() {
  return false;
}

const INITIAL_COUNTDOWN_SECONDS = 2 * 3600 + 47 * 60 + 19;

function formatCountdown(totalSeconds: number) {
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(
    2,
    "0",
  );
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return { hours, minutes, seconds };
}

export function Landing({ availableVideos }: { availableVideos: string[] }) {
  const scope = useRef<HTMLDivElement>(null);
  const [openModule, setOpenModule] = useState(0);
  const [selectedTestimonial, setSelectedTestimonial] = useState<number | null>(
    null,
  );
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_COUNTDOWN_SECONDS);
  const canAutoplay = useSyncExternalStore(
    subscribeReducedMotion,
    getMotionSnapshot,
    getMotionServerSnapshot,
  );

  useEffect(() => {
    if (!canAutoplay) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) =>
        prev > 60 ? prev - 1 : INITIAL_COUNTDOWN_SECONDS,
      );
    }, 1000);
    return () => window.clearInterval(interval);
  }, [canAutoplay]);

  const countdown = formatCountdown(secondsLeft);

  useGSAP(
    () => {
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
        intro
          .from(".hero-top > *", {
            y: -14,
            autoAlpha: 0,
            duration: 0.7,
            stagger: 0.08,
          })
          .from(
            ".hero-title__line > span",
            { yPercent: 110, duration: 1.05, stagger: 0.12 },
            0.05,
          )
          .from(".hero-lead", { y: 18, autoAlpha: 0, duration: 0.75 }, 0.5)
          .from(
            ".hero-actions > *",
            { y: 16, autoAlpha: 0, duration: 0.7, stagger: 0.08 },
            0.62,
          )
          .from(".hero-trust", { y: 14, autoAlpha: 0, duration: 0.7 }, 0.8)
          .from(
            ".hero-visual",
            { y: 26, autoAlpha: 0, scale: 0.97, duration: 1 },
            0.3,
          )
          .from(".hero-scroll", { autoAlpha: 0, duration: 0.6 }, 1);

        gsap.to(".hero-visual", {
          yPercent: -4,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });

        gsap.utils.toArray<SVGPathElement>("[data-thread]").forEach((path) => {
          const length = path.getTotalLength();
          gsap.fromTo(
            path,
            { strokeDasharray: length, strokeDashoffset: length },
            {
              strokeDashoffset: 0,
              ease: "none",
              scrollTrigger: {
                trigger: path.closest("svg"),
                start: "top 92%",
                end: "bottom 40%",
                scrub: 1,
              },
            },
          );
        });
      });

      let disposed = false;
      document.fonts.ready.then(() => {
        if (!disposed) ScrollTrigger.refresh();
      });

      return () => {
        disposed = true;
        media.revert();
      };
    },
    { scope },
  );

  const toggleModule = (index: number, open: boolean) => {
    if (!open && document.querySelector("details.module[open]")) return;
    setOpenModule(open ? index : -1);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  return (
    <div ref={scope}>
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>

      <aside
        className="fomo-bar"
        aria-label="Aviso de oferta por tiempo limitado"
      >
        <div className="shell fomo-bar__inner">
          <span className="fomo-bar__badge">
            <Flame size={14} aria-hidden="true" />
            Oferta de hoy · +8 bonos gratis
          </span>
          <p className="fomo-bar__text">
            Inscripciones abiertas con acceso de por vida y acompañamiento.
          </p>
          <div className="fomo-bar__meta">
            <span className="fomo-bar__timer" aria-label="Tiempo restante de la oferta">
              <Timer size={14} aria-hidden="true" />
              Cierra en{" "}
              <strong>
                {countdown.hours}:{countdown.minutes}:{countdown.seconds}
              </strong>
            </span>
            <span className="fomo-bar__spots">Últimos 7 cupos hoy</span>
          </div>
        </div>
      </aside>

      <section className="hero" id="inicio" aria-labelledby="hero-title">
        <div className="hero-top">
          <a
            href="#inicio"
            className="wordmark"
            aria-label="Dulce Inspiración, inicio"
          >
            Dulce <span className="wordmark__amp">Inspiración</span>
          </a>
          <span className="hero-top__tag">Taller online · Nivel cero</span>
        </div>

        <div className="hero-grid">
          <div className="hero-copy">
            <span className="kicker">Repostería desde cero, a tu ritmo</span>
            <h1 className="hero-title" id="hero-title">
              <span className="hero-title__line">
                <span>Hornea tortas</span>
              </span>
              <span className="hero-title__line">
                <span>
                  que se <em>recuerdan.</em>
                </span>
              </span>
            </h1>
            <p className="hero-lead">
              El método paso a paso para pasar de tus primeras recetas a crear
              tortas y postres para cada celebración. Sin experiencia previa.
            </p>
            <div className="hero-urgency">
              <span className="hero-urgency__dot" aria-hidden="true" />
              <span>
                <strong>Inscríbete hoy:</strong> incluye los 8 bonos exclusivos
                sin costo extra · Quedan <strong>7 cupos</strong> disponibles.
              </span>
            </div>
            <div className="hero-actions">
              <a
                className="button button--primary"
                href={enrollHref}
                {...externalLink}
              >
                Quiero mi cupo hoy
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              <a className="button button--ghost" href="#programa">
                Ver el programa
                <ArrowDown size={18} aria-hidden="true" />
              </a>
            </div>
            <ul className="hero-trust">
              <li>
                <ChefHat size={15} strokeWidth={1.7} aria-hidden="true" />
                Técnica paso a paso
              </li>
              <li>
                <Check size={15} strokeWidth={1.8} aria-hidden="true" />
                Acceso inmediato de por vida
              </li>
              <li>
                <Check size={15} strokeWidth={1.8} aria-hidden="true" />
                Garantía 7 días + Certificado
              </li>
            </ul>
          </div>

          <div className="hero-visual">
            <span className="hero-shape hero-shape--lilac" aria-hidden="true" />
            <span className="hero-shape hero-shape--teal" aria-hidden="true" />
            <div className="hero-card">
              <div className="hero-card__media">
                <Image
                  src="/images/hero-reposteria.webp"
                  alt="Manos partiendo una galleta de chocolate con caramelo derretido"
                  fill
                  sizes="(max-width: 900px) 88vw, 42vw"
                  preload
                />
              </div>
              <span className="hero-card__caption">
                De la receta a la celebración
              </span>
            </div>
            <span className="hero-sticker">
              Nivel cero
              <small>empieza hoy</small>
            </span>
            <span className="hero-tag">
              <Sparkles size={16} aria-hidden="true" />
              Hecho en casa
            </span>
          </div>
        </div>

        <p className="hero-scroll">
          Desliza para ver el testimonio
          <ArrowDown size={15} aria-hidden="true" />
        </p>
      </section>

      <main id="contenido">
        <section
          className="hook"
          id="testimonios"
          aria-labelledby="hook-title"
        >
          <span className="hook__glow" aria-hidden="true" />
          <div className="shell hook__grid">
            <div className="hook__copy">
              <span className="kicker kicker--light">Ella ya lo hizo</span>
              <h2 id="hook-title">
                De la primera
                <br />
                receta a su <em>primera torta.</em>
              </h2>
              <p className="hook__sub">
                Horneó en casa, con su horno y sus utensilios.
              </p>
              <p className="hook__text">
                Mira cómo se ve el proceso cuando sigues un método claro:
                clases cortas, repetibles y explicadas con calma, sin depender
                de tutoriales sueltos.
              </p>
              <div className="hook__proof">
                <strong>Testimonio real</strong>
                <span>Una alumna del taller horneando en su cocina.</span>
              </div>
            </div>

            <div className="hook__reels hook__reels--single">
              {testimonials.map((testimonial, index) => {
                const hasInlineVideo =
                  canAutoplay && availableVideos.includes(testimonial.src);
                return (
                  <button
                    key={testimonial.id}
                    type="button"
                    className="reel"
                    onClick={() => setSelectedTestimonial(index)}
                    aria-label={`Abrir testimonio con sonido: ${testimonial.title}`}
                  >
                    <Image
                      src={testimonial.poster}
                      alt={testimonial.alt}
                      fill
                      sizes="(max-width: 700px) 92vw, (max-width: 1180px) 620px, 680px"
                    />
                    {hasInlineVideo && (
                      <video
                        className="reel__video"
                        src={testimonial.src}
                        poster={testimonial.poster}
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        aria-hidden="true"
                        ref={(el) => {
                          if (el) {
                            el.defaultMuted = true;
                            el.muted = true;
                          }
                        }}
                      />
                    )}
                    <span className="reel__shade" aria-hidden="true" />
                    <span className="reel__badge">Testimonio de alumna</span>
                    <span className="reel__play" aria-hidden="true">
                      <Play size={22} fill="currentColor" />
                    </span>
                    <span className="reel__meta">
                      <span>{testimonial.title}</span>
                      <span>Activar sonido · {testimonial.duration}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <p className="hook__hint">
            Se reproduce sin sonido · Tócalo para abrirlo y escucharla.
          </p>
        </section>

        <section className="manifesto shell" aria-labelledby="manifesto-title">
          <div className="manifesto__label">
            <WhiskMark />
            <span>La técnica</span>
          </div>
          <h2 id="manifesto-title">
            No es solo la receta.
            <br />
            Es saber cómo prepararla.
          </h2>
          <div className="manifesto__body">
            <p>
              Seguir recetas sueltas puede volverse frustrante: una torta sube
              y otra no, la crema se corta, el horno nunca parece estar a la
              temperatura correcta. Por eso el taller está ordenado como una
              ruta: primero las bases, después las cremas y al final las tortas
              que puedes regalar o vender.
            </p>
            <p>
              Clases cortas, repetibles y explicadas con calma. Empiezas desde
              cero y avanzas a tu ritmo, con una comunidad para resolver dudas.
            </p>
            <span className="manifesto__note">
              Medidas · temperaturas · técnica
            </span>
          </div>
        </section>

        <section className="reasons" aria-labelledby="reasons-title">
          <div className="shell">
            <div className="section-head">
              <span className="kicker">Por qué funciona</span>
              <h2 id="reasons-title">
                4 razones para hornear
                <br />
                con método.
              </h2>
            </div>
            <div className="reasons__grid">
              {reasons.map((reason, index) => (
                <article className="reason" key={reason.title}>
                  <div className="reason__top">
                    <span className="reason__number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="reason__icon">
                      <Icon name={reason.icon} />
                    </span>
                  </div>
                  <h3>{reason.title}</h3>
                  <p>{reason.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          className="program shell"
          id="programa"
          aria-labelledby="program-title"
        >
          <div className="program__intro">
            <span className="kicker">El taller</span>
            <h2 id="program-title">
              De tu primer batido
              <br />
              a tu primera torta.
            </h2>
            <p>
              Un recorrido práctico para aprender repostería desde los
              fundamentos y terminar creando postres con acabados que se ven
              profesionales.
            </p>
            <div className="program__badge">
              <span aria-hidden="true">0</span>
              <div>
                <strong>Sin experiencia previa</strong>
                <p>
                  Empiezas por lo básico y avanzas hasta más de 12 recetas y
                  técnicas.
                </p>
              </div>
            </div>
          </div>

          <div className="program__body">
            <div className="program__modules">
              {modules.map((module, index) => (
                <details
                  className="module"
                  key={module.title}
                  open={openModule === index}
                  onToggle={(event) =>
                    toggleModule(index, event.currentTarget.open)
                  }
                >
                  <summary>
                    <span className="module__number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="module__title">{module.title}</span>
                    <Plus
                      className="module__plus"
                      size={20}
                      aria-hidden="true"
                    />
                  </summary>
                  <div className="module__content">
                    <p>{module.text}</p>
                    <ul>
                      {module.items.map((item) => (
                        <li key={item}>
                          <Check size={14} aria-hidden="true" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </details>
              ))}
            </div>

            <div className="designs">
              <span className="kicker">Más de 12 recetas y técnicas</span>
              <ul>
                {recipes.map((recipe) => (
                  <li key={recipe}>{recipe}</li>
                ))}
              </ul>
            </div>
          </div>

          <div
            className="craft-strip"
            tabIndex={0}
            role="region"
            aria-label="Preparaciones de referencia"
          >
            {craftPieces.map((piece, index) => (
              <figure
                className={`craft-strip__item craft-strip__item--${index + 1}`}
                key={piece.title}
              >
                <div className="craft-strip__photo">
                  <Image
                    src={piece.image}
                    alt={piece.alt}
                    fill
                    sizes="(max-width: 700px) 42vw, 24vw"
                  />
                </div>
                <figcaption>
                  <strong>{piece.title}</strong>
                  <span>{piece.note}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="craft-strip__note">
            Preparaciones de referencia del estilo de postres que puedes crear.
          </p>
        </section>

        <section className="bonuses" id="bonos" aria-labelledby="bonuses-title">
          <div className="shell">
            <div className="section-head section-head--split">
              <div>
                <span className="kicker">Incluido sin costo extra</span>
                <h2 id="bonuses-title">
                  8 bonos para hornear
                  <br />y vender mejor.
                </h2>
              </div>
              <p>
                Materiales complementarios para que no te falte nada: desde
                medidas y temperaturas hasta fotografía, costos, proveedores y
                una comunidad para acompañarte.
              </p>
            </div>

            <div className="bonuses__grid">
              {bonuses.map((bonus, index) => (
                <article
                  className={`bonus${bonus.wide ? " bonus--wide" : ""}${
                    bonus.highlight ? " bonus--highlight" : ""
                  }`}
                  key={bonus.title}
                >
                  <div className="bonus__top">
                    <span className="bonus__number">
                      Bono {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="bonus__badge">HOY GRATIS</span>
                    <span className="bonus__icon">
                      <Icon name={bonus.icon} />
                    </span>
                  </div>
                  <h3>{bonus.title}</h3>
                  <p>{bonus.text}</p>
                </article>
              ))}
            </div>
            <div className="bonuses__urgency">
              <p className="bonuses__note">
                <Flame size={16} aria-hidden="true" />
                Los 8 bonos se desbloquean gratis solo al asegurar tu cupo hoy
                (quedan {countdown.hours}:{countdown.minutes}:{countdown.seconds}
                ).
              </p>
              <a
                className="text-link bonuses__cta"
                href={enrollHref}
                {...externalLink}
              >
                Reclamar mi cupo + los 8 bonos
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <section
          className="brand-story shell"
          id="marca"
          aria-labelledby="brand-title"
        >
          <div className="brand-story__visual">
            <div className="brand-story__photo">
              <Image
                src="/images/marca-reposteria.webp"
                alt="Torta de chocolate en capas con glaseado derretido"
                fill
                sizes="(max-width: 900px) 90vw, 42vw"
              />
            </div>
            <div className="brand-story__video">
              <Image
                src="/images/receta-cupcakes-taller.webp"
                alt="Cupcakes con crema y fresas sobre una bandeja"
                fill
                sizes="(max-width: 700px) 34vw, 180px"
              />
            </div>
            <span className="brand-story__sticker">
              Hecho en casa
              <small>explicado con calma</small>
            </span>
          </div>

          <div className="brand-story__copy">
            <span className="kicker">Dulce Inspiración</span>
            <h2 id="brand-title">
              Un gusto por hornear
              <br />
              que se convierte en oficio.
            </h2>
            <p>
              Dulce Inspiración nació con una idea simple: que hornear en casa
              no dependa de la suerte. Lo que empezó como recetas para la
              familia se convirtió en un método para enseñar la técnica paso a
              paso.
            </p>
            <p>
              Hoy el taller reúne a personas que aprenden a su ritmo, desde su
              cocina y con una comunidad que comparte avances, dudas y logros.
            </p>
            <ul className="check-list">
              <li>
                <Check size={16} aria-hidden="true" />
                Clases cortas y repetibles
              </li>
              <li>
                <Check size={16} aria-hidden="true" />
                Acompañamiento en comunidad
              </li>
              <li>
                <Check size={16} aria-hidden="true" />
                Enfoque práctico y comercial
              </li>
            </ul>
            <span className="brand-story__signature">
              Cada receta cuenta una historia.
            </span>
          </div>
        </section>

        <section className="access" id="acceso" aria-labelledby="access-title">
          <div className="shell access__grid">
            <figure className="access__course">
              <div className="access__course-media">
                <Image
                  src={courseShowcase.image}
                  alt={courseShowcase.alt}
                  fill
                  sizes="(max-width: 700px) 92vw, (max-width: 1020px) 560px, 28vw"
                />
              </div>
              <figcaption className="access__course-caption">
                <strong>{courseShowcase.badge}</strong>
                <span>{courseShowcase.caption}</span>
              </figcaption>
            </figure>

            <div className="certificate">
              <div className="certificate__inner">
                <span className="certificate__brand">
                  Dulce <span>Inspiración</span>
                </span>
                <span className="certificate__kicker">
                  Certificado de finalización
                </span>
                <h3>Taller de repostería</h3>
                <p>
                  Se otorga al completar el programa de formación en repostería
                  y creación de tortas.
                </p>
                <div className="certificate__bottom">
                  <span className="certificate__footer">
                    Emitido al completar el programa
                  </span>
                  <div className="certificate__seal" aria-hidden="true">
                    <span>DI</span>
                    <Sparkles size={18} />
                  </div>
                </div>
              </div>
            </div>

            <div className="access__copy">
              <span className="kicker kicker--light">Acceso</span>
              <h2 id="access-title">
                Tu taller,
                <br />
                cuando tú puedas.
              </h2>
              <div className="access__list">
                {access.map((item) => (
                  <article key={item.title}>
                    <span className="access__icon">
                      <Icon name={item.icon} size={20} />
                    </span>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                    </div>
                  </article>
                ))}
              </div>
              <a
                className="text-link access__cta"
                href={enrollHref}
                {...externalLink}
              >
                Consultar acceso por WhatsApp
                <MessageCircle size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <section className="beginner" aria-labelledby="beginner-title">
          <div className="shell beginner__grid">
            <span className="beginner__number" aria-hidden="true">
              0
            </span>
            <div>
              <span className="kicker">¿Nunca has horneado?</span>
              <h2 id="beginner-title">
                No necesitas experiencia.
                <br />
                Necesitas empezar.
              </h2>
            </div>
            <p>
              El taller comienza desde los fundamentos básicos y te acompaña
              hasta crear más de 12 tipos de postres. Si puedes seguir un video
              y medir ingredientes, puedes hacerlo.
            </p>
          </div>
        </section>

        <section
          className="enroll"
          id="inscripcion"
          aria-labelledby="enroll-title"
        >
          <div className="shell enroll__card">
            <div className="enroll__copy">
              <span className="kicker">Inscripción</span>
              <h2 id="enroll-title">
                Tu cupo
                <br />
                al taller.
              </h2>
              <p>
                Empieza hoy y hornea a tu ritmo. Al confirmar la inscripción
                recibes el acceso por correo y todos los bonos del programa.
              </p>
              <ul className="check-list check-list--two">
                <li>
                  <Check size={15} aria-hidden="true" />
                  Taller online completo
                </li>
                <li>
                  <Check size={15} aria-hidden="true" />
                  8 bonos incluidos
                </li>
                <li>
                  <Check size={15} aria-hidden="true" />
                  Acceso de por vida
                </li>
                <li>
                  <Check size={15} aria-hidden="true" />
                  Certificado
                </li>
                <li>
                  <Check size={15} aria-hidden="true" />
                  Comunidad de alumnas
                </li>
                <li>
                  <Check size={15} aria-hidden="true" />
                  Recetario digital
                </li>
              </ul>
            </div>

            <div className="enroll__panel">
              <div className="enroll__badges">
                <span className="enroll__tag">
                  {hasCheckout
                    ? "Pago seguro por Hotmart"
                    : "Inscripción asistida por WhatsApp"}
                </span>
                <span className="enroll__spots-badge">
                  <Flame size={13} aria-hidden="true" />
                  Últimos 7 cupos hoy
                </span>
              </div>
              <p className="enroll__price">
                {hasCheckout
                  ? "Precio especial hoy en tu moneda"
                  : "Precio promocional y cupos por WhatsApp"}
              </p>
              <p className="enroll__price-note">
                {hasCheckout
                  ? "El valor con descuento y los 8 bonos gratis se activan al abrir la página de pago hoy."
                  : "Escríbenos ahora para congelar el precio promocional de hoy, recibir los 8 bonos gratis y asegurar tu cupo antes de que cierre el contador."}
              </p>

              <div
                className="enroll__countdown"
                aria-label="Cuenta regresiva para el cierre de los bonos gratuitos"
              >
                <span className="enroll__countdown-label">
                  <Timer size={14} aria-hidden="true" />
                  Los 8 bonos gratis cierran en:
                </span>
                <div className="enroll__countdown-grid">
                  <div>
                    <strong>{countdown.hours}</strong>
                    <small>Horas</small>
                  </div>
                  <span aria-hidden="true">:</span>
                  <div>
                    <strong>{countdown.minutes}</strong>
                    <small>Min</small>
                  </div>
                  <span aria-hidden="true">:</span>
                  <div>
                    <strong>{countdown.seconds}</strong>
                    <small>Seg</small>
                  </div>
                </div>
              </div>

              <div className="enroll__scarcity">
                <div className="enroll__scarcity-head">
                  <span>Cupos de hoy con 8 bonos incluidos</span>
                  <strong>86% reservados</strong>
                </div>
                <div className="enroll__scarcity-bar" aria-hidden="true">
                  <span />
                </div>
              </div>

              <a
                className="button button--primary button--full"
                href={enrollHref}
                {...externalLink}
              >
                Quiero asegurar mi cupo ahora
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              <span className="enroll__small">
                {hasCheckout
                  ? "Acceso inmediato después de confirmar el pago · Garantía de 7 días"
                  : "Atención inmediata para completar tu inscripción hoy · Garantía de 7 días"}
              </span>
              <span className="enroll__whatsapp">
                <MessageCircle size={16} aria-hidden="true" />
                {hasCheckout
                  ? "Atención prioritaria por WhatsApp"
                  : "Respuesta inmediata por WhatsApp"}
              </span>
            </div>
          </div>
        </section>

        <section className="guarantee" aria-labelledby="guarantee-title">
          <div className="shell guarantee__grid">
            <div className="guarantee__seal" aria-hidden="true">
              <span>7</span>
              <small>días</small>
            </div>
            <div className="guarantee__copy">
              <span className="kicker">Garantía de satisfacción</span>
              <h2 id="guarantee-title">Pruébalo sin riesgo.</h2>
              <p>
                Tienes 7 días desde la compra para probar el taller. Si
                consideras que no cumple o no supera tus expectativas, puedes
                solicitar la devolución del dinero dentro de ese período.
              </p>
            </div>
          </div>
        </section>

        <section
          className="faq shell"
          id="preguntas"
          aria-labelledby="faq-title"
        >
          <div className="faq__intro">
            <span className="kicker">Preguntas frecuentes</span>
            <h2 id="faq-title">
              Todo lo que
              <br />
              necesitas saber.
            </h2>
            <p>
              Si tu duda no está aquí, escríbenos por WhatsApp y te ayudamos a
              decidir.
            </p>
            <a className="text-link" href={enrollHref} {...externalLink}>
              Hablar por WhatsApp
              <MessageCircle size={17} aria-hidden="true" />
            </a>
          </div>
          <div className="faq__list">
            {faqs.map((faq) => (
              <details className="faq__item" key={faq.question}>
                <summary>
                  <span>{faq.question}</span>
                  <Plus size={20} aria-hidden="true" />
                </summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="final" aria-labelledby="final-title">
          <Image
            src="/images/hero-reposteria.webp"
            alt=""
            fill
            sizes="100vw"
            className="final__bg"
          />
          <span className="final__veil" aria-hidden="true" />
          <Drizzle className="final__thread" />
          <div className="shell final__content">
            <WhiskMark />
            <span className="kicker kicker--light">Tu próximo horneado</span>
            <h2 id="final-title">
              Tu primera torta
              <br />
              empieza hoy.
            </h2>
            <p>
              Aprende a tu ritmo, con acompañamiento y una comunidad que te
              empuja a terminar tu primer postre.
            </p>
            <span className="final__urgency">
              <Flame size={15} aria-hidden="true" />
              Últimos 7 cupos de hoy · Cierra en {countdown.hours}:
              {countdown.minutes}:{countdown.seconds}
            </span>
            <a
              className="button button--light"
              href={enrollHref}
              {...externalLink}
            >
              Quiero asegurar mi cupo hoy
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
            <span className="final__small">
              Acceso inmediato de por vida · 8 bonos gratis hoy · Garantía de 7
              días
            </span>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="shell footer__top">
          <a
            href="#inicio"
            className="wordmark"
            aria-label="Dulce Inspiración, inicio"
          >
            Dulce <span className="wordmark__amp">Inspiración</span>
          </a>
          <p>
            Taller online de repostería.
            <br />
            Hecho en casa, explicado con calma.
          </p>
        </div>
        <div className="shell footer__legal">
          {hasCheckout && (
            <p>
              Este producto se comercializa a través de Hotmart. Hotmart es la
              plataforma tecnológica y de pagos; no realiza un control editorial
              previo del producto ni evalúa directamente la experiencia o
              conocimientos técnicos de sus creadores.
            </p>
          )}
          <p>
            Esta página y el producto no forman parte del ecosistema de Meta ni
            de Meta Inc.
          </p>
          <p>
            El certificado es de finalización del taller y no constituye un
            título oficial.
          </p>
          <span>© 2026 Dulce Inspiración</span>
        </div>
      </footer>

      <FloatingCta />

      {selectedTestimonial !== null &&
        (() => {
          const testimonial = testimonials[selectedTestimonial];
          const hasVideo = availableVideos.includes(testimonial.src);
          return (
            <Modal
              title={`Testimonio: ${testimonial.title}`}
              onClose={() => setSelectedTestimonial(null)}
              className="video-modal"
            >
              <div className="video-modal__frame">
                {hasVideo ? (
                  <video
                    key={testimonial.src}
                    src={testimonial.src}
                    poster={testimonial.poster}
                    controls
                    autoPlay
                    playsInline
                    preload="auto"
                    aria-label={`Testimonio de una alumna: ${testimonial.title}`}
                  />
                ) : (
                  <Image
                    src={testimonial.poster}
                    alt={testimonial.alt}
                    fill
                    sizes="(max-width: 500px) 90vw, 420px"
                  />
                )}
              </div>
              <div className="video-modal__caption">
                <span className="kicker">Testimonio de alumna</span>
                <p>{testimonial.title}</p>
                <span>Activa el sonido para escucharla.</span>
              </div>
            </Modal>
          );
        })()}
    </div>
  );
}
