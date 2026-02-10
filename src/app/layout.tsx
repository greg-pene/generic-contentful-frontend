import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Image and Video API Platform | Cloudinary",
  description: "Visualize engaging experiences. Published articles from Contentful.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
