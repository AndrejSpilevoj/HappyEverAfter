import type { Metadata } from "next";
import "./globals.css";
import { homeDescription, homeTitle, siteOrigin } from "../lib/site-seo";

export const metadata: Metadata = {
  title: homeTitle,
  description: homeDescription,
  metadataBase: new URL(siteOrigin),
  openGraph: {
    type: "website",
    locale: "lt_LT",
    url: siteOrigin + "/",
    siteName: "Matematika be streso",
    title: homeTitle,
    description: homeDescription,
    images: [{
      url: "/social-preview-v3.png",
      width: 1200,
      height: 630,
      type: "image/png",
      alt: "Matematika be streso",
    }],
  },
  twitter: {
    card: "summary_large_image",
    description: homeDescription,
    title: homeTitle,
    images: ["/social-preview-v3.png"],
  },
  icons: {
    icon: { url: "/favicon-einstein.png", type: "image/png", sizes: "64x64" },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="lt">
      <body className="antialiased">{children}</body>
    </html>
  );
}
