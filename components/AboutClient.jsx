"use client";

import Image from "next/image";
import Link from "next/link";
import { Code2, Film, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { useCutline } from "./CutlineProvider";

const TECH_LOGOS = [
  {
    name: "Next.js",
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white" aria-hidden="true">
        <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm3.8 14.7L9.3 8.2v7.6H8V6.5h1.5l6.8 9.1a8 8 0 0 1-.5 1.1ZM16 6.5v6h-1.3v-6Z" />
      </svg>
    ),
  },
  {
    name: "React",
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 stroke-[#61dafb] fill-none" strokeWidth="1.6" aria-hidden="true">
        <circle cx="12" cy="12" r="2.1" className="fill-[#61dafb] stroke-none" />
        <ellipse cx="12" cy="12" rx="9" ry="3.5" />
        <ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(120 12 12)" />
      </svg>
    ),
  },
  {
    name: "Tailwind",
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-[#38bdf8]" aria-hidden="true">
        <path d="M12 6c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3 1 1 2.1 2.2 4.6 2.2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3C15.6 7.2 14.5 6 12 6ZM7 12c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3 1 1 2.1 2.2 4.6 2.2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3C10.6 13.2 9.5 12 7 12Z" />
      </svg>
    ),
  },
  {
    name: "TMDB",
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
        <rect x="2" y="5" width="20" height="14" rx="4" fill="#01b4e4" />
        <text x="12" y="14.5" textAnchor="middle" fill="#0d253f" fontSize="6" fontWeight="900" fontFamily="sans-serif">API</text>
      </svg>
    ),
  },
  {
    name: "JavaScript",
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="4" fill="#f7df1e" />
        <text x="13" y="17.5" textAnchor="middle" fill="#111" fontSize="10" fontWeight="900" fontFamily="sans-serif">JS</text>
      </svg>
    ),
  },
];

const COPY = {
  ar: {
    title: "عن Cutline",
    lead: "Cutline موقع بسيط وسريع معمول عشان تستكشف وتفلتر الأفلام والمسلسلات في مكان واحد من غير دوشة ولا تسجيل دخول.",
    whatTitle: "الموقع ده بيعمل إيه؟",
    whatBody:
      "فكرته الأساسية إنه يجمعلك بيانات الأفلام والمسلسلات والنجوم بشكل منظم وسهل تتصفحه. تقدر تفلتر حسب التصنيف، السنة، التقييم، واللغة، وتشوف الإعلانات الرسمية، حلقات المسلسلات، الطاقم، والمنصات اللي العمل متاح عليها — وكمان تحفظ قائمتك على جهازك مباشرة من غير ما تعمل حساب.",
    legalTitle: "إخلاء مسؤولية وتوضيح مهم",
    legalBody:
      "Cutline مشروع عرض وتصفح (Portfolio) بس — الموقع مش بيستضيف أو يبث أو يرفع أي أفلام أو مسلسلات أو ملفات فيديو، ومفيهوش أي روابط تحميل أو مشاهدة مخالفة. كل البيانات والصور بتيجي بشكل رسمي من TMDB API، وأي إعلان بيشتغل من YouTube الرسمي. الموقع مش تابع لأي منصة بث ومش مخالف لأي جهة رسمية أو قانونية أو حقوق ملكية.",
    devLabel: "المبرمج",
    devName: "طه إبراهيم",
    devRole: "مبرمج ويب",
    devLocation: "مصر",
    devNote: "ده مشروع عملي كـ Front-End بوضح فيه شغلي في بناء واجهات سريعة ومنظمة والتعامل مع الـ APIs.",
    techTitle: "التقنيات المستخدمة",
    techItems: [
      "Next.js 16 (App Router & Cache Components)",
      "React 19",
      "Tailwind CSS 4",
      "TMDB API (عن طريق Route Handlers في السيرفر)",
      "LocalStorage لحفظ القائمة وسجل التصفح",
    ],
    insta: "إنستجرام",
    whatsapp: "واتساب",
    exploreCta: "ابدأ استكشاف الأعمال",
  },
  en: {
    title: "About Cutline",
    lead: "Cutline is a fast, clean catalog built to explore and filter movies and TV series in one place — no accounts, no clutter.",
    whatTitle: "What this site does",
    whatBody:
      "The goal is to organize movie, series, and cast data in a clear interface you can browse effortlessly. You can filter by genre, year, rating, and language, watch official trailers, browse seasons and episodes, see cast & crew details, and save a personal list directly in your browser without signing in.",
    legalTitle: "Legal & Disclaimer",
    legalBody:
      "Cutline is strictly a discovery and portfolio project. It does not host, stream, upload, or distribute any movies, series, or copyrighted video files, and contains no pirated links. All metadata and images are fetched directly from the official TMDB API, and trailers play via official YouTube embeds. This site is not affiliated with any streaming service and does not violate any platform policies or local regulations.",
    devLabel: "Developer",
    devName: "Taha Ibrahim",
    devRole: "Web Developer",
    devLocation: "Egypt",
    devNote: "A practical Front-End project showcasing fast UI architecture and real API integration.",
    techTitle: "Built with",
    techItems: [
      "Next.js 16 (App Router & Cache Components)",
      "React 19",
      "Tailwind CSS 4",
      "TMDB API (proxied via server Route Handlers)",
      "LocalStorage for watchlist & recent history",
    ],
    insta: "Instagram",
    whatsapp: "WhatsApp",
    exploreCta: "Start Exploring",
  },
};

