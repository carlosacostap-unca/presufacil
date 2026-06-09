import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PresuFacil",
  description: "Generador de presupuestos para emprendedores y profesionales independientes"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
