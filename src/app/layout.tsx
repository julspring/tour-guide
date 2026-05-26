import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TouristGuide — Explore destinations before you book",
  description:
    "Country facts, live weather, and regional cuisine in one travel research dashboard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
