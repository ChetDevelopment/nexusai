import type { Metadata } from "next";
import { Inter, Sora, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const sora = Sora({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "NexusAI Marketplace — Premium AI Tool Subscriptions",
    template: "%s | NexusAI Marketplace",
  },
  description:
    "Access premium AI tools at discounted rates. ChatGPT Plus, Claude Pro, Midjourney, and more — all in one place with enterprise-grade security.",
  keywords: [
    "AI subscriptions",
    "ChatGPT Plus",
    "Claude Pro",
    "Midjourney",
    "AI tools marketplace",
    "premium AI access",
  ],
  openGraph: {
    title: "NexusAI Marketplace — Premium AI Tool Subscriptions",
    description:
      "Access premium AI tools at discounted rates. ChatGPT Plus, Claude Pro, Midjourney, and more.",
    type: "website",
    siteName: "NexusAI Marketplace",
  },
  twitter: {
    card: "summary_large_image",
    title: "NexusAI Marketplace",
    description:
      "Access premium AI tools at discounted rates. ChatGPT Plus, Claude Pro, Midjourney, and more.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${sora.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider>
            {children}
          </TooltipProvider>
          <Toaster richColors closeButton position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
