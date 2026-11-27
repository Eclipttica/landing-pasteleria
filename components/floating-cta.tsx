"use client";

import { ArrowUpRight, Timer } from "lucide-react";
import { useEffect, useState } from "react";
import { hasFixedPrice, site } from "@/lib/site";

export function FloatingCta({
  href,
  isExternal,
  countdown,
  spotsLeft,
}: {
  href: string;
  isExternal: boolean;
  countdown: { hours: string; minutes: string; seconds: string };
  spotsLeft: number;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("inicio");
    const offer = document.getElementById("inscripcion");
    const footer = document.querySelector<HTMLElement>(".footer");

    let heroVisible = true;
    let offerVisible = false;
    let footerVisible = false;

    const update = () => {
      const scrolledPastHero = hero ? !heroVisible : window.scrollY > 560;
      setVisible(scrolledPastHero && !offerVisible && !footerVisible);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === hero) heroVisible = entry.isIntersecting;
          if (entry.target === offer) offerVisible = entry.isIntersecting;
          if (entry.target === footer) footerVisible = entry.isIntersecting;
        }
        update();
      },
      { threshold: 0.08 },
    );

    if (hero) observer.observe(hero);
    if (offer) observer.observe(offer);
    if (footer) observer.observe(footer);
    update();

    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={`sticky-cta${visible ? " is-visible" : ""}`}
      role="region"
      aria-label="Acceso rápido a la inscripción"
    >
      <div className="shell sticky-cta__inner">
        <div className="sticky-cta__info">
          <strong className="sticky-cta__title">
            {site.name} · +8 bonos gratis
          </strong>
          <div className="sticky-cta__meta">
            <span className="sticky-cta__spots">
              <span className="pulse-dot" aria-hidden="true" />
              Solo {spotsLeft} cupos hoy
            </span>
            <span className="sticky-cta__timer">
              <Timer size={13} aria-hidden="true" />
              {countdown.hours}:{countdown.minutes}:{countdown.seconds}
            </span>
          </div>
        </div>

        <a
          href={href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="button button--cta sticky-cta__btn floating-cta"
          aria-label={
            hasFixedPrice
              ? `Inscribirme ahora por ${site.pricing.current} ${site.pricing.currencyLabel}`
              : "Quiero mi cupo hoy"
          }
        >
          <span>
            {hasFixedPrice
              ? `Inscribirme por ${site.pricing.current} ${site.pricing.currencyLabel}`
              : "Quiero mi cupo hoy"}
          </span>
          <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
