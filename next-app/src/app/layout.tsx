import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Centro de Convenciones ULEAM",
  description: "Un espacio para conectar ideas y personas en Manta, Manabí.",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}</body></html>
}
