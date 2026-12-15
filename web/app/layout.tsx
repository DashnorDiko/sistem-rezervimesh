import type { Metadata, Viewport } from "next";
import { DM_Serif_Display, Inter, Spline_Sans_Mono } from "next/font/google";
import "./globals.css";

// TODO(auth): how users sign in is still undecided (see README, "Pyetje të hapura" #5).
// Protected areas: /stafi, /banak, /dega, /portali. Public: the rest.

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

const dmSerif = DM_Serif_Display({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--font-dm-serif",
  display: "swap",
});

const splineMono = Spline_Sans_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-spline-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Kurdo",
    template: "%s · Kurdo",
  },
  description:
    "Rezervo ku do, kur do: restorante, berberë dhe biznese shërbimi në Tiranë.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f8f6f0",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sq" className={`${inter.variable} ${dmSerif.variable} ${splineMono.variable}`}>
      <body className="min-h-dvh bg-canvas text-ink">{children}</body>
    </html>
  );
}
