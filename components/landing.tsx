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
  Lock,
  Mail,
  MessageCircle,
  MonitorSmartphone,
  Package,
  Palette,
  Play,
  Plus,
  ShieldCheck,
  Sparkles,
  Store,
  Thermometer,
  Timer,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  access,
  audienceFit,
  bonuses,
  courseShowcase,
  faqs,
  methodSteps,
  modules,
  notFor,
  reasons,
  recipes,
  testimonials,
  type IconName,
} from "@/lib/course";
import {
  enrollHref,
  hasCheckout,
  hasFixedPrice,
  isExternalEnroll,
  offerAnchor,
  site,
  whatsappHref,
  withTrackingParams,
} from "@/lib/site";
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

const craftPieces = [
  {
    image: "/images/recipes/receta-cookie.webp",
    alt: "Galleta de chocolate partida a la mitad con caramelo derretido",
    title: "Cookies rellenas",
    note: "Chocolate y caramelo",
  },
  {
    image: "/images/recipes/receta-torta-chocolate.webp",
    alt: "Torta de chocolate en capas con glaseado y trozos de chocolate",
    title: "Torta de chocolate",
    note: "Textura y glaseado",
  },
  {
    image: "/images/recipes/receta-cupcakes-taller.webp",
    alt: "Bandeja de cupcakes con crema y fresas recién horneados",
    title: "Cupcakes",
    note: "Para cada celebración",
  },
];

