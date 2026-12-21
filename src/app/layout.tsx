import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PlayDoc — Simulador Gamificado de Decisões",
  description:
    "Transforme PDFs, manuais e termos de uso chatos em um jogo rápido de 5 situações reais para entender as regras na prática.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased selection:bg-indigo-100 selection:text-indigo-900">
        {children}
      </body>
    </html>
  );
}
