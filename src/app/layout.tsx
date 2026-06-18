import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Vem de Búfalo",
  description:
    "Marketplace local de delivery para Soure e Salvaterra, na Ilha do Marajó.",
  applicationName: "Vem de Búfalo",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Vem de Búfalo",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#E85D04",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}
