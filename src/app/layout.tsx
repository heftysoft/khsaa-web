import "./globals.css";

// import { Geist, Geist_Mono } from "next/font/google";

import type { Metadata } from "next";
import AppProvider from "@/components/providers/app-provider";
import { QueryProvider } from "@/providers/query-provider";
import { Toaster } from "sonner";

// const geistSans = Geist({
//   variable: "--font-geist-sans",
//   subsets: ["latin"],
// });

// const geistMono = Geist_Mono({
//   variable: "--font-geist-mono",
//   subsets: ["latin"],
// });

export const metadata: Metadata = {
  title: "KHSAA",
  description: "Kurchhap High School Alumni Association",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={` antialiased`}
      >
        <QueryProvider>
          <AppProvider>
            {children}
          </AppProvider>
          <Toaster />
        </QueryProvider>
      </body>
    </html>
  );
}
