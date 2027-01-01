import { Suspense } from "react";
import { Cairo, JetBrains_Mono, Outfit } from "next/font/google";
import "./globals.css";
import { CutlineProvider } from "@/components/CutlineProvider";
import IntroSplash from "@/components/IntroSplash";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SearchModal from "@/components/SearchModal";
import QuickViewModal from "@/components/QuickViewModal";
import TrailerModal from "@/components/TrailerModal";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-outfit",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata = {
  title: {
    default: "Cutline — اكتشف الأفلام والمسلسلات",
    template: "%s | Cutline",
  },
  description:
    "منصة Cutline لاكتشاف وفلترة الأفلام والمسلسلات بهوية بصرية سينمائية سريعة ومنظمة بدون تسجيل دخول، مدعومة ببيانات TMDB المباشرة.",
  openGraph: {
    title: "Cutline — Cinema Without Limits",
    description:
      "Fast, editorial movie & TV discovery platform with advanced filtering, instant search, trailers, cast profiles, and bilingual AR/EN support.",
    type: "website",
  },
};

export const viewport = {
  themeColor: "#07050e",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${cairo.variable} ${outfit.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-screen flex flex-col font-sans bg-[#07050e] text-[#f7f5fc]">
        <CutlineProvider>
          <IntroSplash />
          <Suspense fallback={<div className="fixed top-0 inset-x-0 z-50 h-[70px] bg-[#07050e]/80 backdrop-blur-xl" />}>
            <Navbar />
          </Suspense>
          <main className="flex-1 flex flex-col">{children}</main>
          <Footer />
          <Suspense fallback={null}>
            <SearchModal />
          </Suspense>
          <QuickViewModal />
          <TrailerModal />
        </CutlineProvider>
      </body>
    </html>
  );
}
