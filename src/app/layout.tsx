import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Diwan — Lecture Preparation",
  description: "Structured research and delivery-ready lecture notes for scholars.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
