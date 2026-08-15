import {
  DM_Sans,
  Source_Serif_4,
  Roboto_Mono,
  Hanken_Grotesk,
} from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils"
import Header from "@/components/nav/Header"
import { Suspense } from "react"

// const fontSans = DM_Sans({
//   subsets: ["latin"],
//   variable: "--font-sans",
// })

const fontSans = Hanken_Grotesk({
  variable: "--font-hanken-grotesk",
  display: "swap",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
})

const fontSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-serif",
})

const fontMono = Roboto_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        fontSans.variable,
        fontSerif.variable
      )}
    >
      <body>
        <ThemeProvider>
          <Header />
          <Suspense>{children}</Suspense>
        </ThemeProvider>
      </body>
    </html>
  )
}
