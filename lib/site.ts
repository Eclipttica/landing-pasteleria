export const site = {
  name: "Dulce Inspiración",
  tagline: "Taller online de repostería",
  whatsappNumber: "573000000000",
  whatsappMessage:
    "Hola, quiero información del taller de repostería de Dulce Inspiración.",
  hotmartUrl: "",
};

const whatsappDigits = site.whatsappNumber.replace(/\D/g, "");

const whatsappHref = whatsappDigits
  ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(site.whatsappMessage)}`
  : "";

export const enrollHref = site.hotmartUrl || whatsappHref || "#inscripcion";

export const isExternalEnroll = /^https?:\/\//.test(enrollHref);
