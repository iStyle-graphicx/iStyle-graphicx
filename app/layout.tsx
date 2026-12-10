import type React from "react"
import type { Metadata } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import { Suspense } from "react"
import { ErrorBoundary } from "@/components/error-boundary"
import { OfflineIndicator } from "@/components/offline-indicator"
import { FullScreenLoading } from "@/components/loading-fallback"
import { Toaster } from "@/components/ui/toaster"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: "TruGoVan - Reliable Local Deliveries",
  description:
    "TruGoVan connects customers with reliable local drivers for convenient parcel and hardware deliveries across South Africa.",
  generator: "TruGoVan Delivery App",
  keywords: "TruGoVan, delivery, hardware materials, transportation, South Africa, Pretoria, drivers, logistics",
  authors: [{ name: "TruGoVan" }],
  creator: "TruGoVan",
  publisher: "TruGoVan",
  robots: "index, follow",
  openGraph: {
    title: "TruGoVan - Reliable Local Deliveries",
    description: "Reliable drivers for seamless transportation of your hardware materials",
    type: "website",
    locale: "en_ZA",
    siteName: "TruGoVan",
  },
  twitter: {
    card: "summary_large_image",
    title: "TruGoVan - Reliable Local Deliveries",
    description: "Reliable drivers for seamless transportation of your hardware materials",
  },
  applicationName: "TruGoVan",
  category: "business",
  classification: "Delivery & Logistics",
  other: {
    company: "VanGo Delivery (PTY) Ltd.",
    version: "1.1.0",
    copyright: "© 2025 VanGo Delivery (PTY) Ltd. All rights reserved.",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} antialiased dark`}>
      <head>
        <link rel="icon" type="image/png" href="/trugovan-logo.png" />
        <link rel="apple-touch-icon" href="/trugovan-logo.png" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#062f55" />
        <meta name="msapplication-TileColor" content="#062f55" />
        <meta name="application-name" content="TruGoVan" />
        <meta name="apple-mobile-web-app-title" content="TruGoVan" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="format-detection" content="telephone=no" />

        <link rel="preload" href="/trugovan-logo.png" as="image" />

        {/* DNS prefetch for external resources */}
        <link rel="dns-prefetch" href="//fonts.googleapis.com" />
      </head>
      <body className="font-sans">
        <ErrorBoundary>
          <Suspense fallback={<FullScreenLoading />}>{children}</Suspense>
          <OfflineIndicator />
          <Toaster />
        </ErrorBoundary>
      </body>
    </html>
  )
}
