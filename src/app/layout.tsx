import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-serif",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "Aanya Herbal Care | Nature's Luxury for Your Skin & Hair",
  description: "99% Natural Herbal & Ayurvedic Care inspired by traditional remedies.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="bg-[#FAF5ED] text-[#1E1412] font-sans antialiased selection:bg-[#3A1215] selection:text-[#FAF5ED]">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}