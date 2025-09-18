import type React from "react"
import type { Metadata, Viewport } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import { AuthProvider } from "@/lib/auth"
import "./globals.css"

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#f97316",
}

export const metadata: Metadata = {
  title: "Civic Reporter - Report & Resolve Civic Issues",
  description:
    "India's most advanced AI-powered civic engagement platform. Report issues, track resolutions, and build better communities through transparent governance.",
  generator: "Civic Reporter",
  keywords: "civic reporting, government, India, issues, community, transparency",
  authors: [{ name: "Government of India" }],
  creator: "Civic Reporter",
  publisher: "Government of India",
  robots: "index, follow",
  openGraph: {
    title: "Civic Reporter - Transforming India's Civic Engagement",
    description: "Report civic issues, track resolutions, and build better communities through transparent governance.",
    type: "website",
    locale: "en_IN",
    siteName: "Civic Reporter",
  },
  twitter: {
    card: "summary_large_image",
    title: "Civic Reporter - Report & Resolve Civic Issues",
    description: "India's most advanced civic engagement platform for transparent governance.",
  },
  manifest: "/manifest.json",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Civic Reporter" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-TileColor" content="#f97316" />
        <meta name="msapplication-tap-highlight" content="no" />
      </head>
      <body className="font-sans antialiased">
        <AuthProvider>
          <Suspense fallback={<div>Loading...</div>}>
            {children}
            <Analytics />
          </Suspense>
        </AuthProvider>
      </body>
    </html>
  )
}
