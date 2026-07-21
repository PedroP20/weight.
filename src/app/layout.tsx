import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { BottomNav } from "@/components/BottomNav";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Weight.",
  description: "Acompanhamento pessoal de treinos",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    /* 1. Adicionamos suppressHydrationWarning aqui na tag html */
    <html lang="pt-BR" suppressHydrationWarning>
      {/* 2. Adicionamos suppressHydrationWarning na tag body para ignorar extensões do navegador */}
      <body 
        className={`${inter.className} bg-[#F7F4F9] text-[#010100] antialiased`}
        suppressHydrationWarning
      >
        <main className="min-h-screen pb-20 max-w-md mx-auto px-4 pt-6">
          {children}
        </main>
        
        <BottomNav />
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}