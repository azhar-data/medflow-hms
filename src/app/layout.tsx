import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MedFlow HMS — Hospital Management System",
  description:
    "Hospital workspace for appointments, clinical EMR, ICU bed control, pharmacy, lab diagnostics, and billing.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`antialiased min-h-screen bg-[#F8FAFC] text-[#0F172A] selection:bg-teal-100 selection:text-teal-900`}
      >
        {children}
      </body>
    </html>
  );
}
