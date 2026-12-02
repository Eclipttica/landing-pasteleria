"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Award,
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
  Maximize2,
  MessageCircle,
  Minimize2,
  MonitorSmartphone,
  Package,
  Palette,
  Play,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Thermometer,
  Timer,
  TrendingUp,
  Users,
  Volume2,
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
  whatsappProofs,
  writtenTestimonials,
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
  "Más de 12 recetas y técnicas de repostería rentable",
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
  const cinemaRef = useRef<HTMLDivElement>(null);
  const heroVideoRef = useRef<HTMLVideoElement>(null);

  const heroVideo = testimonials[0];
  const hasHeroVideo = Boolean(
    heroVideo && availableVideos.includes(heroVideo.src),
  );

  // Todos los módulos abiertos por defecto desde el inicio
  const [openModules, setOpenModules] = useState<number[]>(() =>
    modules.map((_, index) => index),
  );
  const [heroVideoMuted, setHeroVideoMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [contentUnlocked, setContentUnlocked] = useState(!hasHeroVideo);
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

  // Reproducción automática inmediata del video VSL al montar
  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video || !hasHeroVideo) return;
    video.muted = true;
    video.play().catch(() => {});
  }, [hasHeroVideo]);

  // Sincronizar estado de pantalla completa (incluyendo Esc)
  useEffect(() => {
    const handleFullscreenChange = () => {
      const active = document.fullscreenElement === cinemaRef.current;
      setIsFullscreen(active);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  // Refrescar ScrollTrigger al desbloquear contenido VSL
  useEffect(() => {
    if (!contentUnlocked) return;
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(frame);
  }, [contentUnlocked]);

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
    contentUnlocked && site.heroCtaTarget === "offer"
      ? offerAnchor
      : resolvedEnrollHref;
  const heroCtaExternalProps =
    contentUnlocked && site.heroCtaTarget === "offer" ? {} : externalLinkProps;

  const primaryCtaLabel = hasFixedPrice
    ? `Sí, quiero inscribirme por ${site.pricing.current} ${site.pricing.currencyLabel}`
    : "Quiero asegurar mi cupo ahora";

  const reservedPct = Math.min(
    96,
    Math.max(76, 100 - Math.round((spotsLeft / 50) * 100)),
  );

  const handleUnmuteHeroVideo = () => {
    const video = heroVideoRef.current;
    if (!video) return;
    video.muted = false;
    setHeroVideoMuted(false);
    video.play().catch(() => {});
  };

  const handleToggleFullscreen = async () => {
    const container = cinemaRef.current;
    if (!container) return;
    try {
      if (document.fullscreenElement === container) {
        await document.exitFullscreen();
      } else {
        await container.requestFullscreen();
      }
    } catch {
      // ignore fullscreen errors
    }
  };

  const handleHeroVideoEnded = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    setContentUnlocked(true);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  const handleCinemaCtaClick = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    if (!contentUnlocked) {
      setContentUnlocked(true);
    }
    requestAnimationFrame(() => {
      const target = document.getElementById("inscripcion");
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  };

  useGSAP(
    () => {
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
        intro
          .from(".hero-title", { y: 20, autoAlpha: 0, duration: 0.85 })
          .from(".hero-lead", { y: 14, autoAlpha: 0, duration: 0.65 }, 0.2)
          .from(
            ".hero-pills li",
            { y: 10, autoAlpha: 0, duration: 0.5, stagger: 0.06 },
            0.32,
          )
          .from(
            ".hero-stage > *",
            { y: 22, autoAlpha: 0, duration: 0.75, stagger: 0.08 },
            0.38,
          );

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
    { scope, dependencies: [contentUnlocked] },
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
      <a href={contentUnlocked ? "#contenido" : "#inicio"} className="skip-link">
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

      {/* 1. HERO LIMPIO, DIRECTO Y CON VIDEO PROTAGONISTA + 4 PILARES */}
      <section className="hero" id="inicio" aria-labelledby="hero-title">
        <div className="shell hero-header">
          <h1 className="hero-title" id="hero-title">
            Hornea tortas que se <em>venden solas.</em>
          </h1>
          <p className="hero-lead">
            ¿Sin trabajo o cansada de que el dinero no alcance? Aprende
            repostería paso a paso desde tu casa, sin local, sin equipo
            industrial y sin experiencia previa.
          </p>
          <ul className="hero-pills" aria-label="Características del taller">
            <li>Taller 100% online</li>
            <li>Acceso de por vida</li>
            <li>Sin experiencia previa</li>
          </ul>
        </div>

        <div className="shell hero-stage">
          {/* Columna izquierda: 3 tarjetas compactas de prueba y beneficios */}
          <aside className="hero-side hero-side--left" aria-label="Resumen de resultados">
            <article className="hero-card hero-card--rating">
              <div className="hero-side__stars" aria-label="Calificación 4.9 de 5">
                <Star size={14} fill="currentColor" aria-hidden="true" />
                <Star size={14} fill="currentColor" aria-hidden="true" />
                <Star size={14} fill="currentColor" aria-hidden="true" />
                <Star size={14} fill="currentColor" aria-hidden="true" />
                <Star size={14} fill="currentColor" aria-hidden="true" />
                <span>4.9 / 5</span>
              </div>
              <strong>+1,400 alumnas horneando</strong>
              <p>Resultados reales desde casa, sin local ni deudas.</p>
            </article>

            <article className="hero-card">
              <span className="hero-card__label">Lo que dominas</span>
              <ul className="hero-side__list">
                <li>
                  <Check size={15} strokeWidth={2.3} aria-hidden="true" />
                  <span>Con tu horno casero y utensilios básicos</span>
                </li>
                <li>
                  <Check size={15} strokeWidth={2.3} aria-hidden="true" />
                  <span>5 módulos y +12 recetas probadas</span>
                </li>
                <li>
                  <Check size={15} strokeWidth={2.3} aria-hidden="true" />
                  <span>Calculadora de costos para vender</span>
                </li>
              </ul>
            </article>

            <article className="hero-card hero-card--accent">
              <div className="hero-card__row">
                <Award size={20} aria-hidden="true" />
                <div>
                  <strong>Certificado + Comunidad</strong>
                  <p>Resuelve tus dudas y comparte tus tortas en grupo privado.</p>
                </div>
              </div>
            </article>
          </aside>

          {/* Columna central: Video VSL protagonista (4 / 3) con modo cine fullscreen */}
          <div className="hero-visual" id="testimonios">
            <div
              ref={cinemaRef}
              className={`hero-video-cinema${isFullscreen ? " is-fullscreen" : ""}`}
            >
              {/* Franja izquierda (SOLO visible en Fullscreen) */}
              <div className="hero-video-cinema__side hero-video-cinema__side--left">
                <span className="eyebrow eyebrow--dark">Dulce Inspiración</span>
                <div className="cinema-rating">
                  <div className="cinema-rating__stars" aria-hidden="true">
                    <Star size={15} fill="currentColor" />
                    <Star size={15} fill="currentColor" />
                    <Star size={15} fill="currentColor" />
                    <Star size={15} fill="currentColor" />
                    <Star size={15} fill="currentColor" />
                  </div>
                  <strong>4.9 / 5 · +1,400 alumnas</strong>
                  <span>Resultados reales desde el horno de casa</span>
                </div>
                <ul className="cinema-bullets">
                  <li>
                    <Check size={15} aria-hidden="true" />
                    Método paso a paso desde cero absoluto
                  </li>
                  <li>
                    <Check size={15} aria-hidden="true" />
                    Sin alquilar local ni comprar equipo industrial
                  </li>
                  <li>
                    <Check size={15} aria-hidden="true" />
                    Recetas firmes listas para vender por encargo
                  </li>
                </ul>
                <div className="cinema-seal">
                  <ChefHat size={18} aria-hidden="true" />
                  <span>De cero a tus primeros encargos en casa</span>
                </div>
              </div>

              {/* Marco central del reproductor */}
              <div className="hero-video-cinema__frame">
                {hasHeroVideo ? (
                  <>
                    <video
                      ref={heroVideoRef}
                      src={heroVideo.src}
                      poster={heroVideo.poster}
                      autoPlay
                      muted={heroVideoMuted}
                      loop={false}
                      controls
                      controlsList="nofullscreen"
                      playsInline
                      preload="auto"
                      onVolumeChange={(event) => {
                        const v = event.currentTarget;
                        setHeroVideoMuted(v.muted || v.volume === 0);
                      }}
                      onEnded={handleHeroVideoEnded}
                      aria-label={`Video principal: ${heroVideo.title}`}
                    />
                    {heroVideoMuted && (
                      <button
                        type="button"
                        className="hero-video-cinema__unmute"
                        onClick={handleUnmuteHeroVideo}
                      >
                        <Volume2 size={16} aria-hidden="true" />
                        Activar sonido
                      </button>
                    )}
                    <button
                      type="button"
                      className="hero-video-cinema__fs"
                      onClick={handleToggleFullscreen}
                      aria-label={
                        isFullscreen
                          ? "Salir de pantalla completa"
                          : "Ver en pantalla completa"
                      }
                    >
                      {isFullscreen ? (
                        <>
                          <Minimize2 size={15} aria-hidden="true" />
                          Salir
                        </>
                      ) : (
                        <>
                          <Maximize2 size={15} aria-hidden="true" />
                          Pantalla completa
                        </>
                      )}
                    </button>
                  </>
                ) : (
                  <Image
                    src={heroVideo.poster}
                    alt={heroVideo.alt}
                    fill
                    sizes="(max-width: 1140px) 94vw, 60vw"
                    preload
                  />
                )}
              </div>

              {/* Franja derecha (SOLO visible en Fullscreen) */}
              <div className="hero-video-cinema__side hero-video-cinema__side--right">
                <span className="cinema-offer-badge">
                  <Flame size={14} aria-hidden="true" />
                  Oferta activa hoy
                </span>
                <h3>Asegura tu cupo + 8 bonos gratis</h3>
                <p>
                  Acceso de por vida a los 5 módulos, calculadora de costos,
                  comunidad privada y certificado.
                </p>
                <div className="cinema-meta">
                  <span>
                    <ShieldCheck size={15} aria-hidden="true" />
                    Garantía total de 7 días
                  </span>
                  <span>
                    <span className="pulse-dot" aria-hidden="true" />
                    Quedan solo {spotsLeft} cupos hoy
                  </span>
                </div>
                <button
                  type="button"
                  className="button button--cta button--full"
                  onClick={handleCinemaCtaClick}
                >
                  Quiero mi cupo hoy
                  <ArrowUpRight size={17} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Columna derecha: 3 tarjetas compactas de urgencia, CTA y garantía */}
          <aside className="hero-side hero-side--right" aria-label="Inscripción hoy">
            <article className="hero-card hero-card--urgency">
              <div className="hero-card__urgency-head">
                <span className="pulse-dot" aria-hidden="true" />
                <strong>Oferta activa hoy</strong>
              </div>
              <p>
                Llévate los <strong>8 bonos gratis</strong> · Quedan solo{" "}
                <strong>{spotsLeft} cupos</strong>.
              </p>
              <span className="hero-card__timer">
                <Timer size={13} aria-hidden="true" />
                Cierra en {countdown.hours}:{countdown.minutes}:{countdown.seconds}
              </span>
            </article>

            <article className="hero-card hero-card--cta">
              <span className="hero-card__label">Empieza hoy desde casa</span>
              <p>Acceso inmediato 24/7 para aprender a tu ritmo.</p>
              <a
                className="button button--cta button--full"
                href={heroCtaHref}
                {...heroCtaExternalProps}
              >
                Quiero mi cupo hoy
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            </article>

            <article className="hero-card">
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
            </article>
          </aside>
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

      {/* AVISO DE BLOQUEO VSL HASTA QUE TERMINE EL VIDEO */}
      {!contentUnlocked ? (
        <section className="vsl-lock" aria-live="polite" aria-labelledby="vsl-lock-title">
          <div className="shell">
            <div className="vsl-lock__card">
              <div className="vsl-lock__indicator" aria-hidden="true">
                <span className="vsl-bars">
                  <span />
                  <span />
                  <span />
                </span>
                <span>Video en reproducción</span>
              </div>
              <h2 id="vsl-lock-title" className="title-anim title-anim--pop">
                El resto de la página cargará cuando acabe el video
              </h2>
              <p>
                Mira el video completo arriba para desbloquear el temario
                detallado, los 8 bonos gratuitos, los testimonios de alumnas y
                la inscripción con garantía de 7 días.
              </p>
              {heroVideoMuted && (
                <button
                  type="button"
                  className="button button--cta vsl-lock__btn"
                  onClick={handleUnmuteHeroVideo}
                >
                  <Volume2 size={18} aria-hidden="true" />
                  Activar sonido del video
                </button>
              )}
            </div>
          </div>
        </section>
      ) : (
        <div className="vsl-unlocked-content">
          <main id="contenido">
            {/* 2. PARA QUIÉN ES + QUÉ NO ES + 3 FOTOS + VIDEO LOOP + 1.er CTA */}
            <section
              className="audience section--warm"
              id="para-quien"
              aria-labelledby="audience-title"
            >
              <div className="shell">
                <div className="section-head section-head--split">
                  <div>
                    <span className="eyebrow">¿Es para ti este taller?</span>
                    <h2 id="audience-title" className="title-anim title-anim--underline">
                      Deja de fallar con recetas sueltas.
                      <br />
                      Aprende un método que sí se vende.
                    </h2>
                  </div>
                  <p className="section-head__callout">
                    Pensado para quienes quieren resultados firmes y rentables
                    desde su cocina, sin gastar de más ni perder ingredientes.
                  </p>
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

                    <div
                      className="audience__gallery"
                      aria-label="Ejemplos de postres del taller"
                    >
                      {craftPieces.map((piece, idx) => (
                        <figure
                          key={piece.title}
                          className={`audience__photo${
                            idx === 2 ? " audience__photo--wide-mobile" : ""
                          }`}
                        >
                          <Image
                            src={piece.image}
                            alt={piece.alt}
                            fill
                            sizes="(max-width: 600px) 48vw, 18vw"
                          />
                          <figcaption>{piece.title}</figcaption>
                        </figure>
                      ))}
                    </div>
                  </div>

                  <div className="audience__right">
                    <div className="audience__notfor">
                      <h3>Qué NO es este taller (claridad total)</h3>
                      <ul>
                        {notFor.map((item) => (
                          <li key={item}>
                            <X size={15} aria-hidden="true" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <aside className="mid-cta" aria-label="Resumen de inscripción">
                      <span className="mid-cta__chip">
                        5 módulos · +12 recetas · 8 bonos hoy
                      </span>
                      <h3>
                        Empieza hoy desde cero, con método y acompañamiento.
                      </h3>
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

                    <div className="audience__video-card">
                      <div className="audience__video-frame">
                        {canAutoplay && hasHeroVideo ? (
                          <video
                            src={heroVideo.src}
                            poster={heroVideo.poster}
                            autoPlay
                            muted
                            loop
                            playsInline
                            preload="metadata"
                            aria-label="Vista previa de tortas horneadas en casa"
                          />
                        ) : (
                          <Image
                            src={heroVideo.poster}
                            alt={heroVideo.alt}
                            fill
                            sizes="(max-width: 1020px) 92vw, 38vw"
                          />
                        )}
                      </div>
                      <p className="audience__video-caption">
                        Resultados reales horneados en casa con utensilios
                        básicos.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 3. STACK DE VALOR: 8 BONOS INCLUIDOS (TODAS DEL MISMO TAMAÑO 4×2) */}
            <section className="bonuses" id="bonos" aria-labelledby="bonuses-title">
              <div className="shell">
                <div className="section-head section-head--split">
                  <div>
                    <span className="eyebrow">Incluido hoy sin costo extra</span>
                    <h2 id="bonuses-title" className="title-anim title-anim--underline">
                      8 bonos para hornear con precisión y vender sin improvisar.
                    </h2>
                  </div>
                  <p>
                    Herramientas prácticas para que no te falte nada: desde
                    medidas y temperaturas hasta fotografía, costos, proveedores
                    y comunidad privada.
                  </p>
                </div>

                <div className="bonuses__grid">
                  {bonuses.map((bonus, index) => (
                    <article
                      className={`bonus${bonus.highlight ? " bonus--highlight" : ""}`}
                      key={bonus.title}
                    >
                      <div className="bonus__top">
                        <span className="bonus__number">
                          Bono #{String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="bonus__badge">HOY GRATIS</span>
                        <span className="bonus__icon">
                          <Icon name={bonus.icon} size={20} />
                        </span>
                      </div>
                      <h3>{bonus.title}</h3>
                      <p>{bonus.text}</p>
                      <div className="bonus__foot">
                        <span>Incluido hoy</span>
                        <strong>$0 HOY</strong>
                      </div>
                    </article>
                  ))}
                </div>

                <div className="bonuses__urgency">
                  <p className="bonuses__note">
                    <Flame size={16} aria-hidden="true" />
                    Los 8 bonos se desbloquean gratis solo al asegurar tu cupo
                    hoy (quedan {countdown.hours}:{countdown.minutes}:
                    {countdown.seconds}).
                  </p>
                  <a className="button button--cta" href={offerAnchor}>
                    Quiero mi cupo + los 8 bonos
                    <ArrowDown size={17} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </section>

            {/* 4. MÉTODO EN 3 PASOS + TRANSFORMACIÓN */}
            <section
              className="method section--warm"
              id="metodo"
              aria-labelledby="method-title"
            >
              <div className="shell">
                <div className="section-head section-head--split method__split">
                  <div className="method__head">
                    <div className="method__label">
                      <WhiskMark />
                      <span className="eyebrow">El método en 3 pasos</span>
                    </div>
                    <h2 id="method-title" className="title-anim title-anim--slide">
                      De cero ingresos propios…
                      <br />a tortas que la gente paga feliz.
                    </h2>
                    <p className="method__lead">
                      Seguir recetas sueltas te hace perder tiempo y dinero: una
                      torta sube y otra se hunde, o la crema se corta justo
                      antes de entregar. Aquí sigues una ruta probada en 3
                      etapas claras.
                    </p>
                  </div>

                  <figure className="method__photo-card">
                    <div className="method__photo-wrap">
                      <Image
                        src="/images/recipes/receta-torta-chocolate.webp"
                        alt="Torta de chocolate en capas recién glaseada en casa"
                        fill
                        sizes="(max-width: 1020px) 88vw, 320px"
                      />
                    </div>
                    <figcaption>
                      <strong>Acabados que provocan encargos</strong>
                      <span>Técnica replicable en cualquier horno casero</span>
                    </figcaption>
                  </figure>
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
                  Preparaciones de referencia del estilo de postres que puedes
                  crear y ofrecer por encargo.
                </p>
              </div>
            </section>

            {/* 4B. PRUEBA SOCIAL Y TESTIMONIOS PAS (ANTES -> PROCESO -> DESPUÉS) */}
            <section
              className="social-proof"
              id="testimonios-social"
              aria-labelledby="social-title"
            >
              <div className="shell">
                <div className="section-head section-head--split">
                  <div>
                    <span className="eyebrow">Prueba social real</span>
                    <h2 id="social-title" className="title-anim title-anim--slide">
                      Historias reales de alumnas que empezaron desde cero en su
                      cocina.
                    </h2>
                  </div>

                  <div className="social-summary-card">
                    <div className="social-summary-card__top">
                      <strong>4.9</strong>
                      <div>
                        <div className="social-summary-card__stars" aria-hidden="true">
                          <Star size={15} fill="currentColor" />
                          <Star size={15} fill="currentColor" />
                          <Star size={15} fill="currentColor" />
                          <Star size={15} fill="currentColor" />
                          <Star size={15} fill="currentColor" />
                        </div>
                        <span>+1,400 alumnas satisfechas</span>
                      </div>
                    </div>
                    <p>
                      Sin local, sin deudas y avanzando a su propio ritmo desde
                      casa.
                    </p>
                  </div>
                </div>

                <div className="social-grid">
                  {writtenTestimonials.map((item) => (
                    <article className="testimonial-card" key={item.name}>
                      <div className="testimonial-card__head">
                        <div>
                          <h3>{item.name}</h3>
                          <span>{item.location}</span>
                        </div>
                        <span className="testimonial-card__tag">{item.tag}</span>
                      </div>
                      <div className="testimonial-card__body">
                        <p>
                          <strong>Antes:</strong> {item.before}
                        </p>
                        <p>
                          <strong>Proceso:</strong> {item.process}
                        </p>
                        <p>
                          <strong>Después:</strong> {item.after}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>

                <div className="whatsapp-proofs">
                  {whatsappProofs.map((proof) => (
                    <figure className="whatsapp-proof" key={proof.image}>
                      <div className="whatsapp-proof__media">
                        <Image
                          src={proof.image}
                          alt={proof.alt}
                          fill
                          sizes="(max-width: 760px) 92vw, 44vw"
                        />
                      </div>
                      <figcaption>{proof.caption}</figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            </section>

            {/* 5. TEMARIO EN GRILLA SIMÉTRICA 2×3 (TODOS ABIERTOS POR DEFECTO) */}
            <section
              className="program section--warm"
              id="programa"
              aria-labelledby="program-title"
            >
              <div className="shell">
                <div className="program__top">
                  <div className="program__intro">
                    <span className="eyebrow">Temario del taller</span>
                    <h2 id="program-title" className="title-anim title-anim--underline">
                      5 módulos paso a paso, de tu primer batido a tus primeros
                      encargos.
                    </h2>
                    <p>
                      Un recorrido ordenado para dominar las bases, lograr
                      cremas firmes y entregar tortas con acabados prolijos
                      desde tu cocina.
                    </p>
                  </div>

                  <div className="program__side">
                    <div className="program__badge">
                      <span aria-hidden="true">0</span>
                      <div>
                        <strong>Sin experiencia previa</strong>
                        <p>
                          Empiezas por lo básico y avanzas hasta más de 12
                          recetas y técnicas rentables.
                        </p>
                      </div>
                    </div>
                    <div className="program__toolbar">
                      <span>5 módulos expandidos</span>
                      <button
                        type="button"
                        className="program__expand"
                        onClick={toggleAllModules}
                      >
                        {allModulesOpen ? "Contraer todos" : "Expandir todos"}
                      </button>
                    </div>
                  </div>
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

                  {/* 6ta tarjeta para cerrar la grilla simétrica 2×3 */}
                  <article className="program__result-card">
                    <span className="eyebrow eyebrow--dark">
                      Resultado del taller
                    </span>
                    <h3>Lista para hornear y recibir pedidos en casa</h3>
                    <p>
                      Al terminar los 5 módulos tendrás tus recetas dominadas,
                      tus costos calculados y tu certificado de finalización.
                    </p>
                    <a
                      className="button button--cta button--full"
                      href={offerAnchor}
                    >
                      Quiero empezar hoy
                      <ArrowDown size={17} aria-hidden="true" />
                    </a>
                  </article>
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
                <h2 id="brand-title" className="title-anim title-anim--tilt">
                  Un gusto por hornear que se convierte en tu propio sustento.
                </h2>
                <p>
                  Dulce Inspiración nació con una idea clara: que hornear en
                  casa no dependa de la suerte ni de gastar dinero en recetas
                  que fallan. Lo que empezó en una cocina pequeña se transformó
                  en un método práctico paso a paso.
                </p>
                <p>
                  Hoy el taller acompaña a cientos de mujeres que aprenden a su
                  ritmo, con clases directas y una comunidad que celebra cada
                  torta terminada y cada primer encargo.
                </p>
                <ul className="check-list">
                  <li>
                    <Check size={16} aria-hidden="true" />
                    Clases cortas, claras y repetibles
                  </li>
                  <li>
                    <Check size={16} aria-hidden="true" />
                    Acompañamiento real en comunidad privada
                  </li>
                  <li>
                    <Check size={16} aria-hidden="true" />
                    Enfoque práctico para disfrutar o emprender
                  </li>
                </ul>
                <span className="brand-story__signature">
                  Cada torta abre una nueva oportunidad.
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
                      Se otorga al completar el programa de formación en
                      repostería y creación de tortas.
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
                  <h2 id="access-title" className="title-anim title-anim--tilt">
                    Tu taller, cuando tú puedas.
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
                  <h2 id="enroll-title" className="title-anim title-anim--glow">
                    ¿Seguirás esperando un trabajo o crearás tus propios
                    ingresos hoy?
                  </h2>
                  <p>
                    Empieza desde cero y a tu ritmo en tu propia cocina. Al
                    confirmar tu inscripción recibes acceso inmediato de por
                    vida y los 8 bonos sin costo extra.
                  </p>
                </div>

                <div className="enroll__stage">
                  {/* Columna izquierda del checkout: valor del curso y bonos */}
                  <div className="enroll__side enroll__side--left">
                    <article className="enroll-card">
                      <span className="enroll-card__chip">Curso completo</span>
                      <h3>5 módulos en video HD + 12 recetas</h3>
                      <p>
                        Desde batidos base y cremas firmes hasta decoración
                        prolija y empaque para entregar sin miedo.
                      </p>
                      <ul className="enroll-card__list">
                        <li>
                          <Check size={14} aria-hidden="true" />
                          Acceso inmediato 24/7 de por vida
                        </li>
                        <li>
                          <Check size={14} aria-hidden="true" />
                          Sin pagos mensuales ni renovaciones
                        </li>
                      </ul>
                    </article>

                    <article className="enroll-card enroll-card--gold">
                      <span className="enroll-card__chip enroll-card__chip--gold">
                        Gratis solo hoy ($0)
                      </span>
                      <h3>8 bonos exclusivos desbloqueados</h3>
                      <p>
                        Te llevas la Calculadora de Costos, Recetario de
                        cabecera, Guía de temperaturas, Fotografía con celular y
                        lista de proveedores.
                      </p>
                    </article>

                    <article className="enroll-card">
                      <div className="enroll-card__icon-row">
                        <Award size={20} aria-hidden="true" />
                        <div>
                          <h3>Certificado + Comunidad</h3>
                          <p>
                            Acompañamiento real para resolver tus dudas y
                            certificado al completar el taller.
                          </p>
                        </div>
                      </div>
                    </article>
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
                        <strong className="offer-checklist__tag">
                          Incluido
                        </strong>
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

                  {/* Columna derecha del checkout: retorno, garantía y prueba social */}
                  <div className="enroll__side enroll__side--right">
                    <article className="enroll-card enroll-card--gold">
                      <span className="enroll-card__chip enroll-card__chip--gold">
                        Recupera tu inversión
                      </span>
                      <h3>Empieza a vender desde tu cocina</h3>
                      <p>
                        Con tus primeros 2 o 3 encargos de cumpleaños o cupcakes
                        en casa ya puedes recuperar tu inscripción y generar
                        ingresos propios.
                      </p>
                    </article>

                    <article className="enroll-card">
                      <div className="enroll-card__icon-row">
                        <ShieldCheck size={22} aria-hidden="true" />
                        <div>
                          <h3>Garantía total de 7 días</h3>
                          <p>
                            Prueba las clases y descarga los bonos sin riesgo.
                            Si no te convence, te devolvemos el 100%.
                          </p>
                        </div>
                      </div>
                    </article>

                    <article className="enroll-card">
                      <div className="enroll-card__stars" aria-label="4.9 de 5 estrellas">
                        <Star size={14} fill="currentColor" aria-hidden="true" />
                        <Star size={14} fill="currentColor" aria-hidden="true" />
                        <Star size={14} fill="currentColor" aria-hidden="true" />
                        <Star size={14} fill="currentColor" aria-hidden="true" />
                        <Star size={14} fill="currentColor" aria-hidden="true" />
                        <span>4.9 / 5 · +1,400 alumnas</span>
                      </div>
                      <p className="enroll-card__quote">
                        “Con mi primera torta de chocolate me pidieron 4
                        encargos esa misma semana. Por fin dejé de perder
                        ingredientes.”
                      </p>
                      <span className="enroll-card__author">
                        — Carolina M., alumna en Bogotá
                      </span>
                    </article>
                  </div>
                </div>
              </div>
            </section>

            {/* 8. GARANTÍA A ANCHO COMPLETO CON TARJETA DE ACCIÓN */}
            <section className="guarantee" aria-labelledby="guarantee-title">
              <div className="shell guarantee__grid">
                <div className="guarantee__seal-wrap">
                  <Image
                    src="/images/trust/garantia-7-dias-1-1-1.webp"
                    alt="Sello de garantía de satisfacción por 7 días"
                    width={176}
                    height={176}
                    className="guarantee__seal-img"
                  />
                </div>
                <div className="guarantee__copy">
                  <span className="eyebrow">Riesgo cero</span>
                  <h2 id="guarantee-title" className="title-anim title-anim--tilt">
                    Sin miedo a perder tu dinero: pruébalo 7 días sin riesgo.
                  </h2>
                  <p>
                    Entra al taller, revisa los 5 módulos, descarga los 8 bonos
                    y hornea tu primera receta en casa con total tranquilidad.
                  </p>
                  <p>
                    Tienes 7 días completos desde la compra. Si consideras que
                    no cumple tus expectativas, solicitas el reembolso y te
                    devolvemos el 100% de tu dinero, sin preguntas.
                  </p>
                </div>
                <aside className="guarantee__action" aria-label="Inscripción protegida">
                  <span className="guarantee__shield">
                    <ShieldCheck size={18} aria-hidden="true" />
                    100% protegido
                  </span>
                  <h3>Tu inversión está respaldada desde el primer día</h3>
                  <p>
                    Prueba las clases por dentro sin presión. Si no te convence,
                    recuperas cada centavo.
                  </p>
                  <a
                    className="button button--cta button--full"
                    href={resolvedEnrollHref}
                    {...externalLinkProps}
                  >
                    Inscribirme sin riesgo
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                </aside>
              </div>
            </section>

            {/* 9. FAQ EN GRILLA SIMÉTRICA 2×5 (9 PREGUNTAS + 1 TARJETA SOPORTE) */}
            <section
              className="faq shell"
              id="preguntas"
              aria-labelledby="faq-title"
            >
              <div className="faq__top">
                <div className="faq__intro">
                  <span className="eyebrow">Preguntas frecuentes</span>
                  <h2 id="faq-title" className="title-anim title-anim--pop">
                    Resolvemos tus dudas antes de empezar.
                  </h2>
                </div>
                <p className="faq__lead">
                  Todo lo que necesitas saber sobre acceso, materiales, moneda
                  local y garantía para inscribirte con seguridad hoy.
                </p>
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

                {/* 10ma tarjeta para cerrar la grilla simétrica 2×5 */}
                <article className="faq__support-card">
                  <span className="eyebrow">Soporte directo</span>
                  <h3>¿Tu duda no está en la lista?</h3>
                  <p>
                    Escríbenos por WhatsApp y te orientamos sobre el contenido,
                    los bonos o el pago en tu moneda antes de inscribirte.
                  </p>
                  <a
                    className="button button--whatsapp button--full"
                    href={whatsappHref || resolvedEnrollHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle size={18} aria-hidden="true" />
                    Hablar por WhatsApp
                  </a>
                </article>
              </div>
            </section>

            {/* 10. CIERRE EMOCIONAL */}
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
                <span className="kicker kicker--light">Tu decisión hoy</span>
                <h2 id="final-title" className="title-anim title-anim--glow">
                  No dejes pasar otro mes igual. Tus primeros ingresos empiezan
                  hoy.
                </h2>
                <p>
                  Aprende a hornear tortas rentables desde tu cocina, a tu ritmo
                  y con el respaldo de una comunidad que te acompaña paso a
                  paso.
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
                  Acceso inmediato de por vida · 8 bonos gratis hoy · Garantía
                  de 7 días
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
                Taller online de repostería · Hecho en casa, explicado con
                calma.
              </p>
            </div>
            <div className="shell footer__legal">
              <span>© 2026 Dulce Inspiración</span>
              <p>
                {hasCheckout
                  ? "Comercializado vía Hotmart (plataforma de pagos) · "
                  : ""}
                No forma parte de Meta Inc. · Certificado de finalización no
                oficial.
              </p>
            </div>
          </footer>

          <FloatingCta
            href={resolvedEnrollHref}
            isExternal={isExternalEnroll}
            countdown={countdown}
            spotsLeft={spotsLeft}
          />
        </div>
      )}
    </div>
  );
}
