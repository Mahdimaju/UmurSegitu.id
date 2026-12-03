import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const plusJakarta = localFont({
  src: "./fonts/plus-jakarta-sans-latin.woff2",
  variable: "--font-jakarta",
  weight: "400 800",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "./fonts/jetbrains-mono-latin.woff2",
  variable: "--font-jetbrains",
  weight: "400 700",
  display: "swap",
});

export const metadata: Metadata = {
  title: "UmurSegitu.id | Komparasi Persentil Penghasilan Anonim Indonesia",
  description:
    "Bandingkan penghasilan dan tabunganmu secara anonim dengan orang seumuran di kotamu. Tanpa login, berbasis kurva UMR dan data anonim Indonesia.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-canvas text-primary flex flex-col">
        <a href="#main-content" className="skip-link">
          Loncat ke konten utama
        </a>
        {children}
      </body>
    </html>
  );
}
