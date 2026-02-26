import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Sidebar } from "@/components/Sidebar";
import { Topbar } from "@/components/Topbar";
import { PageTransition } from "@/components/PageTransition";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ScoutAI",
  description: "VC deal sourcing web app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-slate-950 text-slate-50 min-h-screen flex flex-col md:flex-row`}>
        {/* Sidebar / Bottom Tab Bar */}
        <Sidebar />

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col min-h-screen pb-16 md:pb-0 h-full overflow-hidden">
          {/* Top Bar */}
          <Topbar />

          {/* Page Content */}
          <PageTransition>
            {children}
          </PageTransition>
        </main>
        <Toaster />
      </body>
    </html>
  );
}
