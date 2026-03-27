import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI StoryFlow",
  description: "Collaborative AI pipeline for script, art, and motion."
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