export default function AboutClient() {
  const { lang } = useCutline();
  const c = lang === "en" ? COPY.en : COPY.ar;

  return (
    <div className="max-w-[1280px] w-full mx-auto px-5 sm:px-8 lg:px-12 pt-28 pb-20">
      {/* التقسيمة الأساسية: تعريف الموقع على جنب، وكارت المبرمج بطول الصفحة جنبه */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 lg:gap-10 items-stretch">
        {/* العمود الرئيسي: كل حاجة عن الموقع */}
        <article className="flex flex-col gap-7">
          <header className="space-y-4">
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              {c.title}
            </h1>
            <p className="text-base sm:text-lg text-[#cfc7e2] leading-relaxed max-w-2xl">
              {c.lead}
            </p>
          </header>

          {/* قسم: الموقع بيعمل إيه */}
          <section className="rounded-3xl bg-[#110c20] border border-white/[0.08] p-6 sm:p-8 space-y-3">
            <div className="flex items-center gap-2.5 text-white">
              <Film className="w-5 h-5 text-[#e80054] shrink-0" />
              <h2 className="text-xl font-extrabold">{c.whatTitle}</h2>
            </div>
            <p className="text-sm sm:text-base text-[#bfb7d4] leading-relaxed">
              {c.whatBody}
            </p>
          </section>

          {/* قسم: إخلاء المسؤولية القانونية */}
          <section className="rounded-3xl bg-[#110c20] border border-emerald-500/20 p-6 sm:p-8 space-y-3">
            <div className="flex items-center gap-2.5 text-emerald-300">
              <ShieldCheck className="w-5 h-5 shrink-0" />
              <h2 className="text-xl font-extrabold text-white">{c.legalTitle}</h2>
            </div>
            <p className="text-sm sm:text-base text-[#bfb7d4] leading-relaxed">
              {c.legalBody}
            </p>
          </section>

          <div className="pt-2 mt-auto">
            <Link
              href="/browse?type=movie"
              className="h-12 px-7 rounded-full bg-[#e80054] hover:bg-[#ff1b6d] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
            >
              <span>{c.exploreCta}</span>
            </Link>
          </div>
        </article>

        {/* العمود الجانبي: كارت المبرمج بطول الصفحة وفيه التقنيات */}
        <aside className="rounded-3xl bg-[#110c20] border border-white/[0.08] p-7 flex flex-col gap-6 h-full">
          <div className="text-xs font-bold uppercase tracking-wider text-[#9c93b5]">
            {c.devLabel}
          </div>

          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-[#19122e] border border-white/15 shrink-0">
              <Image
                src="/david goggins.jpeg"
                alt={c.devName}
                fill
                sizes="80px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <h3 className="text-xl font-extrabold text-white truncate">
                {c.devName}
              </h3>
              <p className="text-sm text-[#a49cb9]">{c.devRole}</p>
              <p className="inline-flex items-center gap-1 text-xs text-[#8f86a8] mt-1">
                <MapPin className="w-3.5 h-3.5 text-[#e80054]" />
                <span>{c.devLocation}</span>
              </p>
            </div>
          </div>

          <p className="text-sm text-[#cfc7e2] leading-relaxed border-t border-white/[0.07] pt-5">
            {c.devNote}
          </p>

          {/* لوجوهات التقنيات في شريط أفقي بيتحرك تلقائي */}
          <div className="space-y-3 border-t border-white/[0.07] pt-5">
            <div className="flex items-center gap-2 text-white">
              <Code2 className="w-4 h-4 text-[#e80054] shrink-0" />
              <h4 className="text-sm font-extrabold">{c.techTitle}</h4>
            </div>
            <div
              dir="ltr"
              className="cutline-marquee relative overflow-hidden py-1"
              style={{
                maskImage: "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
                WebkitMaskImage: "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
              }}
            >
              <div className="cutline-marquee-track">
                {[...TECH_LOGOS, ...TECH_LOGOS].map((tech, idx) => (
                  <div
                    key={`${tech.name}-${idx}`}
                    title={tech.name}
                    className="h-11 px-3.5 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center gap-2 shrink-0"
                  >
                    {tech.icon}
                    <span className="text-xs font-bold text-[#e6e1f2] whitespace-nowrap">
                      {tech.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-2 mt-auto">
            <a
              href="https://instagram.com/t2tae"
              target="_blank"
              rel="noopener noreferrer"
              className="h-11 px-4 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-sm font-semibold text-white flex items-center justify-between transition-colors"
            >
              <span className="inline-flex items-center gap-2.5">
                <svg className="w-4 h-4 text-[#e80054]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
                <span>{c.insta}</span>
              </span>
              <span className="text-xs font-mono text-[#a49cb9]" dir="ltr">
                @t2tae
              </span>
            </a>

            <a
              href="https://wa.me/201202927710"
              target="_blank"
              rel="noopener noreferrer"
              className="h-11 px-4 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-sm font-semibold text-white flex items-center justify-between transition-colors"
            >
              <span className="inline-flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>{c.whatsapp}</span>
              </span>
              <span className="text-xs font-mono text-[#a49cb9]" dir="ltr">
                +20 120 292 7710
              </span>
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
