import type { Metadata } from "next"
import "./globals.css"
import "./public-pages.css"
import "@/landing/landing.css"
import "@/landing/components/uleam-sections.css"

export const metadata: Metadata = {
  title: "Centro de Convenciones del Pacífico | ULEAM",
  description: "Un espacio institucional en Manta para encuentros, ideas y eventos.",
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  openGraph: {
    siteName: "Centro de Convenciones del Pacífico · ULEAM",
    locale: "es_EC",
    type: "website",
  },
  icons: { icon: "/media/logo-ccp.png" },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}</body></html>
}
