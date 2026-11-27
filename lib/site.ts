export const site = {
  name: "Dulce Inspiración",
  tagline: "Taller online de repostería",
  whatsappNumber: "573000000000",
  whatsappMessage:
    "Hola, quiero información del taller de repostería de Dulce Inspiración.",
  hotmartUrl: "",
  heroCtaTarget: "offer" as "offer" | "checkout",
  passUtmsToCheckout: true,
  pricing: {
    // Dejar vacío para mostrar inscripción asistida por WhatsApp; p. ej. "$47"
    current: "",
    currencyLabel: "USD",
  },
  fomo: {
    initialSpots: 7,
    minSpots: 3,
    dropAfterSeconds: 45,
    evergreenHours: 24,
  },
};

const whatsappDigits = site.whatsappNumber.replace(/\D/g, "");

export const whatsappHref = whatsappDigits
  ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(site.whatsappMessage)}`
  : "";

export const enrollHref = site.hotmartUrl || whatsappHref || "#inscripcion";

export const isExternalEnroll = /^https?:\/\//.test(enrollHref);

export const offerAnchor = "#inscripcion";

export const hasCheckout = Boolean(site.hotmartUrl);

export const hasFixedPrice = Boolean(site.pricing.current.trim());

export function withTrackingParams(baseUrl: string, search: string): string {
  if (!site.passUtmsToCheckout || !search || !/^https?:\/\//.test(baseUrl)) {
    return baseUrl;
  }
  const incoming = new URLSearchParams(search);
  const utmEntries = [...incoming.entries()].filter(([k]) =>
    k.startsWith("utm_"),
  );
  if (utmEntries.length === 0) return baseUrl;

  const target = new URL(baseUrl);
  for (const [k, v] of utmEntries) {
    if (!target.searchParams.has(k)) target.searchParams.set(k, v);
  }
  // Atribución estándar de Hotmart (src / sck)
  const source = incoming.get("utm_source");
  const campaign = incoming.get("utm_campaign");
  if (source && !target.searchParams.has("src")) {
    target.searchParams.set("src", source);
  }
  if (campaign && !target.searchParams.has("sck")) {
    target.searchParams.set("sck", campaign);
  }
  return target.toString();
}
