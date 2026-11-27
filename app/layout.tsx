import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Fraunces, Manrope } from "next/font/google";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Dulce Inspiración — Taller online de repostería desde cero",
  description:
    "Aprende repostería paso a paso: medidas, temperaturas y técnicas para hornear tortas y postres con resultados perfectos. Taller online con bonos y garantía de 7 días.",
  openGraph: {
    title: "Dulce Inspiración — Taller online de repostería",
    description:
      "De tus primeras recetas a crear tortas para cada celebración. Clases paso a paso, acceso de por vida y bonos incluidos.",
    images: [
      {
        url: "/images/brand/og-dulce-inspiracion.jpg",
        width: 1200,
        height: 630,
        alt: "Galleta de chocolate partida a la mitad con caramelo derretido",
      },
    ],
    locale: "es_ES",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dulce Inspiración — Taller online de repostería",
    description:
      "Hornea sin miedo: aprende repostería paso a paso, a tu ritmo.",
    images: ["/images/brand/og-dulce-inspiracion.jpg"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body
        className={`${display.variable} ${sans.variable}`}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
