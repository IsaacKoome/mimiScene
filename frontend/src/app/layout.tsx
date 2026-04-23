import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "mimiScene - AI Movie Maker",
  description: "Transform yourself into movie scenes using AI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full">
      <body className={`${inter.className} bg-black text-white h-full overflow-hidden`}>
        <div className="flex flex-col h-full md:flex-row">
          <Navbar />
          <main className="flex-1 pb-16 md:pb-0 md:pl-20 h-full overflow-y-auto">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
