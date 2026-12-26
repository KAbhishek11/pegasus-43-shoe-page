import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Preloaded, with an Arial fallback resized to Archivo's measurements so text
// barely changes when the font arrives.
const archivo = localFont({
  src: "../node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
  display: "swap",
  preload: true,
  adjustFontFallback: "Arial",
  variable: "--font-archivo",
});

export const metadata: Metadata = {
  title: "Nike Pegasus 43",
  description: "Choose your size in the Nike Pegasus 43.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable}>
      <body className="bg-white font-sans text-black antialiased">{children}</body>
    </html>
  );
}
