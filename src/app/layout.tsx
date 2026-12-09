import type { Metadata } from "next";
import { Geist, Newsreader } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "JurisAdv | Dúvidas jurídicas em sigilo",
    template: "%s | JurisAdv",
  },
  description:
    "Feed de dúvidas jurídicas em teste local: resumo minimizado, até dois contatos e conversas privadas entre a pessoa e cada advogado.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${newsreader.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
