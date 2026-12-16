import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const siteUrl = new URL("https://www.snapbiz.ai");

const siteTitle = "Aditya Bholla | Forward Deployed Engineer";
const siteDescription =
  "Forward deployed engineer. I ship end-to-end solutions, from messy data to production. Case studies: SnapDispatch, a dispatch app in a pilot with a trucking company, and AtlasOps, a synthetic-data construction job-cost demo.";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: siteTitle, template: "%s" },
  description: siteDescription,
  authors: [{ name: "Aditya Bholla", url: "https://www.snapbiz.ai" }],
  keywords: ["forward deployed engineer", "analytics engineer", "data engineering", "applied AI", "AtlasOps", "SnapDispatch"],
  applicationName: "Aditya Bholla Portfolio",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    title: siteTitle,
    description: siteDescription,
    siteName: "Aditya Bholla Portfolio",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${spaceGrotesk.variable}`}>
        <a
          href="#main-content"
          className="fixed left-4 top-4 z-[100] -translate-y-20 rounded-lg bg-foreground px-4 py-2 font-display text-sm font-semibold text-background transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}

export const viewport = {
  themeColor: "#07080d",
  colorScheme: "dark",
};
