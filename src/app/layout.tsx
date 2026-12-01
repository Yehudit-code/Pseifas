import type { Metadata } from "next";
import { Heebo } from "next/font/google";

import { Toaster } from "@/components/ui/sonner";

import "./globals.css";

const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  variable: "--font-heebo",
});

export const metadata: Metadata = {
  title: {
    default: "פסיפס",
    template: "%s | פסיפס",
  },
  description: "מערכת פרטית לניהול מועמדים והצעות שידוך",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="he" dir="rtl" className={`${heebo.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {children}
        <Toaster dir="rtl" position="top-center" />
      </body>
    </html>
  );
}
