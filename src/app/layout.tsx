import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Çiçek Açsın — Etkileşimli Çiçek Bahçesi",
  description:
    "Ekrana dokun, her dokunuşta yeni bir çiçek açsın. Kişisel notunu ekle ve sevdiklerinle paylaş.",
  openGraph: {
    title: "Çiçek Açsın",
    description: "Senin için açan dijital çiçek bahçesi.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
