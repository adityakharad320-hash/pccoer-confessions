import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PCCOE&R Confessions",
  description: "Anonymous confession wall for PCCOE&R students",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <footer className="mt-auto space-y-2 border-t p-6 text-center text-sm">
          <nav className="flex flex-wrap justify-center gap-x-4 gap-y-2 underline">
            <Link href="/rules">Rules</Link>
            <Link href="/removal">Remove a post</Link>
            <Link href="/privacy">Privacy</Link>
          </nav>
          <p>
            If you&apos;re struggling, iCall:{" "}
            <a href="tel:9152987821" className="underline">
              9152987821
            </a>
          </p>
        </footer>
      </body>
    </html>
  );
}
