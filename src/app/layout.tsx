import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TryOut PKSE UNRI — Simulasi UTBK-SNBT",
  description:
    "Simulasi Try Out UTBK-SNBT PKSE UNRI berisi 170 soal dalam 7 subtes lengkap dengan rapor skor dan pembahasan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
