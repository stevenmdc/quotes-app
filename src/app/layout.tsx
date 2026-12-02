import type { Metadata } from "next";
import { Inter, Playfair_Display, Roboto_Condensed } from "next/font/google";
import "./globals.css";

const quoteFont = Roboto_Condensed({
  variable: "--font-quote",
  subsets: ["latin"],
});

const interfaceFont = Inter({
  variable: "--font-interface",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const serifFont = Playfair_Display({
  variable: "--font-serif-quote",
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  title: "Citations de Warren Buffett",
  description: "Un diaporama de citations de Warren Buffett en français et en anglais.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${quoteFont.variable} ${interfaceFont.variable} ${serifFont.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
