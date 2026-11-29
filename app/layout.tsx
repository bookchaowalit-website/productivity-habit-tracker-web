import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { socialCard } from "../lib/social-card";

// The font variable sits on <html>: the App shell tokens live on :root and read it from there.
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

const SOCIAL_CARD = socialCard("https://habit-tracker.bookchaowalit.com");

export const metadata: Metadata = {
  title: "Habits | Bookchaowalit",
  description: "Tick off small daily habits and see the last 14 days. Saved in this browser only.",
  openGraph: { type: "website", url: "/", title: "Habits | Bookchaowalit", description: "Tick off small daily habits and see the last 14 days. Saved in this browser only.", ...SOCIAL_CARD.openGraph },
  twitter: SOCIAL_CARD.twitter,
  metadataBase: new URL("https://habit-tracker.bookchaowalit.com"),
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={geistSans.variable}>
      <body>
        {children}
      </body>
    </html>
  );
}
