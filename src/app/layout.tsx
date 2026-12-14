import type { Metadata } from "next";
import { Caveat, IBM_Plex_Mono, Newsreader } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "PCCOE&R Confessions",
  description: "Anonymous confession wall for PCCOE&R students",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${caveat.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <footer className="mx-auto mt-auto w-full max-w-xl space-y-3 border-t border-foreground/20 px-6 py-10 text-base">
          <nav className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/">Confessions</Link>
            <Link href="/compliments">Compliments</Link>
            <Link href="/rules">Rules</Link>
            <Link href="/removal">Remove a post</Link>
            <Link href="/privacy">Privacy</Link>
          </nav>
          <p>
            If you&apos;re struggling, iCall:{" "}
            <a href="tel:9152987821">
              9152987821
            </a>
          </p>
        </footer>
      </body>
    </html>
  );
}
