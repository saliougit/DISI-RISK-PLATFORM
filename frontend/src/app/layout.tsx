import type { Metadata } from "next"
import { ThemeProvider } from "@/components/layout/theme-provider"
import "./globals.css"

export const metadata: Metadata = {
  title: "DISI Risk Manager — Plateforme de Gestion des Risques Cyber",
  description: "Plateforme de gestion des risques cybernétiques — DISI/UCAD",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="font-sans">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
