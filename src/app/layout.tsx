import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Load Inter font with clear weights for headings, body, and labels
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "MedFlow HMS — Hospital Management System",
  description:
    "Production-ready Hospital Management System for appointments, clinical EMR, ICU bed control, pharmacy, lab diagnostics, and billing.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} antialiased min-h-screen bg-[#F8FAFC] text-[#0F172A] selection:bg-teal-100 selection:text-teal-900`}
      >
        {children}
      </body>
    </html>
  );
}
