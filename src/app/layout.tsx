import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import { Toaster } from "sonner";
import LoopMartAssistant from "@/components/BechedaoAssistant";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LoopMart — Buy Smart, Sell Safe",
  description:
    "Discover verified pre-owned electronics, furniture, bikes, and books from trusted sellers across Bangladesh.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Suspense fallback={<div className="h-[122px]" />}>
          <Navbar />
        </Suspense>
        <LoopMartAssistant />
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}