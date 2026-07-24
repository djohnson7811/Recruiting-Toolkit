import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./charges.css";
import "./resources.css";
import "./enhancements.css";
import "./dbm-submission.css";
import "./gold-font.css";
import "./applemdt.css";
import "./applemdt-advanced.css";
import "./compact-pages.css";
import "./mobile-first.css";
import "./medical-mobile.css";
import "./moral-mobile.css";
import "./export-image.css";
import "./desktop-workspace.css";
import "./homepage-refresh.css";

const repositoryBase =
  process.env.GITHUB_ACTIONS === "true" ? "/Recruiting-Toolkit" : "";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Recruiting Toolkit",
  description:
    "Medical document guidance, moral waiver routing, and commander memo tools for Army recruiters.",
  manifest: `${repositoryBase}/manifest.webmanifest`,
  appleWebApp: {
    capable: true,
    title: "Recruiting Toolkit",
    statusBarStyle: "black-translucent",
  },
  formatDetection: {
    telephone: false,
  },
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: `${repositoryBase}/favicon.svg`,
    shortcut: `${repositoryBase}/favicon.svg`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