const offerChecklist = [
  "Taller online completo (5 módulos paso a paso)",
  "Más de 12 recetas y técnicas de repostería",
  "8 bonos exclusivos descargables incluidos hoy",
  "Acceso inmediato y de por vida (24/7)",
  "Comunidad privada de alumnas para resolver dudas",
  "Certificado de finalización del taller",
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

function subscribeNoop() {
  return () => {};
}

function getResolvedEnrollSnapshot() {
  return withTrackingParams(enrollHref, window.location.search);
}

function getResolvedEnrollServerSnapshot() {
  return enrollHref;
}

const DEFAULT_COUNTDOWN_SECONDS = 2 * 3600 + 47 * 60 + 19;
const DEADLINE_KEY = "di_offer_deadline_v1";
const SPOTS_KEY = "di_offer_spots_v1";

function formatCountdown(totalSeconds: number) {
  const clamped = Math.max(0, totalSeconds);
  const hours = String(Math.floor(clamped / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((clamped % 3600) / 60)).padStart(2, "0");
  const seconds = String(clamped % 60).padStart(2, "0");
  return { hours, minutes, seconds };
}

function getOrCreateDeadline(): number {
  const durationMs = site.fomo.evergreenHours * 3600 * 1000;
  try {
    const stored = Number(window.localStorage.getItem(DEADLINE_KEY));
    if (Number.isFinite(stored) && stored > Date.now() + 60_000) {
      return stored;
    }
    const next = Date.now() + durationMs;
    window.localStorage.setItem(DEADLINE_KEY, String(next));
    return next;
  } catch {
    return Date.now() + DEFAULT_COUNTDOWN_SECONDS * 1000;
  }
}

export function Landing({ availableVideos }: { availableVideos: string[] }) {
  const scope = useRef<HTMLDivElement>(null);
  const topbarRef = useRef<HTMLElement>(null);
  const [openModules, setOpenModules] = useState<number[]>([0]);
  const [selectedTestimonial, setSelectedTestimonial] = useState<number | null>(
    null,
  );
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_COUNTDOWN_SECONDS);
  const [spotsLeft, setSpotsLeft] = useState(site.fomo.initialSpots);
  const resolvedEnrollHref = useSyncExternalStore(
    subscribeNoop,
    getResolvedEnrollSnapshot,
    getResolvedEnrollServerSnapshot,
  );

  const canAutoplay = useSyncExternalStore(
    subscribeReducedMotion,
    getMotionSnapshot,
    getMotionServerSnapshot,
  );

  // Medir altura real de la barra FOMO sticky para anclajes y scroll-padding-top
  useEffect(() => {
    const bar = topbarRef.current;
    if (!bar) return;
    const syncHeight = () => {
      document.documentElement.style.setProperty(
        "--topbar-h",
        `${Math.ceil(bar.getBoundingClientRect().height)}px`,
      );
    };
    syncHeight();
    const ro = new ResizeObserver(syncHeight);
    ro.observe(bar);
    return () => ro.disconnect();
  }, []);

  // Contador evergreen persistido en localStorage
  useEffect(() => {
    let deadline = getOrCreateDeadline();
    const tick = () => {
      const remaining = Math.floor((deadline - Date.now()) / 1000);
      if (remaining <= 60) {
        deadline = Date.now() + site.fomo.evergreenHours * 3600 * 1000;
        try {
          window.localStorage.setItem(DEADLINE_KEY, String(deadline));
        } catch {
          // ignore storage errors
        }
        setSecondsLeft(site.fomo.evergreenHours * 3600);
      } else {
        setSecondsLeft(remaining);
      }
    };
    tick();
    if (!canAutoplay) return;
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [canAutoplay]);

  // Cupos dinámicos en sessionStorage (baja 1 tras dropAfterSeconds hasta minSpots)
  useEffect(() => {
    const syncStored = window.setTimeout(() => {
      try {
        const stored = Number(window.sessionStorage.getItem(SPOTS_KEY));
        if (
          Number.isFinite(stored) &&
          stored >= site.fomo.minSpots &&
          stored <= site.fomo.initialSpots
        ) {
          setSpotsLeft(stored);
        }
      } catch {
        // ignore storage errors
      }
    }, 0);

    const dropTimer = window.setTimeout(() => {
      setSpotsLeft((prev) => {
        const next = Math.max(site.fomo.minSpots, prev - 1);
        try {
          window.sessionStorage.setItem(SPOTS_KEY, String(next));
        } catch {
          // ignore storage errors
        }
        return next;
      });
    }, site.fomo.dropAfterSeconds * 1000);

    return () => {
      window.clearTimeout(syncStored);
      window.clearTimeout(dropTimer);
    };
  }, []);

  const countdown = formatCountdown(secondsLeft);
  const allModulesOpen = openModules.length === modules.length;

  const externalLinkProps = isExternalEnroll
    ? { target: "_blank" as const, rel: "noopener noreferrer" }
    : {};

  const heroCtaHref =
    site.heroCtaTarget === "offer" ? offerAnchor : resolvedEnrollHref;
  const heroCtaExternalProps =
    site.heroCtaTarget === "offer" ? {} : externalLinkProps;

  const primaryCtaLabel = hasFixedPrice
    ? `Sí, quiero inscribirme por ${site.pricing.current} ${site.pricing.currencyLabel}`
    : "Quiero asegurar mi cupo ahora";

  const reservedPct = Math.min(
    96,
    Math.max(76, 100 - Math.round((spotsLeft / 50) * 100)),
  );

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
          .from(".hero-lead", { y: 18, autoAlpha: 0, duration: 0.75 }, 0.48)
          .from(
            ".hero-actions > *",
            { y: 16, autoAlpha: 0, duration: 0.7, stagger: 0.08 },
            0.6,
          )
          .from(".hero-trust", { y: 14, autoAlpha: 0, duration: 0.7 }, 0.75)
          .from(
            ".hero-visual",
            { y: 26, autoAlpha: 0, scale: 0.97, duration: 1 },
            0.28,
          );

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
    setOpenModules((prev) => {
      if (open) {
        return prev.includes(index) ? prev : [...prev, index];
      }
      return prev.filter((item) => item !== index);
    });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  const toggleAllModules = () => {
    setOpenModules(allModulesOpen ? [0] : modules.map((_, index) => index));
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  return (
    <div ref={scope}>
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>

      {/* 0. BARRA FOMO SUPERIOR (STICKY) */}
      <aside
        ref={topbarRef}
        className="fomo-bar"
        aria-label="Aviso de oferta por tiempo limitado"
      >
        <div className="shell fomo-bar__inner">
          <span className="fomo-bar__badge">
            <Flame size={14} className="fomo-bar__flame" aria-hidden="true" />
            Oferta de lanzamiento · +8 bonos gratis
          </span>
          <p className="fomo-bar__text">
            El precio promocional y los bonos incluidos terminan en:
          </p>
          <div className="fomo-bar__meta">
            <span
              className="fomo-bar__timer"
              aria-label="Tiempo restante de la oferta"
            >
              <Timer size={14} aria-hidden="true" />
              <strong>
                {countdown.hours}:{countdown.minutes}:{countdown.seconds}
              </strong>
            </span>
            <span className="fomo-bar__spots">
              <span className="pulse-dot" aria-hidden="true" />
              Solo {spotsLeft} cupos hoy
            </span>
          </div>
        </div>
      </aside>

      {/* 1. HERO + 4 PILARES DE CONFIANZA */}
      <section className="hero" id="inicio" aria-labelledby="hero-title">
        <div className="hero-top">
          <a
            href="#inicio"
            className="wordmark"
            aria-label="Dulce Inspiración, inicio"
          >
            Dulce <span className="wordmark__amp">Inspiración</span>
          </a>
          <div className="hero-top__right">
            <span className="hero-top__tag">Taller online · Nivel cero</span>
            <a className="hero-top__link" href="#programa">
              Ver programa
            </a>
          </div>
        </div>

        <div className="hero-grid">
          <div className="hero-copy">
            <ul className="hero-pills" aria-label="Características del taller">
              <li>Taller 100% online</li>
              <li>Acceso de por vida</li>
              <li>Sin experiencia previa</li>
            </ul>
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
              El método paso a paso para dejar de improvisar con recetas sueltas
              y crear tortas y postres con resultados perfectos desde tu cocina.
            </p>
            <div className="hero-urgency">
              <span className="pulse-dot" aria-hidden="true" />
              <span>
                <strong>Inscríbete hoy:</strong> incluye los 8 bonos exclusivos
                sin costo extra · Quedan <strong>{spotsLeft} cupos</strong>{" "}
                disponibles.
              </span>
            </div>
            <div className="hero-actions">
              <a
                className="button button--cta"
                href={heroCtaHref}
                {...heroCtaExternalProps}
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
                <ShieldCheck size={15} strokeWidth={1.8} aria-hidden="true" />
                Garantía 7 días + Certificado
              </li>
            </ul>
          </div>

          <div className="hero-visual" id="testimonios">
            <div className="hero-video-card">
              <div className="hero-video-card__head">
                <span className="eyebrow">Prueba real en cocina</span>
                <span className="hero-video-card__meta">
                  De la primera receta a su primera torta
                </span>
              </div>

              {testimonials.map((testimonial, index) => {
                const hasInlineVideo =
                  canAutoplay && availableVideos.includes(testimonial.src);
                return (
                  <button
                    key={testimonial.id}
                    type="button"
                    className="reel hero-reel"
                    onClick={() => setSelectedTestimonial(index)}
                    aria-label={`Abrir testimonio con sonido: ${testimonial.title}`}
                  >
                    <Image
                      src={testimonial.poster}
                      alt={testimonial.alt}
                      fill
                      sizes="(max-width: 900px) 94vw, 54vw"
                      preload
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
                      <Play size={26} fill="currentColor" />
                    </span>
                    <span className="reel__meta">
                      <span>{testimonial.title}</span>
                      <span>Activar sonido · {testimonial.duration}</span>
                    </span>
                  </button>
                );
              })}

              <div className="hero-video-card__foot">
                <p>
                  <strong>Horneó en casa, con su horno y sus utensilios.</strong>{" "}
                  Se reproduce sin sonido · Tócalo para abrirlo y escucharla.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 4 PILARES DE CONFIANZA */}
        <div className="shell hero-pillars" aria-label="4 pilares del taller">
          {reasons.map((reason, index) => (
            <article
              className={`pillar${reason.featured ? " pillar--featured" : ""}`}
              key={reason.title}
            >
              {reason.badge && (
                <span className="pillar__badge">{reason.badge}</span>
              )}
              <div className="pillar__top">
                <span className="pillar__icon">
                  <Icon name={reason.icon} size={20} />
                </span>
                <span className="pillar__number">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <h2>{reason.title}</h2>
              <p>{reason.text}</p>
            </article>
          ))}
        </div>
      </section>

      <main id="contenido">
        {/* 2. PARA QUIÉN ES + QUÉ NO ES + 1.er CTA + VIDEO TESTIMONIO */}
        <section
          className="audience section--warm"
          id="para-quien"
          aria-labelledby="audience-title"
        >
          <div className="shell">
            <div className="section-head">
              <span className="eyebrow">Para quién es este taller</span>
              <h2 id="audience-title">
                Si quieres hornear sin miedo,
                <br />
                este taller es para ti.
              </h2>
            </div>

            <div className="audience__grid">
              <div className="audience__fit">
                <ul className="fit-list">
                  {audienceFit.map((item) => (
                    <li key={item}>
                      <span className="fit-list__check" aria-hidden="true">
                        <Check size={16} strokeWidth={2.4} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="audience__notfor">
                  <h3>Para tener claridad antes de entrar</h3>
                  <ul>
                    {notFor.map((item) => (
                      <li key={item}>
                        <X size={15} aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <aside className="mid-cta" aria-label="Resumen de inscripción">
                <span className="mid-cta__chip">
                  5 módulos · +12 recetas · 8 bonos hoy
                </span>
                <h3>Empieza hoy desde cero, con método y acompañamiento.</h3>
                <p>
                  {hasFixedPrice
                    ? `Pago único de ${site.pricing.current} ${site.pricing.currencyLabel}. Acceso inmediato de por vida y garantía de 7 días.`
                    : "Inscripciones abiertas hoy con acceso de por vida, los 8 bonos sin costo extra y garantía de 7 días."}
                </p>
                <a
                  className="button button--cta button--full"
                  href={offerAnchor}
                >
                  Ver oferta y bonos de hoy
                  <ArrowDown size={18} aria-hidden="true" />
                </a>
                <p className="mid-cta__trust">
                  <Lock size={13} aria-hidden="true" />
                  Inscripción segura · Acceso inmediato · Garantía 7 días
                </p>
              </aside>
            </div>
          </div>
        </section>

        {/* 3. STACK DE VALOR: 8 BONOS INCLUIDOS */}
        <section className="bonuses" id="bonos" aria-labelledby="bonuses-title">
          <div className="shell">
            <div className="section-head section-head--split">
              <div>
                <span className="eyebrow">Incluido hoy sin costo extra</span>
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
                      Bono #{String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="bonus__badge">HOY GRATIS</span>
                    <span className="bonus__icon">
                      <Icon name={bonus.icon} />
                    </span>
                  </div>
                  <h3>{bonus.title}</h3>
                  <p>{bonus.text}</p>
                  <div className="bonus__foot">
                    <span>Incluido con tu inscripción</span>
                    <strong>$0 HOY</strong>
                  </div>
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
              <a className="button button--cta" href={offerAnchor}>
                Quiero mi cupo + los 8 bonos
                <ArrowDown size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* 4. MÉTODO EN 3 PASOS + TRANSFORMACIÓN (RECETAS Y GALERÍA) */}
        <section
          className="method section--warm"
          id="metodo"
          aria-labelledby="method-title"
        >
          <div className="shell">
            <div className="method__head">
              <div className="method__label">
                <WhiskMark />
                <span className="eyebrow">El método en 3 pasos</span>
              </div>
              <h2 id="method-title">
                No es solo la receta.
                <br />
                Es saber cómo prepararla.
              </h2>
              <p className="method__lead">
                Seguir recetas sueltas puede volverse frustrante: una torta sube
                y otra no, la crema se corta o el horno no responde igual. Por
                eso el taller está ordenado como una ruta clara en 3 etapas.
              </p>
            </div>

            <ol className="method__steps">
              {methodSteps.map((step) => (
                <li className="method-step" key={step.number}>
                  <span className="method-step__num">{step.number}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>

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
                      sizes="(max-width: 700px) 72vw, 28vw"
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
          </div>
        </section>

        {/* 5. TEMARIO EN ACORDEÓN */}
        <section
          className="program shell"
          id="programa"
          aria-labelledby="program-title"
        >
          <div className="program__intro">
            <span className="eyebrow">Temario del taller</span>
            <h2 id="program-title">
              De tu primer batido
              <br />a tu primera torta.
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
            <div className="program__toolbar">
              <span>5 módulos paso a paso</span>
              <button
                type="button"
                className="program__expand"
                onClick={toggleAllModules}
              >
                {allModulesOpen ? "Contraer todos" : "Expandir todos"}
              </button>
            </div>

            <div className="program__modules">
              {modules.map((module, index) => (
                <details
                  className="module"
                  key={module.title}
                  open={openModules.includes(index)}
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
              <span className="eyebrow">Más de 12 recetas y técnicas</span>
              <ul>
                {recipes.map((recipe) => (
                  <li key={recipe}>{recipe}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 6. HISTORIA DE MARCA + ACCESO Y CERTIFICADO */}
        <section
          className="brand-story shell"
          id="marca"
          aria-labelledby="brand-title"
        >
          <div className="brand-story__visual">
            <div className="brand-story__photo">
              <Image
                src="/images/brand/marca-reposteria.webp"
                alt="Torta de chocolate en capas con glaseado derretido"
                fill
                sizes="(max-width: 900px) 90vw, 42vw"
              />
            </div>
            <div className="brand-story__video">
              <Image
                src="/images/recipes/receta-cupcakes-taller.webp"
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
            <span className="eyebrow">Dulce Inspiración</span>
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

        <section
          className="access section--warm"
          id="acceso"
          aria-labelledby="access-title"
        >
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
              <span className="eyebrow">Acceso y certificado</span>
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
              <a className="text-link access__cta" href={offerAnchor}>
                Ver mi cupo y bonos incluidos
                <ArrowDown size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* 7. OFERTA — BLOQUE OSCURO PROTAGONISTA */}
        <section
          className="enroll"
          id="inscripcion"
          aria-labelledby="enroll-title"
        >
          <div className="shell enroll__layout">
            <div className="enroll__head">
              <span className="eyebrow eyebrow--dark">
                Inscripción abierta hoy
              </span>
              <h2 id="enroll-title">
                Asegura tu cupo hoy con los 8 bonos incluidos.
              </h2>
              <p>
                Empieza desde cero y a tu ritmo. Al confirmar tu inscripción
                recibes acceso inmediato de por vida por correo electrónico.
              </p>
            </div>

            <div className="enroll__panel">
              <div className="enroll__badges">
                <span className="enroll__tag">
                  {hasCheckout
                    ? "Oferta de lanzamiento · Pago seguro"
                    : "Inscripción asistida por WhatsApp"}
                </span>
                <span className="enroll__spots-badge">
                  <span className="pulse-dot" aria-hidden="true" />
                  Solo {spotsLeft} cupos hoy
                </span>
              </div>

              <h3 className="enroll__product-title">
                Taller Online Dulce Inspiración
              </h3>
              <p className="enroll__product-sub">
                5 módulos paso a paso + 12 recetas + 8 bonos exclusivos +
                certificado
              </p>

              <div className="enroll__price-box">
                {hasFixedPrice ? (
                  <>
                    <p className="enroll__price-amount">
                      {site.pricing.current}{" "}
                      <span>{site.pricing.currencyLabel}</span>
                    </p>
                    <p className="enroll__price-meta">
                      Pago único · Acceso inmediato · De por vida
                    </p>
                  </>
                ) : (
                  <>
                    <p className="enroll__price">
                      {hasCheckout
                        ? "Precio especial hoy en tu moneda"
                        : "Precio promocional y cupos por WhatsApp"}
                    </p>
                    <p className="enroll__price-note">
                      {hasCheckout
                        ? "El valor con descuento y los 8 bonos gratis se activan al abrir la página de pago hoy."
                        : "Escríbenos ahora para congelar el precio promocional de hoy, recibir los 8 bonos gratis y asegurar tu cupo."}
                    </p>
                  </>
                )}
              </div>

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
                  <strong>{reservedPct}% reservados</strong>
                </div>
                <div className="enroll__scarcity-bar" aria-hidden="true">
                  <span style={{ width: `${reservedPct}%` }} />
                </div>
              </div>

              <ul className="offer-checklist">
                {offerChecklist.map((item) => (
                  <li key={item}>
                    <Check size={15} aria-hidden="true" />
                    <span>{item}</span>
                    <strong className="offer-checklist__tag">Incluido</strong>
                  </li>
                ))}
              </ul>

              <a
                className="button button--cta button--full enroll__cta"
                href={resolvedEnrollHref}
                {...externalLinkProps}
              >
                {primaryCtaLabel}
                <ArrowUpRight size={19} aria-hidden="true" />
              </a>

              <p className="enroll__small">
                {hasCheckout
                  ? "Acceso inmediato por correo después de confirmar el pago · Garantía de 7 días"
                  : "Atención inmediata para completar tu inscripción hoy · Garantía de 7 días"}
              </p>

              <div className="enroll__payments">
                <Image
                  src="/images/trust/tarjetas-credito-logos.png"
                  alt="Medios de pago aceptados"
                  width={260}
                  height={42}
                  className="enroll__payments-img"
                />
                <span className="enroll__ssl">
                  <Lock size={13} aria-hidden="true" />
                  Checkout 100% seguro · SSL
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 8. GARANTÍA CON SELLO REAL */}
        <section className="guarantee" aria-labelledby="guarantee-title">
          <div className="shell guarantee__grid">
            <div className="guarantee__seal-wrap">
              <Image
                src="/images/trust/garantia-7-dias-1-1-1.webp"
                alt="Sello de garantía de satisfacción por 7 días"
                width={180}
                height={180}
                className="guarantee__seal-img"
              />
            </div>
            <div className="guarantee__copy">
              <span className="eyebrow">Riesgo cero</span>
              <h2 id="guarantee-title">Pruébalo 7 días sin riesgo.</h2>
              <p>
                Entra al taller, revisa los módulos, descarga los bonos y prueba
                tu primera receta en casa con total tranquilidad.
              </p>
              <p>
                Tienes 7 días completos desde la compra. Si consideras que no
                cumple o no supera tus expectativas, solicitas el reembolso y te
                devolvemos el 100% de tu dinero, sin preguntas.
              </p>
            </div>
          </div>
        </section>

        {/* 9. FAQ */}
        <section
          className="faq shell"
          id="preguntas"
          aria-labelledby="faq-title"
        >
          <div className="faq__intro">
            <span className="eyebrow">Preguntas frecuentes</span>
            <h2 id="faq-title">
              Todo lo que
              <br />
              necesitas saber.
            </h2>
            <p>
              Si tu duda no está aquí, escríbenos por WhatsApp y te ayudamos a
              decidir.
            </p>
            <a
              className="text-link"
              href={whatsappHref || resolvedEnrollHref}
              target="_blank"
              rel="noopener noreferrer"
            >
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

        {/* 10. CIERRE EMOCIONAL + TARJETA WHATSAPP */}
        <section className="final" aria-labelledby="final-title">
          <Image
            src="/images/brand/hero-reposteria.webp"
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
              Solo {spotsLeft} cupos hoy · Cierra en {countdown.hours}:
              {countdown.minutes}:{countdown.seconds}
            </span>
            <a
              className="button button--cta"
              href={resolvedEnrollHref}
              {...externalLinkProps}
            >
              {primaryCtaLabel}
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
            <span className="final__small">
              Acceso inmediato de por vida · 8 bonos gratis hoy · Garantía de 7
              días
            </span>
          </div>
        </section>

        {whatsappHref && (
          <section className="support" aria-label="Asistencia por WhatsApp">
            <div className="shell support__card">
              <div>
                <span className="eyebrow">¿Aún tienes dudas?</span>
                <h2>Escríbenos directo por WhatsApp</h2>
                <p>
                  Te orientamos sobre el contenido, los bonos o el método de
                  pago en tu país antes de inscribirte.
                </p>
              </div>
              <a
                className="button button--whatsapp"
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={19} aria-hidden="true" />
                Hablar con el equipo
              </a>
            </div>
          </section>
        )}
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

      <FloatingCta
        href={resolvedEnrollHref}
        isExternal={isExternalEnroll}
        countdown={countdown}
        spotsLeft={spotsLeft}
      />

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
