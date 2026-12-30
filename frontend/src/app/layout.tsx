import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KrishiSetu | FasalPool",
  description:
    "Odisha FPO Cluster Pooling, Net Realized Price (NRP) Waterfall, Produce Search, and Plant Disease Scanner",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="bg-transparent">
      <body className="min-h-screen bg-transparent antialiased">
        {children}
      </body>
    </html>
  );
}