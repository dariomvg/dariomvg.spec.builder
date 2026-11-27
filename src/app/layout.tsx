import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Roboto, DM_Sans } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { siteMetadata } from "@/lib/config";
import {Navbar } from "@/components/layouts/Navbar"

const roboto = Roboto({subsets:['latin'],variable:'--font-sans'});

const dmSansHeading = DM_Sans({subsets:['latin'],variable:'--font-heading'});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = siteMetadata;

export const viewport: Viewport = {
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={cn(
              "dark",
              "h-full",
              "antialiased",
              geistSans.variable,
              geistMono.variable
            , "font-sans", roboto.variable, dmSansHeading.variable)}
    >
      <body className="min-h-full flex flex-col">
        <Navbar />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-12">
          {children}
        </main>
      </body>
    </html>
  );
}