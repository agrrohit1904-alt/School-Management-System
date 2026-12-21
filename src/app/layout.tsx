import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ToastProvider";

const baseUrl = process.env.NEXTAUTH_URL || "https://jupiter-public-school.vercel.app";

export const viewport: Viewport = {
  themeColor: "#991b1b",
};

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: "Jupiter Public School — Read • Lead • Succeed",
  description:
    "Jupiter Public School, Hindaun City (Est. 2008, UDISE 08090218902) — Online admissions, fee status & PDF receipts, daily attendance, and parent portal.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/logo.jpg",
    shortcut: "/logo.jpg",
    apple: "/logo.jpg",
  },
  openGraph: {
    title: "Jupiter Public School — Read • Lead • Succeed",
    description:
      "Official School Management & Parent Portal • Hindaun City, Rajasthan (Est. 2008 | UDISE 08090218902)",
    siteName: "Jupiter Public School",
    type: "website",
    images: [
      {
        url: "/logo.jpg",
        width: 960,
        height: 960,
        alt: "Jupiter Public School Logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Jupiter Public School — Read • Lead • Succeed",
    description:
      "Official School Management & Parent Portal • Hindaun City, Rajasthan",
    images: ["/logo.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
