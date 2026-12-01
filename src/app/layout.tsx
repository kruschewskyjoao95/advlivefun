import type { Metadata } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "JurisAdv | Conexão jurídica com responsabilidade",
    template: "%s | JurisAdv",
  },
  description:
    "Proposta de mural jurídico com resumo autorizado, até dois contatos e conversas privadas, atualmente em validação.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} ${newsreader.variable} h-full antialiased`}
    >
      <head>
        <meta name="text-scale" content="scale" />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
