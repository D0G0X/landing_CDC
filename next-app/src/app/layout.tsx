import { esES } from "@clerk/localizations"
import { ClerkProvider } from "@clerk/nextjs"
import type { Metadata } from "next"
import "./globals.css"
import "./public-pages.css"
import "../../../src/landing.css"
import "../../../src/components/uleam-sections.css"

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

const clerkAppearance = {
  variables: {
    colorPrimary: "#1f2228",
    colorText: "#32363f",
    colorTextSecondary: "#76726b",
    colorBackground: "#faf8f5",
    colorInputBackground: "#f4f2ee",
    colorInputText: "#1f2228",
    borderRadius: "2px",
    fontFamily: '"Manrope", system-ui, sans-serif',
  },
  elements: {
    card: "shadow-none border border-[#32363f26] bg-[#faf8f5]",
    headerTitle: "font-semibold tracking-tight text-[#1f2228]",
    headerSubtitle: "text-[#76726b]",
    formButtonPrimary:
      "bg-[#1f2228] hover:bg-[#32363f] text-[#f4f2ee] text-xs font-semibold uppercase tracking-[0.14em] min-h-11 shadow-none",
    socialButtonsBlockButton:
      "border-[#32363f26] bg-[#f4f2ee] hover:bg-[#eae6de] text-[#1f2228] shadow-none",
    formFieldInput: "border-[#32363f2b] focus:border-[#a8895a] shadow-none",
    footerActionLink: "text-[#8f7449] hover:text-[#1f2228]",
  },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <ClerkProvider localization={esES} appearance={clerkAppearance}>
      <html lang="es">
        <body>{children}</body>
      </html>
    </ClerkProvider>
  )
}
