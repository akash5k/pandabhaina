import type { Metadata } from "next";
import { Playfair_Display, Poppins, Source_Code_Pro } from "next/font/google";
import { AuthProvider } from "@/components/auth-provider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-poppins",
  display: "swap",
});

const sourceCode = Source_Code_Pro({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-source-code",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  process.env.NEXTAUTH_URL ??
  "https://pandabhaina.in";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Panda Bhaina — Your Puja. Your Panda.",
    template: "%s — Panda Bhaina",
  },
  description:
    "Discover and connect with verified Pujaris across Odisha for Satyanarayana Puja, Griha Pravesh, Vivaha Samskara, and sacred family ceremonies.",
  keywords: [
    "Panda Bhaina",
    "Odisha Pujari",
    "Book Pandit Odisha",
    "Puri Panda",
    "Bhubaneswar Puja",
    "Satyanarayana Puja",
    "Griha Pravesh",
    "Vedic Rituals",
  ],
  authors: [{ name: "Panda Bhaina" }],
  creator: "Panda Bhaina",
  publisher: "Panda Bhaina",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Panda Bhaina",
    title: "Panda Bhaina — Your Puja. Your Panda.",
    description:
      "Discover and connect with verified Pujaris across Odisha for your sacred occasions — all in one place.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Panda Bhaina — Your Puja. Your Panda.",
    description:
      "Discover and connect with verified Pujaris across Odisha for your sacred occasions — all in one place.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${playfair.variable} ${poppins.variable} ${sourceCode.variable} h-full scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-surface text-on-surface font-body antialiased">
        <AuthProvider>
          {children}
          <Toaster position="top-right" richColors />
        </AuthProvider>
      </body>
    </html>
  );
}
