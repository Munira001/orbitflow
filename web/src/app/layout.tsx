import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "OrbitFlow — Programmable Treasury & x402 Rails on Stellar",
  description:
    "Institutional smart treasury, Protocol 30 muxed customer accounts, automated revenue splits, and on-chain AI agent spending controls on Stellar.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <body className="font-sans bg-[#FAFAF9] text-[#111113] dark:bg-[#0A0A0B] dark:text-[#F4F4F5] transition-colors duration-150">
        {children}
      </body>
    </html>
  );
}
