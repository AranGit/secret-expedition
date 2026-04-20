import type { Metadata } from "next";
import { MedievalSharp, VT323, Silkscreen } from "next/font/google";
import "./globals.css";
import { AudioProvider } from "@/context/AudioContext";
import { AudioSettings } from "@/components/AudioSettings";

const medievalSharp = MedievalSharp({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400"],
});

const vt323 = VT323({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400"],
});

const silkscreen = Silkscreen({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "Secret Expedition — Medieval Dungeon Crawler",
  description:
    "Lead your party through a cursed dungeon. The Knight moves blind while Specialists see different layers of danger and treasure.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${medievalSharp.variable} ${vt323.variable} ${silkscreen.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <AudioProvider>
          {children}
          <AudioSettings />
        </AudioProvider>
      </body>
    </html>
  );
}
