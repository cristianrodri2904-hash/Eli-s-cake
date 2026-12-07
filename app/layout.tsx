import type { Metadata, Viewport } from "next";
import { Montserrat, Playfair_Display, Great_Vibes } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });
const script = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-script", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} · Repostería artesanal en Honduras`, template: `%s · ${site.name}` },
  description:
    "Pasteles personalizados, panadería y postres artesanales hechos con amor. Pide en línea con envío a domicilio o recoge en tienda.",
  keywords: ["repostería", "pasteles", "Honduras", "postres", "panadería", "cheesecake", "pasteles de boda"],
  openGraph: {
    title: `${site.name} · Repostería artesanal`,
    description: "Pasteles, panadería y postres hechos con amor.",
    images: ["/images/products/variedad-vitrina.webp"],
    locale: "es_HN",
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#f5ebf8" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${montserrat.variable} ${playfair.variable} ${script.variable}`}>
      <body>{children}</body>
    </html>
  );
}
