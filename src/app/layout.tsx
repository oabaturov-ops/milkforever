import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { NavigationProvider } from "@/lib/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
});

export const metadata: Metadata = {
  title: "Ферма Под Ключ | Строительство молочных ферм под ключ",
  description:
    "Проектирование, строительство и сопровождение молочных ферм. Подбор оборудования, помощь с субсидиями. Пермь и регионы.",
  keywords: [
    "ферма под ключ",
    "молочная ферма",
    "строительство ферм",
    "проектирование ферм",
    "оборудование для ферм",
    "субсидии на ферму",
    "Пермь",
    "Пермский край",
  ],
  authors: [{ name: "Ферма Под Ключ" }],
  openGraph: {
    title: "Ферма Под Ключ | Строительство молочных ферм под ключ",
    description:
      "Проектирование, строительство и сопровождение молочных ферм. Подбор оборудования, помощь с субсидиями. Пермь и регионы.",
    url: "https://agrodir.ru/",
    siteName: "Ферма Под Ключ",
    type: "website",
    locale: "ru_RU",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ферма Под Ключ | Строительство молочных ферм под ключ",
    description:
      "Проектирование, строительство и сопровождение молочных ферм. Подбор оборудования, помощь с субсидиями.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body
        className={`${inter.variable} font-sans antialiased bg-background text-foreground`}
      >
        <ThemeProvider>
          <NavigationProvider>
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          </NavigationProvider>
        </ThemeProvider>
        <Toaster />
      </body>
    </html>
  );
}
