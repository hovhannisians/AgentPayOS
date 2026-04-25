import type { Metadata, Viewport } from "next"

import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { Geist_Mono } from "next/font/google"

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-geist-mono",
})

export const metadata: Metadata = {
  title: "AgentPay OS — Lightning payments for AI agents",
  description:
    "Build AI agents that buy services, sell capabilities, and transact instantly using the Lightning Network. The payments layer for the agent economy.",
  generator: "v0.app",
  openGraph: {
    title: "AgentPay OS — Lightning payments for AI agents",
    description:
      "The payments layer for the agent economy. Pay-per-request APIs, agent-to-agent transactions, instant micropayments.",
    type: "website",
  },
  icons: {
    icon: [
      { url: "/icon-light-32x32.png", media: "(prefers-color-scheme: light)" },
      { url: "/icon-dark-32x32.png", media: "(prefers-color-scheme: dark)" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-icon.png",
  },
}

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  colorScheme: "dark",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`dark bg-background ${geistMono.variable}`}>
      <body className="font-mono antialiased bg-background text-foreground selection:bg-lightning selection:text-background">
        {children}
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
